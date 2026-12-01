/**
 * 进程内的简单限流（固定时间窗口计数）。
 * 服务器只跑一个 Node 进程（pm2 单实例），所以放内存里就够了；重启后计数清零也无所谓。
 * 如果以后改成多进程 / 多台机器，要换成 SQLite 或 Redis 里的计数。
 */
interface Bucket {
	count: number;
	resetAt: number;
}

const buckets = new Map<string, Bucket>();
let lastSweep = 0;

/** 定期清掉过期的计数，防止 Map 无限增长 */
function sweep(now: number) {
	if (now - lastSweep < 60_000) return;
	lastSweep = now;
	for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
}

/**
 * 记一次请求并判断是否超限。
 * @param key    计数的维度，如 `rsvp:ip:1.2.3.4`
 * @param limit  窗口内最多允许几次
 * @param windowMs 窗口长度（毫秒）
 * @returns 超限时返回还要等多少秒，没超限返回 0
 */
export function hit(key: string, limit: number, windowMs: number, now = Date.now()): number {
	sweep(now);
	let b = buckets.get(key);
	if (!b || b.resetAt <= now) {
		b = { count: 0, resetAt: now + windowMs };
		buckets.set(key, b);
	}
	b.count++;
	return b.count > limit ? Math.ceil((b.resetAt - now) / 1000) : 0;
}

/** 测试用：清空所有计数 */
export function resetRateLimits() {
	buckets.clear();
}
