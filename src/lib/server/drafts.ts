/**
 * 草稿请帖和编辑页地址。
 * 编辑要登录，且只能改自己的请帖（invitations.userId = 当前用户）。editKey 只是编辑页地址里的随机串。
 * 登录功能上线前建的草稿挂在固定的「访客」用户 GUEST_USER_ID 下：登录用户用编辑链接打开时，草稿自动转到他名下。
 */
import { randomBytes } from 'node:crypto';
import { error, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { AuthUser } from './auth';
import { db, invitations } from './db';
import { sampleFor } from '$lib/templates/samples';
import { fitTemplate } from '$lib/templates/editable';
import type { InvitationData } from '$lib/templates/types';

/** 登录功能上线前建的草稿都归这个用户 */
export const GUEST_USER_ID = '00000000-0000-4000-8000-0000000000ed';

export const EDIT_KEY_RE = /^[A-Za-z0-9_-]{32}$/;

/** 编辑页、编辑接口统一的响应头：不缓存、不进搜索引擎、不把地址通过 Referer 带出去 */
export const PRIVATE_HEADERS = {
	'cache-control': 'private, no-store',
	'x-robots-tag': 'noindex, nofollow',
	'referrer-policy': 'same-origin'
} as const;

/** 32 位随机串，猜不到 */
export const newEditKey = () => randomBytes(24).toString('base64url');

/** 新草稿的初始内容：沿用示例的日程、文案和照片占位，名字、时间、地点等个人信息清空 */
export function blankDraft(templateId: string): InvitationData {
	const s = sampleFor(templateId);
	return fitTemplate(templateId, {
		...s,
		groom: '',
		bride: '',
		date: '',
		city: '',
		venue: '',
		address: '',
		lunar: '',
		receptionTime: '',
		seal: '',
		phoneGroom: '',
		phoneBride: '',
		hosts: s.hosts?.map((h) => ({ label: h.label, name: '' }))
	});
}

export function createDraft(templateId: string, userId: string): { id: string; editKey: string } {
	const id = crypto.randomUUID();
	const editKey = newEditKey();
	db.insert(invitations).values({ id, userId, templateId, data: blankDraft(templateId), status: 'draft', editKey }).run();
	return { id, editKey };
}

export function findByEditKey(key: string) {
	if (!EDIT_KEY_RE.test(key)) return undefined;
	return db
		.select({
			id: invitations.id,
			slug: invitations.slug,
			templateId: invitations.templateId,
			data: invitations.data,
			status: invitations.status,
			userId: invitations.userId
		})
		.from(invitations)
		.where(eq(invitations.editKey, key))
		.get();
}

type Draft = NonNullable<ReturnType<typeof findByEditKey>>;

/**
 * 查编辑链接对应的请帖，并检查是不是当前用户的：
 * - 链接不存在 → 404
 * - 访客草稿（登录上线前建的）→ 转到当前用户名下
 * - 别人的请帖 → 403
 * 没登录时返回 null，由调用方决定跳登录页（页面）还是返回 401（接口）。
 */
function ownDraft(key: string, user: AuthUser): Draft {
	const inv = findByEditKey(key);
	if (!inv) error(404, '编辑链接无效或已失效');
	if (inv.userId === GUEST_USER_ID) {
		db.update(invitations).set({ userId: user.id }).where(eq(invitations.id, inv.id)).run();
		return { ...inv, userId: user.id };
	}
	if (inv.userId !== user.id) error(403, '这份请帖不属于当前账号，换个账号登录试试');
	return inv;
}

/** 页面（编辑页、预览）用：没登录跳到登录页，登录后回来 */
export function draftForPage(key: string, user: AuthUser | null, url: URL): Draft {
	if (!user) redirect(303, `/login?next=${encodeURIComponent(url.pathname + url.search)}`);
	return ownDraft(key, user);
}

/** 接口（自动保存、申请上传地址）用：没登录返回 401 */
export function draftForApi(key: string, user: AuthUser | null): Draft {
	if (!user) error(401, '登录已过期，请重新登录（刷新页面）');
	return ownDraft(key, user);
}
