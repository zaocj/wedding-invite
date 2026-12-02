import { error, json } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { dev } from '$app/environment';
import { db, invitations } from '$lib/server/db';
import { cosConfigured, presignPut } from '$lib/server/cos';
import { hit } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

/**
 * 申请上传地址（编辑器用）。浏览器拿到地址后自己把文件 PUT 到 COS，文件不经过本服务器。
 *
 * 请求：POST JSON { invitationId, kind: 'photo' | 'music', contentType, size }
 * 返回：{ key, url, headers, expiresAt }
 *   1. 浏览器：await fetch(url, { method: 'PUT', headers, body: file })，200 即成功
 *   2. 成功后把 key（对象键，不是网址）写进请帖 data，比如 gallery[i].url = key
 *
 * 对象键：inv/<请帖id>/photos/<随机名>.<扩展名>、inv/<请帖id>/music/<随机名>.<扩展名>
 * 签名里带了 Content-Type 和 Content-Length，浏览器只能按申请时的类型和大小上传这一个文件。
 * 存储桶要在 COS 控制台配 CORS：允许本站域名（和 http://localhost:5173）的 PUT，允许 Content-Type 头。
 */

const MB = 1024 * 1024;

/** 每种文件允许的类型 → 扩展名，以及大小上限 */
const KINDS = {
	photo: {
		dir: 'photos',
		maxSize: 10 * MB,
		types: { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' } as Record<string, string>
	},
	music: {
		dir: 'music',
		maxSize: 20 * MB,
		types: { 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac' } as Record<string, string>
	}
} as const;
type Kind = keyof typeof KINDS;

/** 限流：同一个 IP 10 分钟最多申请 200 次（一份请帖几十张照片，重传几次也够） */
const LIMIT_PER_IP: [number, number] = [200, 10 * 60_000];

/** 随机文件名：12 位十六进制，不用原文件名（不重名、猜不到） */
function randomName(): string {
	return crypto.randomUUID().replace(/-/g, '').slice(0, 12);
}

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	// TODO(登录)：登录做好后，这里改成校验「当前用户是这份请帖的 userId」。
	// 在那之前只在本地开发时开放：请帖 id 会出现在已发布请帖的回执表单里，不校验身份的话任何宾客都能往这份请帖的目录里传文件。
	if (!dev) error(403, '上传需要登录，登录功能还没做');

	if (!cosConfigured()) error(503, '服务器没有配置 COS，见 docs/ENV.md');

	const wait = hit(`upload:ip:${getClientAddress()}`, ...LIMIT_PER_IP);
	if (wait) error(429, `操作太频繁了，请 ${Math.ceil(wait / 60)} 分钟后再试`);

	let body: Record<string, unknown>;
	try {
		body = await request.json();
	} catch {
		error(400, '请求格式不对，要 JSON');
	}

	const invitationId = String(body.invitationId ?? '').slice(0, 64);
	const kind = String(body.kind ?? '') as Kind;
	const contentType = String(body.contentType ?? '').toLowerCase().trim();
	const size = Number(body.size);

	const rule = KINDS[kind];
	if (!rule) error(400, 'kind 只能是 photo 或 music');
	const ext = rule.types[contentType];
	if (!ext) error(400, `不支持的文件类型：${contentType || '空'}，可用 ${Object.keys(rule.types).join(' / ')}`);
	if (!Number.isInteger(size) || size <= 0) error(400, '文件大小不对');
	if (size > rule.maxSize) error(413, `文件太大，最大 ${rule.maxSize / MB}MB`);

	const inv = db.select({ id: invitations.id }).from(invitations).where(eq(invitations.id, invitationId)).get();
	if (!inv) error(404, '请帖不存在');

	// 目录用请帖 id，不用 slug（slug 会改，id 不变）
	const key = `inv/${inv.id}/${rule.dir}/${randomName()}.${ext}`;
	const signed = presignPut(key, contentType, size);

	return json({ key, ...signed }, { headers: { 'Cache-Control': 'no-store' } });
};
