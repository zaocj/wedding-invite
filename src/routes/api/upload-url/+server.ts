import { error, json } from '@sveltejs/kit';
import { cosConfigured, presignPut } from '$lib/server/cos';
import { draftForApi, PRIVATE_HEADERS } from '$lib/server/drafts';
import { hit } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

/**
 * 申请上传地址（编辑器用）。浏览器拿到地址后自己把文件 PUT 到 COS，文件不经过本服务器。
 *
 * 请求：POST JSON { editKey, kind: 'photo' | 'music', contentType, size }
 * 返回：{ key, url, headers, expiresAt }
 *   1. 浏览器：PUT url（带上 headers），200 即成功
 *   2. 成功后把 key（对象键，不是网址）写进请帖 data，比如 gallery[i].url = key，再由自动保存存进数据库
 *
 * 身份：要登录，且 editKey 对应的请帖必须是当前用户的（drafts.ts 的 draftForApi）。目录由服务端决定，浏览器没法指定。
 * 对象键：inv/<请帖id>/photos/<12 位随机名>.<扩展名>、inv/<请帖id>/music/<12 位随机名>.<扩展名>
 *   这个格式 editable.ts 的 applyEdits() 保存时会再核对一遍，改这里要同步改那里。
 * 签名里带了 Content-Type 和 Content-Length，浏览器只能按申请时的类型和大小上传这一个文件。
 * 存储桶要在 COS 控制台配 CORS：允许本站域名（和 http://localhost:5173）的 PUT，允许 Content-Type 头。
 */

const MB = 1024 * 1024;

/** 每种文件允许的类型 → 扩展名，以及大小上限。照片在浏览器里已压成 webp/jpeg（长边 1600），正常几百 KB */
const KINDS = {
	photo: {
		dir: 'photos',
		maxSize: 5 * MB,
		types: { 'image/webp': 'webp', 'image/jpeg': 'jpg' } as Record<string, string>
	},
	music: {
		dir: 'music',
		maxSize: 10 * MB,
		types: { 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac' } as Record<string, string>
	}
} as const;
type Kind = keyof typeof KINDS;

/** 限流：同一个 IP 10 分钟最多 200 次；同一份请帖 1 小时最多 150 次（30 张照片重传几轮也够） */
const LIMIT_PER_IP: [number, number] = [200, 10 * 60_000];
const LIMIT_PER_INV: [number, number] = [150, 60 * 60_000];

/** 随机文件名：12 位十六进制，不用原文件名（不重名、猜不到） */
function randomName(): string {
	return crypto.randomUUID().replace(/-/g, '').slice(0, 12);
}

export const POST: RequestHandler = async ({ request, getClientAddress, locals }) => {
	if (!cosConfigured()) error(503, '服务器没有配置 COS，见 docs/ENV.md');

	const wait = hit(`upload:ip:${getClientAddress()}`, ...LIMIT_PER_IP);
	if (wait) error(429, `上传太频繁了，请 ${Math.ceil(wait / 60)} 分钟后再试`);

	let body: Record<string, unknown>;
	try {
		body = await request.json();
	} catch {
		error(400, '请求格式不对，要 JSON');
	}

	const inv = draftForApi(String(body.editKey ?? ''), locals.user);

	const kind = String(body.kind ?? '') as Kind;
	const contentType = String(body.contentType ?? '').toLowerCase().trim();
	const size = Number(body.size);

	const rule = KINDS[kind];
	if (!rule) error(400, 'kind 只能是 photo 或 music');
	const ext = rule.types[contentType];
	if (!ext) error(400, kind === 'music' ? '音乐只支持 mp3 或 m4a' : '照片格式不对');
	if (!Number.isInteger(size) || size <= 0) error(400, '文件大小不对');
	if (size > rule.maxSize) error(413, `文件太大，最大 ${rule.maxSize / MB}MB`);

	const waitInv = hit(`upload:inv:${inv.id}`, ...LIMIT_PER_INV);
	if (waitInv) error(429, `这份请帖上传太频繁了，请 ${Math.ceil(waitInv / 60)} 分钟后再试`);

	// 目录用请帖 id，不用 slug（slug 会改，id 不变）
	const key = `inv/${inv.id}/${rule.dir}/${randomName()}.${ext}`;
	const signed = presignPut(key, contentType, size);

	return json({ key, ...signed }, { headers: PRIVATE_HEADERS });
};
