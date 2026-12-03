import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db, users } from '$lib/server/db';
import { createSession, hashPassword, nextUid, passwordError, safeNext, usernameError } from '$lib/server/auth';
import { hit } from '$lib/server/rate-limit';
import type { Actions, PageServerLoad } from './$types';

/** 限流：同一个 IP 1 小时最多注册 10 个账号 */
const LIMIT_IP: [number, number] = [10, 60 * 60_000];

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	const next = safeNext(url.searchParams.get('next'));
	if (locals.user) redirect(303, next);
	return { next };
};

export const actions: Actions = {
	default: async ({ request, cookies, getClientAddress }) => {
		const fd = await request.formData();
		const username = String(fd.get('username') ?? '').trim().toLowerCase().slice(0, 40);
		const password = String(fd.get('password') ?? '');
		const password2 = String(fd.get('password2') ?? '');
		const next = safeNext(String(fd.get('next') ?? ''));

		const bad = usernameError(username) ?? passwordError(password) ?? (password !== password2 ? '两次输入的密码不一样' : null);
		if (bad) return fail(400, { username, message: bad });

		const exists = db.select({ id: users.id }).from(users).where(eq(users.username, username)).get();
		if (exists) return fail(400, { username, message: '这个账号已经有人用了，换一个吧' });

		const wait = hit(`register:ip:${getClientAddress()}`, ...LIMIT_IP);
		if (wait) return fail(429, { username, message: `注册太频繁了，请 ${Math.ceil(wait / 60)} 分钟后再试` });

		const id = crypto.randomUUID();
		const passwordHash = await hashPassword(password);
		try {
			db.insert(users).values({ id, uid: nextUid(), username, passwordHash, nickname: username }).run();
		} catch {
			// 并发时两个人同时注册同一个账号，唯一索引会拦下后一个
			return fail(400, { username, message: '这个账号已经有人用了，换一个吧' });
		}
		createSession(id, cookies);
		redirect(303, next);
	}
};
