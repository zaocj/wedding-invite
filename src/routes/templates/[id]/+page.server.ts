import { error } from '@sveltejs/kit';
import { getTemplate } from '$lib/templates/registry';
import { sampleFor } from '$lib/templates/samples';
import type { PageServerLoad } from './$types';

// 模板预览：用示例数据渲染整张请帖（不读数据库），和正式请帖页一样只输出 HTML + CSS
export const csr = false;
export const prerender = false;

export const load: PageServerLoad = async ({ params, setHeaders }) => {
	const def = getTemplate(params.id);
	if (!def) error(404, '没有这个模板');

	setHeaders({ 'cache-control': 'public, max-age=0, s-maxage=86400' });
	return { templateId: def.id, name: def.name, data: sampleFor(def.id) };
};
