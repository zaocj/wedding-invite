import { draftForPage, PRIVATE_HEADERS } from '$lib/server/drafts';
import type { PageServerLoad } from './$types';

// 编辑页右边 iframe 里的实时预览。先用数据库里的内容渲染，之后由编辑页 postMessage 推送最新内容。
export const load: PageServerLoad = async ({ params, setHeaders, locals, url }) => {
	setHeaders(PRIVATE_HEADERS);
	const inv = draftForPage(params.key, locals.user, url);
	return { templateId: inv.templateId, draft: inv.data };
};
