import { draftForPage, PRIVATE_HEADERS } from '$lib/server/drafts';
import type { PageServerLoad } from './$types';

// 完整预览：和正式请帖页一样只输出 HTML + CSS + 交互脚本，有开屏和音乐；回执走演示模式（不传 invitationId）
export const csr = false;

export const load: PageServerLoad = async ({ params, setHeaders, locals, url }) => {
	setHeaders(PRIVATE_HEADERS);
	const inv = draftForPage(params.key, locals.user, url);
	return { templateId: inv.templateId, draft: inv.data };
};
