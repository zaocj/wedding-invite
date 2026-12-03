import { error, json } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db, invitations } from '$lib/server/db';
import { findByEditKey, PRIVATE_HEADERS } from '$lib/server/drafts';
import { hit } from '$lib/server/rate-limit';
import { applyEdits } from '$lib/templates/editable';
import { TEMPLATE_RULES } from '$lib/templates/rules';
import type { RequestHandler } from './$types';

/**
 * 编辑器自动保存：PUT JSON { templateId, data }。
 * 只做格式清洗（见 editable.ts 的 applyEdits），不检查必填；必填到发布时才检查。
 */
const LIMIT_PER_KEY: [number, number] = [300, 10 * 60_000];
/** 一份请帖的 data 序列化后最多多大 */
const MAX_BYTES = 64 * 1024;

export const PUT: RequestHandler = async ({ params, request }) => {
	const inv = findByEditKey(params.key);
	if (!inv) error(404, '编辑链接无效或已失效');

	const wait = hit(`edit:${params.key}`, ...LIMIT_PER_KEY);
	if (wait) error(429, `保存得太频繁了，请 ${wait} 秒后再试`);

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		error(400, '请求格式不对，要 JSON');
	}
	const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
	const templateId = typeof b.templateId === 'string' && TEMPLATE_RULES[b.templateId] ? b.templateId : inv.templateId;
	const data = applyEdits(templateId, inv.data, b.data, inv.id);
	if (JSON.stringify(data).length > MAX_BYTES) error(413, '内容太多了，删减一些再试');

	db.update(invitations).set({ templateId, data }).where(eq(invitations.id, inv.id)).run();
	return json({ ok: true, savedAt: Date.now() }, { headers: PRIVATE_HEADERS });
};
