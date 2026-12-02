import { error } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { db, invitations } from '$lib/server/db';
import { RESERVED_SLUGS, SLUG_RE } from '$lib/server/slug';
import type { PageServerLoad } from './$types';

// 请帖页：只做服务端渲染，输出纯 HTML + CSS，不带 Svelte 运行时
export const csr = false;
export const prerender = false;

export const load: PageServerLoad = async ({ params, setHeaders }) => {
	const slug = params.slug.toLowerCase();
	if (!SLUG_RE.test(slug) || RESERVED_SLUGS.has(slug)) error(404, '请帖不存在');

	const inv = db
		.select({
			id: invitations.id,
			slug: invitations.slug,
			templateId: invitations.templateId,
			data: invitations.data,
			updatedAt: invitations.updatedAt
		})
		.from(invitations)
		.where(and(eq(invitations.slug, slug), eq(invitations.status, 'published')))
		.get();

	if (!inv) error(404, '请帖不存在或还没有发布');

	// 只有成功的请帖页才让 CDN 缓存 7 天；浏览器不缓存（max-age=0），改了内容刷新 CDN 即可生效
	setHeaders({
		'cache-control': 'public, max-age=0, s-maxage=604800',
		'last-modified': inv.updatedAt.toUTCString()
	});

	return { invitation: inv };
};
