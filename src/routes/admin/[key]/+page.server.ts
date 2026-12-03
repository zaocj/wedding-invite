import { error } from '@sveltejs/kit';
import { desc, eq } from 'drizzle-orm';
import { db, invitations, rsvps } from '$lib/server/db';
import { dateTexts } from '$lib/templates/format';
import { normalize } from '$lib/templates/types';
import type { PageServerLoad } from './$types';

/**
 * 回执查看页：/admin/<adminKey>。一份请帖一个链接，只显示这一份请帖的回执，不和其它请帖合并。
 * 不用登录，有链接就能看；链接由 scripts/rsvp-link.js 生成 / 重置（重置后旧链接立刻失效）。
 * 只读：删回执、改回执还是直接改数据库。
 */

const KEY_RE = /^[A-Za-z0-9_-]{32}$/;
const AUDIENCE_LABEL = { couple: '新人版', 'groom-parents': '男方父母版', 'bride-parents': '女方父母版' } as const;

export const load: PageServerLoad = async ({ params, setHeaders }) => {
	// 不缓存、不进搜索引擎、点页面里的链接不把这个地址带给别的网站
	setHeaders({
		'cache-control': 'private, no-store',
		'x-robots-tag': 'noindex, nofollow',
		'referrer-policy': 'no-referrer'
	});

	if (!KEY_RE.test(params.key)) error(404, '链接无效或已失效');

	const inv = db
		.select({ id: invitations.id, slug: invitations.slug, data: invitations.data, status: invitations.status })
		.from(invitations)
		.where(eq(invitations.adminKey, params.key))
		.get();
	if (!inv) error(404, '链接无效或已失效');

	const d = normalize(inv.data);
	const list = db
		.select({ name: rsvps.name, attending: rsvps.attending, guests: rsvps.guests, message: rsvps.message, at: rsvps.createdAt })
		.from(rsvps)
		.where(eq(rsvps.invitationId, inv.id))
		.orderBy(desc(rsvps.createdAt), desc(rsvps.id))
		.all();

	return {
		invitation: {
			slug: inv.slug,
			published: inv.status === 'published',
			couple: [d.groom, d.bride].filter(Boolean).join(' & '),
			audience: AUDIENCE_LABEL[d.audience ?? 'couple'] ?? '',
			date: dateTexts(d.date).dateZh,
			rsvpOpen: d.rsvp !== false
		},
		rsvps: list.map((r) => ({ ...r, attending: !!r.attending, at: r.at.getTime() }))
	};
};
