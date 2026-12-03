/**
 * 草稿请帖和编辑链接。
 * 第一版不做登录：谁拿着 /edit/<editKey> 链接谁就能改这份请帖（和回执查看链接 /admin/<adminKey> 一个思路）。
 * 所有草稿先挂在一个固定的「访客」用户下，以后做了登录再把草稿转给真实账号。
 */
import { randomBytes } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { db, invitations, users } from './db';
import { sampleFor } from '$lib/templates/samples';
import { fitTemplate } from '$lib/templates/editable';
import type { InvitationData } from '$lib/templates/types';

/** 未登录用户创建的草稿都归这个用户 */
export const GUEST_USER_ID = '00000000-0000-4000-8000-0000000000ed';

export const EDIT_KEY_RE = /^[A-Za-z0-9_-]{32}$/;

/** 编辑页、编辑接口统一的响应头：不缓存、不进搜索引擎、不把地址通过 Referer 带出去 */
export const PRIVATE_HEADERS = {
	'cache-control': 'private, no-store',
	'x-robots-tag': 'noindex, nofollow',
	'referrer-policy': 'no-referrer'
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

export function createDraft(templateId: string): { id: string; editKey: string } {
	db.insert(users).values({ id: GUEST_USER_ID, nickname: '访客（未登录）' }).onConflictDoNothing().run();
	const id = crypto.randomUUID();
	const editKey = newEditKey();
	db.insert(invitations)
		.values({ id, userId: GUEST_USER_ID, templateId, data: blankDraft(templateId), status: 'draft', editKey })
		.run();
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
			status: invitations.status
		})
		.from(invitations)
		.where(eq(invitations.editKey, key))
		.get();
}
