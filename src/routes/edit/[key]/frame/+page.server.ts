import { error } from '@sveltejs/kit';
import { findByEditKey, PRIVATE_HEADERS } from '$lib/server/drafts';
import type { PageServerLoad } from './$types';

// 编辑页右边 iframe 里的实时预览。先用数据库里的内容渲染，之后由编辑页 postMessage 推送最新内容。
export const load: PageServerLoad = async ({ params, setHeaders }) => {
	setHeaders(PRIVATE_HEADERS);
	const inv = findByEditKey(params.key);
	if (!inv) error(404, '编辑链接无效或已失效');
	return { templateId: inv.templateId, draft: inv.data };
};
