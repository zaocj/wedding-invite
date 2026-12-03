import { error, redirect } from '@sveltejs/kit';
import { createDraft } from '$lib/server/drafts';
import { hit } from '$lib/server/rate-limit';
import { TEMPLATE_RULES } from '$lib/templates/rules';
import type { RequestHandler } from './$types';

/**
 * 模板广场「用这套做请帖」：表单 POST templateId → 建一份草稿 → 303 跳到编辑页。
 * 不用登录，所以按 IP 限流：1 小时最多 20 份。
 */
const LIMIT_PER_IP: [number, number] = [20, 60 * 60_000];

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const fd = await request.formData();
	const templateId = String(fd.get('templateId') ?? '');
	if (!TEMPLATE_RULES[templateId]) error(400, '没有这个模板');

	const wait = hit(`draft:ip:${getClientAddress()}`, ...LIMIT_PER_IP);
	if (wait) error(429, `创建得太频繁了，请 ${Math.ceil(wait / 60)} 分钟后再试`);

	const { editKey } = createDraft(templateId);
	redirect(303, `/edit/${editKey}`);
};
