import { error, json, redirect } from '@sveltejs/kit';
import { and, count, eq } from 'drizzle-orm';
import { db, invitations, rsvps } from '$lib/server/db';
import { hit } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

/**
 * 出席回执。请帖页的表单直接 POST 到这里（multipart/form-data 或 urlencoded）：
 *   - 页面里的 src/lib/scripts/invite.js 用 fetch 提交，带 accept: application/json → 返回 JSON
 *   - 没有 JS 时浏览器原生提交 → 303 跳回请帖页
 * 字段：invitationId, name, guests(0 = 不来), attending(yes/no，可选), message
 *
 * 去重：同一份请帖里同一个名字只保留一条（唯一索引 invitation_id + name），再次提交视为修改。
 * 防刷：按 IP、按「IP + 请帖」、按请帖三个维度限流，每份请帖的回执总数也有上限。
 * 部署在 Caddy 后面时，要设 ADDRESS_HEADER=X-Forwarded-For 和 XFF_DEPTH=1，否则拿到的 IP 全是 127.0.0.1。
 */

/** 限流规则：[窗口内次数, 窗口毫秒] */
const MIN = 60_000;
const LIMITS = {
	/** 同一个 IP 对所有请帖：10 分钟 20 次（一家人用同一个手机/同一个 Wi-Fi 帮几个人填也够用） */
	ip: [20, 10 * MIN],
	/** 同一个 IP 对同一份请帖：10 分钟 10 次 */
	ipInvitation: [10, 10 * MIN],
	/** 同一份请帖所有人加起来：1 小时 300 次（挡住换 IP 的批量刷） */
	invitation: [300, 60 * MIN]
} as const;
/** 每份请帖最多保存多少条回执 */
const MAX_RSVPS_PER_INVITATION = 2000;

/** 统一名字写法：去掉首尾空白、把连续空白压成一个，最多 40 个字符 */
function cleanName(raw: string): string {
	return raw.replace(/\s+/g, ' ').trim().slice(0, 40);
}

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const fd = await request.formData();
	const invitationId = String(fd.get('invitationId') ?? '').slice(0, 64);
	const name = cleanName(String(fd.get('name') ?? ''));
	const message = String(fd.get('message') ?? '').trim().slice(0, 500) || null;
	const guestsRaw = fd.get('guests');
	const attendingRaw = fd.get('attending');

	if (!invitationId || !name) error(400, '请填写名字');

	// 先限流再查库：被刷的时候也不给数据库加压力
	const ip = getClientAddress();
	const wait =
		hit(`rsvp:ip:${ip}`, ...LIMITS.ip) ||
		hit(`rsvp:ip-inv:${ip}:${invitationId}`, ...LIMITS.ipInvitation) ||
		hit(`rsvp:inv:${invitationId}`, ...LIMITS.invitation);
	if (wait) error(429, `提交太频繁了，请 ${Math.ceil(wait / 60)} 分钟后再试`);

	// 两种表单写法：拍立得/信封用人数下拉（0 = 去不了），花园用 attending=yes/no
	let attending: boolean;
	let guests: number;
	if (attendingRaw !== null) {
		attending = attendingRaw !== 'no';
		guests = attending ? Math.max(1, Math.min(20, Number(guestsRaw ?? 1) || 1)) : 0;
	} else {
		guests = Math.max(0, Math.min(20, Number(guestsRaw ?? 1) || 0));
		attending = guests > 0;
	}

	const inv = db
		.select({ id: invitations.id, slug: invitations.slug, status: invitations.status, data: invitations.data })
		.from(invitations)
		.where(eq(invitations.id, invitationId))
		.get();
	if (!inv || inv.status !== 'published') error(404, '请帖不存在');
	if (inv.data?.rsvp === false) error(403, '这份请帖未开启出席回执');

	// 上限只拦新名字；已经填过的人改回执不受影响
	const sameName = db
		.select({ id: rsvps.id })
		.from(rsvps)
		.where(and(eq(rsvps.invitationId, invitationId), eq(rsvps.name, name)))
		.get();
	if (!sameName) {
		const total = db.select({ n: count() }).from(rsvps).where(eq(rsvps.invitationId, invitationId)).get()?.n ?? 0;
		if (total >= MAX_RSVPS_PER_INVITATION) error(409, '这份请帖的回执已经满了，请直接联系新人');
	}

	// 同名再次提交 = 修改：覆盖出席情况、人数、留言，并刷新时间
	const result = db
		.insert(rsvps)
		.values({ invitationId, name, attending, guests, message })
		.onConflictDoUpdate({
			target: [rsvps.invitationId, rsvps.name],
			set: { attending, guests, message, createdAt: new Date() }
		})
		.returning({ id: rsvps.id })
		.get();

	if (request.headers.get('accept')?.includes('application/json')) {
		return json({ ok: true, id: result.id });
	}
	redirect(303, `/${inv.slug}?rsvp=ok#rsvp`);
};
