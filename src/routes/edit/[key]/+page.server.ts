import { draftForPage, PRIVATE_HEADERS } from '$lib/server/drafts';
import { viewerOf } from '$lib/server/auth';
import { listMusic } from '$lib/server/music';
import { templates } from '$lib/templates/registry';
import type { PageServerLoad } from './$types';

// 编辑页：左边表单、右边 iframe 实时预览（/edit/<key>/frame）。模板组件只在 iframe 里加载，这一页不引入。
export const load: PageServerLoad = async ({ params, setHeaders, locals, url }) => {
	setHeaders(PRIVATE_HEADERS);
	const inv = draftForPage(params.key, locals.user, url);

	return {
		key: params.key,
		viewer: viewerOf(locals.user)!,
		templateId: inv.templateId,
		draft: inv.data,
		status: inv.status,
		slug: inv.slug,
		music: listMusic(),
		templates: templates.map((t) => ({
			id: t.id,
			name: t.name,
			fields: [...t.fields] as string[],
			required: [...t.required] as string[],
			audiences: [...t.audiences] as string[],
			galleryMax: t.galleryMax,
			labels: t.labels ?? {}
		}))
	};
};
