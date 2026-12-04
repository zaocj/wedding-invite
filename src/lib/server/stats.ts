import { and, desc, eq, gte, inArray, isNotNull, sql } from 'drizzle-orm';
import { db, invitations, statsEvents, users } from './db';

/**
 * 访问统计的查询（表 stats_events，怎么记见 src/routes/api/hit/+server.ts）。
 * /admin/stats 看总漏斗和每份请帖，/me 卡片上显示「N 人看过 · 打开 M 次」。
 */

export const RANGES = [
	{ value: '7', label: '最近 7 天', days: 7 },
	{ value: '30', label: '最近 30 天', days: 30 },
	{ value: 'all', label: '全部', days: 0 }
] as const;

const since = (days: number) => (days ? gte(statsEvents.createdAt, new Date(Date.now() - days * 86400_000)) : undefined);

type EventType = 'view' | 'credit' | 'plaza' | 'tpl' | 'use';

/** 某类事件的次数和人数；credit = true 只算从请帖署名进来的 */
function tally(type: EventType, days: number, credit = false) {
	const r = db
		.select({ n: sql<number>`count(*)`, people: sql<number>`count(distinct ${statsEvents.visitor})` })
		.from(statsEvents)
		.where(and(eq(statsEvents.type, type), since(days), credit ? eq(statsEvents.source, 'credit') : undefined))
		.get();
	return { n: r?.n ?? 0, people: r?.people ?? 0 };
}

/** 后台统计页：漏斗 + 每份已发布请帖 */
export function adminStats(days: number) {
	const funnel = {
		view: tally('view', days),
		credit: tally('credit', days),
		plaza: tally('plaza', days, true),
		tpl: tally('tpl', days, true),
		use: tally('use', days, true)
	};
	/** 广场整体（所有来源），给漏斗做参照 */
	const all = { plaza: tally('plaza', days), tpl: tally('tpl', days), use: tally('use', days) };

	const per = db
		.select({
			id: statsEvents.invitationId,
			views: sql<number>`sum(${statsEvents.type} = 'view')`.as('views'),
			people: sql<number>`count(distinct case when ${statsEvents.type} = 'view' then ${statsEvents.visitor} end)`.as('people'),
			credits: sql<number>`sum(${statsEvents.type} = 'credit')`.as('credits'),
			last: sql<number | null>`max(case when ${statsEvents.type} = 'view' then ${statsEvents.createdAt} end)`.as('last')
		})
		.from(statsEvents)
		.where(and(isNotNull(statsEvents.invitationId), since(days)))
		.groupBy(statsEvents.invitationId)
		.as('per');

	const rows = db
		.select({
			id: invitations.id,
			slug: invitations.slug,
			data: invitations.data,
			owner: users.nickname,
			ownerUsername: users.username,
			views: sql<number>`coalesce(${per.views}, 0)`,
			people: sql<number>`coalesce(${per.people}, 0)`,
			credits: sql<number>`coalesce(${per.credits}, 0)`,
			last: per.last
		})
		.from(invitations)
		.innerJoin(users, eq(users.id, invitations.userId))
		.leftJoin(per, eq(per.id, invitations.id))
		.where(eq(invitations.status, 'published'))
		.orderBy(desc(sql`coalesce(${per.views}, 0)`), desc(invitations.updatedAt))
		.all();

	return {
		funnel,
		all,
		list: rows.map((r) => ({
			id: r.id,
			slug: r.slug ?? '',
			title: [r.data.groom, r.data.bride].filter((s) => s?.trim()).join(' & ') || '（没填名字）',
			owner: r.owner?.trim() || r.ownerUsername || '',
			demo: (r.slug ?? '').startsWith('demo-'),
			views: Number(r.views),
			people: Number(r.people),
			credits: Number(r.credits),
			last: r.last ? Number(r.last) * 1000 : null
		}))
	};
}

/** /me：每份请帖从有统计以来的打开次数和人数 */
export function viewCounts(ids: string[]): Map<string, { views: number; people: number }> {
	const out = new Map<string, { views: number; people: number }>();
	if (!ids.length) return out;
	const rows = db
		.select({
			id: statsEvents.invitationId,
			views: sql<number>`count(*)`,
			people: sql<number>`count(distinct ${statsEvents.visitor})`
		})
		.from(statsEvents)
		.where(and(eq(statsEvents.type, 'view'), inArray(statsEvents.invitationId, ids)))
		.groupBy(statsEvents.invitationId)
		.all();
	for (const r of rows) if (r.id) out.set(r.id, { views: r.views, people: r.people });
	return out;
}
