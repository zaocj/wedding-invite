import { randomBytes } from 'node:crypto';
import { error, fail, redirect } from '@sveltejs/kit';
import { and, desc, eq } from 'drizzle-orm';
import { db, invitations } from '$lib/server/db';
import { requireUser, viewerOf, type AuthUser } from '$lib/server/auth';
import { PRIVATE_HEADERS } from '$lib/server/drafts';
import { viewCounts } from '$lib/server/stats';
import { getTemplate } from '$lib/templates/registry';
import type { Actions, PageServerLoad } from './$types';

/** 我的请帖：当前账号名下的所有请帖（草稿和已发布）。卡片上只有「预览」，其余操作在卡片右上角的「⋯」菜单里（见 InviteMenu.svelte） */
export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
	setHeaders(PRIVATE_HEADERS);
	const user = requireUser(locals.user, url);

	const rows = db
		.select({
			id: invitations.id,
			slug: invitations.slug,
			templateId: invitations.templateId,
			data: invitations.data,
			status: invitations.status,
			editKey: invitations.editKey,
			updatedAt: invitations.updatedAt
		})
		.from(invitations)
		.where(eq(invitations.userId, user.id))
		.orderBy(desc(invitations.updatedAt))
		.all();

	// 打开数（访问统计，见 src/lib/server/stats.ts），只算已发布的
	const stats = viewCounts(rows.filter((r) => r.status === 'published').map((r) => r.id));

	return {
		viewer: viewerOf(user),
		list: rows.map((r) => {
			const d = r.data;
			const names = [d.groom, d.bride].filter((s) => s?.trim()).join(' & ');
			return {
				id: r.id,
				templateId: r.templateId,
				templateName: getTemplate(r.templateId)?.name ?? r.templateId,
				title: names || '还没填新人名字',
				date: d.date ? d.date.slice(0, 10).replace(/-/g, '.') : '',
				venue: d.venue ?? '',
				published: r.status === 'published',
				previewUrl: r.editKey ? `/edit/${r.editKey}/preview` : r.slug ? `/${r.slug}` : null,
				publicPath: r.status === 'published' && r.slug ? `/${r.slug}` : null,
				updatedAt: r.updatedAt.getTime(),
				views: stats.get(r.id) ?? null
			};
		})
	};
};

const newKey = () => randomBytes(24).toString('base64url'); // 32 位

/** 表单里的 id 必须是当前账号自己的请帖，否则 404（不告诉别人这条存不存在） */
async function ownInvitation(request: Request, user: AuthUser) {
	const id = String((await request.formData()).get('id') ?? '');
	const row = id
		? db
				.select({ id: invitations.id, editKey: invitations.editKey, adminKey: invitations.adminKey })
				.from(invitations)
				.where(and(eq(invitations.id, id), eq(invitations.userId, user.id)))
				.get()
		: undefined;
	if (!row) error(404, '没有找到这份请帖');
	return row;
}

export const actions: Actions = {
	/** 编辑：没有编辑地址的老请帖（脚本导入的）当场生成一个 */
	edit: async ({ request, locals, url }) => {
		const row = await ownInvitation(request, requireUser(locals.user, url));
		let key = row.editKey;
		if (!key) {
			key = newKey();
			db.update(invitations).set({ editKey: key }).where(eq(invitations.id, row.id)).run();
		}
		redirect(303, `/edit/${key}`);
	},
	/** 查看回执：还没有回执查看链接就当场生成（和 scripts/rsvp-link.js 同样的密钥格式） */
	rsvp: async ({ request, locals, url }) => {
		const row = await ownInvitation(request, requireUser(locals.user, url));
		let key = row.adminKey;
		if (!key) {
			key = newKey();
			db.update(invitations).set({ adminKey: key }).where(eq(invitations.id, row.id)).run();
		}
		redirect(303, `/admin/${key}`);
	},
	/** 删除：真删除。数据库里这条请帖和它的回执（外键 cascade）都删掉；COS 上的照片、音乐不动（可能和别的请帖共用） */
	delete: async ({ request, locals, url }) => {
		const row = await ownInvitation(request, requireUser(locals.user, url));
		const n = db.delete(invitations).where(eq(invitations.id, row.id)).run().changes;
		if (n !== 1) return fail(500, { message: '删除失败，请刷新后再试' });
		return { deleted: row.id };
	}
};
