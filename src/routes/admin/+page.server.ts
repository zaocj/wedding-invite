import { fail } from '@sveltejs/kit';
import { desc, eq, or, sql } from 'drizzle-orm';
import { db, invitations, users } from '$lib/server/db';
import {
	createSession,
	createUser,
	generatePassword,
	nameError,
	passwordError,
	requireAdmin,
	setPassword,
	usernameError,
	viewerOf
} from '$lib/server/auth';
import { PRIVATE_HEADERS } from '$lib/server/drafts';
import type { Actions, PageServerLoad } from './$types';

/**
 * 用户管理 /admin：只有 users.role = 'admin' 能进，其他人 404（requireAdmin）。
 * 列出用户（可按账号 / 姓名 / uid 搜索），新增用户、重置密码。新密码只在操作结果里返回一次，不落库明文。
 * 自助注册已关闭，新账号都从这里（或 scripts/create-user.js）建。
 * 注意 /admin/<key> 是各请帖的回执查看页，和这里无关。
 */

const LIMIT = 200;

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
	setHeaders(PRIVATE_HEADERS);
	const me = requireAdmin(locals.user, url);

	const q = (url.searchParams.get('q') ?? '').trim().slice(0, 40);
	const pattern = `%${q.replace(/[\\%_]/g, (c) => '\\' + c)}%`;
	const match = q
		? or(
				sql`${users.username} like ${pattern} escape '\\'`,
				sql`${users.nickname} like ${pattern} escape '\\'`,
				/^\d+$/.test(q) ? eq(users.uid, Number(q)) : undefined
			)
		: undefined;

	const invCount = db
		.select({ userId: invitations.userId, n: sql<number>`count(*)`.as('n') })
		.from(invitations)
		.groupBy(invitations.userId)
		.as('inv_count');

	const rows = db
		.select({
			id: users.id,
			uid: users.uid,
			username: users.username,
			nickname: users.nickname,
			role: users.role,
			createdAt: users.createdAt,
			invitations: sql<number>`coalesce(${invCount.n}, 0)`
		})
		.from(users)
		.leftJoin(invCount, eq(invCount.userId, users.id))
		.where(match)
		.orderBy(desc(users.uid))
		.limit(LIMIT + 1)
		.all();

	const total = db.select({ n: sql<number>`count(*)` }).from(users).get()?.n ?? 0;

	return {
		viewer: viewerOf(me),
		me: me.id,
		q,
		total,
		truncated: rows.length > LIMIT,
		list: rows.slice(0, LIMIT).map((r) => ({
			id: r.id,
			uid: r.uid,
			username: r.username,
			name: r.nickname?.trim() || r.username || '',
			role: r.role,
			invitations: r.invitations,
			createdAt: r.createdAt.getTime()
		}))
	};
};

export const actions: Actions = {
	/** 新增用户：账号必填；姓名不填 = 账号；密码不填就随机生成 */
	create: async ({ request, locals, url }) => {
		requireAdmin(locals.user, url);
		const fd = await request.formData();
		const username = String(fd.get('username') ?? '').trim().toLowerCase().slice(0, 40);
		const name = String(fd.get('name') ?? '').trim();
		const typed = String(fd.get('password') ?? '');
		const password = typed || generatePassword();

		const bad = usernameError(username) ?? (name ? nameError(name) : null) ?? passwordError(password);
		if (bad) return fail(400, { action: 'create', message: bad });

		const exists = db.select({ id: users.id }).from(users).where(eq(users.username, username)).get();
		if (exists) return fail(400, { action: 'create', message: `账号「${username}」已经存在` });

		try {
			const { uid } = await createUser(username, password, name);
			return { action: 'create', username, uid, password };
		} catch {
			return fail(400, { action: 'create', message: `账号「${username}」已经存在` });
		}
	},

	/** 重置密码：密码不填就随机生成；会让这个账号所有已登录的设备下线（重置自己的密码时，当前这台保持登录） */
	reset: async ({ request, locals, url, cookies }) => {
		const me = requireAdmin(locals.user, url);
		const fd = await request.formData();
		const id = String(fd.get('id') ?? '');
		const typed = String(fd.get('password') ?? '');
		const password = typed || generatePassword();

		const bad = passwordError(password);
		if (bad) return fail(400, { action: 'reset', message: bad });

		const user = db.select({ id: users.id, uid: users.uid, username: users.username }).from(users).where(eq(users.id, id)).get();
		if (!user) return fail(404, { action: 'reset', message: '找不到这个用户，刷新后再试' });
		if (!user.username) return fail(400, { action: 'reset', message: '这个用户没有登录账号，不能设密码' });

		await setPassword(user.id, password);
		if (user.id === me.id) createSession(me.id, cookies);
		return { action: 'reset', username: user.username, uid: user.uid, password };
	}
};
