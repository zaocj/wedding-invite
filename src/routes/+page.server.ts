import { templates } from '$lib/templates/registry';
import { viewerOf } from '$lib/server/auth';
import type { PageServerLoad } from './$types';

/**
 * 首页 = 模板广场。筛选用链接参数 ?for=couple|parents，链接能直接分享。切换筛选时页面不滚动（链接上带 data-sveltekit-noscroll）。模板顺序、封面、标签都在 registry.ts 的 plaza 字段里。
 * 顶栏（SiteHeader）按登录状态显示姓名和用户菜单，所以要开 CSR，响应也只能 private（不能让 CDN 把某个人的顶栏缓存给所有人）。
 */

const FILTERS = ['all', 'couple', 'parents'] as const;
type Filter = (typeof FILTERS)[number];
/** 首屏右边扇形摆放的三台手机（中间、左、右），不存在的模板会被跳过 */
const FAN = ['couple-classic', 'garden-light', 'envelope'];

export const load: PageServerLoad = async ({ url, setHeaders, locals }) => {
	setHeaders({ 'cache-control': 'private, no-cache' });

	const raw = url.searchParams.get('for') ?? 'all';
	const filter: Filter = (FILTERS as readonly string[]).includes(raw) ? (raw as Filter) : 'all';

	const all = [...templates]
		.sort((a, b) => a.plaza.order - b.plaza.order)
		.map((t) => {
			const couple = t.audiences.includes('couple');
			const parents = t.audiences.some((a) => a !== 'couple');
			return {
				id: t.id,
				name: t.name,
				description: t.description,
				tint: t.plaza.tint,
				highlights: t.plaza.highlights,
				cover: `/plaza/${t.id}.webp`,
				who: [couple && '新人发', parents && '父母发 · 男方 / 女方'].filter(Boolean).join(' · '),
				couple,
				parents
			};
		});

	const counts = { all: all.length, couple: all.filter((t) => t.couple).length, parents: all.filter((t) => t.parents).length };
	const list = filter === 'all' ? all : all.filter((t) => t[filter]);

	const fan = FAN.filter((id) => all.some((t) => t.id === id)).map((id) => `/plaza/${id}.webp`);

	return { filter, counts, list, fan, viewer: viewerOf(locals.user) };
};
