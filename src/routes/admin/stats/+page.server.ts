import { requireAdmin, viewerOf } from '$lib/server/auth';
import { PRIVATE_HEADERS } from '$lib/server/drafts';
import { RANGES, adminStats } from '$lib/server/stats';
import type { PageServerLoad } from './$types';

/**
 * 访问统计 /admin/stats（只有管理员能进）：推广漏斗 + 每份已发布请帖的打开数。
 * 时间范围用链接参数 ?range=7|30|all，默认 30 天。数据怎么记见 src/routes/api/hit/+server.ts。
 */
export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
	setHeaders(PRIVATE_HEADERS);
	const me = requireAdmin(locals.user, url);

	const raw = url.searchParams.get('range') ?? '30';
	const range = RANGES.find((r) => r.value === raw) ?? RANGES[1];

	return {
		viewer: viewerOf(me),
		range: range.value,
		ranges: RANGES.map((r) => ({ value: r.value, label: r.label })),
		...adminStats(range.days)
	};
};
