import { and, eq } from 'drizzle-orm';
import { db, invitations, statsEvents } from '$lib/server/db';
import { hit } from '$lib/server/rate-limit';
import { getTemplate } from '$lib/templates/registry';
import type { RequestHandler } from './$types';

/**
 * 访问统计上报，src/lib/scripts/stats.js 用 sendBeacon 发 JSON：{ t, v, inv?, tpl?, src? }。
 * 不管记不记都回 204，不给页面报错。规则：
 *   - 管理员登录时打开任何页面都不记；请帖主人打开自己的请帖（view / credit）不记
 *   - view / credit 只记已发布的请帖；tpl / use 只记存在的模板
 *   - 去重（进程内存，重启清零）：同一访客同一份请帖 30 分钟内打开只算 1 次；广场、同一模板预览 30 分钟 1 次；
 *     点署名 5 分钟 1 次；「用这套」1 分钟 1 次
 *   - 同一 IP 10 分钟最多 300 条，超出直接丢
 */

const MIN = 60_000;
type EventType = 'view' | 'credit' | 'plaza' | 'tpl' | 'use';
const TYPES = new Set<string>(['view', 'credit', 'plaza', 'tpl', 'use']);
const VID_RE = /^[a-z0-9]{16,32}$/;
const DEDUPE: Record<EventType, number> = { view: 30 * MIN, credit: 5 * MIN, plaza: 30 * MIN, tpl: 30 * MIN, use: MIN };

const none = () => new Response(null, { status: 204 });

export const POST: RequestHandler = async ({ request, locals, getClientAddress }) => {
	if (hit(`stats:ip:${getClientAddress()}`, 300, 10 * MIN)) return none();
	const user = locals.user;
	if (user?.role === 'admin') return none();

	let body: Record<string, unknown>;
	try {
		const text = await request.text();
		if (text.length > 1000) return none();
		body = JSON.parse(text);
		if (!body || typeof body !== 'object') return none();
	} catch {
		return none();
	}
	const type = String(body.t ?? '');
	const visitor = String(body.v ?? '');
	if (!TYPES.has(type) || !VID_RE.test(visitor)) return none();
	const t = type as EventType;

	let invitationId: string | null = null;
	let templateId: string | null = null;
	const source = body.src === 'credit' && (t === 'plaza' || t === 'tpl' || t === 'use') ? 'credit' : null;

	if (t === 'view' || t === 'credit') {
		const id = String(body.inv ?? '').slice(0, 64);
		const inv = id
			? db
					.select({ id: invitations.id, userId: invitations.userId })
					.from(invitations)
					.where(and(eq(invitations.id, id), eq(invitations.status, 'published')))
					.get()
			: undefined;
		if (!inv || inv.userId === user?.id) return none();
		invitationId = inv.id;
	} else if (t === 'tpl' || t === 'use') {
		const def = getTemplate(String(body.tpl ?? ''));
		if (!def) return none();
		templateId = def.id;
	}

	if (hit(`stats:${t}:${visitor}:${invitationId ?? templateId ?? ''}`, 1, DEDUPE[t])) return none();

	db.insert(statsEvents).values({ type: t, invitationId, templateId, source, visitor }).run();
	return none();
};
