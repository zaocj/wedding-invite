import { error } from '@sveltejs/kit';
import { findByEditKey, PRIVATE_HEADERS } from '$lib/server/drafts';
import { templates } from '$lib/templates/registry';
import type { PageServerLoad } from './$types';

// 编辑页：左边表单、右边 iframe 实时预览（/edit/<key>/frame）。模板组件只在 iframe 里加载，这一页不引入。
export const load: PageServerLoad = async ({ params, setHeaders }) => {
	setHeaders(PRIVATE_HEADERS);
	const inv = findByEditKey(params.key);
	if (!inv) error(404, '编辑链接无效或已失效');

	return {
		key: params.key,
		templateId: inv.templateId,
		draft: inv.data,
		status: inv.status,
		slug: inv.slug,
		templates: templates.map((t) => ({
			id: t.id,
			name: t.name,
			fields: [...t.fields] as string[],
			required: [...t.required] as string[],
			audiences: [...t.audiences] as string[],
			galleryMax: t.galleryMax
		}))
	};
};
