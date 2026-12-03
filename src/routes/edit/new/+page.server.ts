import { error, redirect } from '@sveltejs/kit';
import { createDraft } from '$lib/server/drafts';
import { requireUser, viewerOf } from '$lib/server/auth';
import { hit } from '$lib/server/rate-limit';
import { getTemplate } from '$lib/templates/registry';
import { TEMPLATE_RULES } from '$lib/templates/rules';
import type { Actions, PageServerLoad } from './$types';

/**
 * 新建请帖。
 * - 模板广场「用这套做请帖」是表单 POST 到这里（默认 action）：登录了就建草稿跳编辑页；
 *   没登录先去登录，登录后回到 GET /edit/new?t=<模板>，页面上点一下确认再建（GET 不直接建，免得刷新、预加载就多出草稿）。
 * - 限流：每个账号 1 小时最多建 30 份。
 */
const LIMIT_PER_USER: [number, number] = [30, 60 * 60_000];

export const load: PageServerLoad = async ({ locals, url }) => {
	const user = requireUser(locals.user, url);
	const t = getTemplate(url.searchParams.get('t') ?? '');
	if (!t) redirect(303, '/#list');
	return { viewer: viewerOf(user), template: { id: t.id, name: t.name, description: t.description } };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const fd = await request.formData();
		const templateId = String(fd.get('templateId') ?? '');
		if (!TEMPLATE_RULES[templateId]) error(400, '没有这个模板');
		if (!locals.user) redirect(303, `/login?next=${encodeURIComponent(`/edit/new?t=${templateId}`)}`);

		const wait = hit(`draft:user:${locals.user.id}`, ...LIMIT_PER_USER);
		if (wait) error(429, `创建得太频繁了，请 ${Math.ceil(wait / 60)} 分钟后再试`);

		const { editKey } = createDraft(templateId, locals.user.id);
		redirect(303, `/edit/${editKey}`);
	}
};
