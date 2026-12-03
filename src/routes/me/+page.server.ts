import { desc, eq } from 'drizzle-orm';
import { db, invitations } from '$lib/server/db';
import { requireUser, viewerOf } from '$lib/server/auth';
import { PRIVATE_HEADERS } from '$lib/server/drafts';
import { getTemplate } from '$lib/templates/registry';
import type { PageServerLoad } from './$types';

/** 我的请帖：当前账号名下的所有请帖（草稿和已发布），带编辑、预览、回执、正式链接 */
export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
	setHeaders(PRIVATE_HEADERS);
	const user = requireUser(locals.user, url);

	const rows = db
		.select({
			id: invitations.id,
			slug: invitations.slug,
			templateId: invitations.templateId,
			data: invitations.data,
			status: invitations.status,
			adminKey: invitations.adminKey,
			editKey: invitations.editKey,
			updatedAt: invitations.updatedAt
		})
		.from(invitations)
		.where(eq(invitations.userId, user.id))
		.orderBy(desc(invitations.updatedAt))
		.all();

	return {
		viewer: viewerOf(user),
		list: rows.map((r) => {
			const d = r.data;
			const names = [d.groom, d.bride].filter((s) => s?.trim()).join(' & ');
			return {
				id: r.id,
				templateId: r.templateId,
				templateName: getTemplate(r.templateId)?.name ?? r.templateId,
				title: names || '还没填新人名字',
				date: d.date ? d.date.slice(0, 10).replace(/-/g, '.') : '',
				venue: d.venue ?? '',
				published: r.status === 'published',
				editUrl: r.editKey ? `/edit/${r.editKey}` : null,
				previewUrl: r.editKey ? `/edit/${r.editKey}/preview` : r.slug ? `/${r.slug}` : null,
				publicPath: r.status === 'published' && r.slug ? `/${r.slug}` : null,
				rsvpUrl: r.adminKey ? `/admin/${r.adminKey}` : null,
				updatedAt: r.updatedAt.getTime()
			};
		})
	};
};
