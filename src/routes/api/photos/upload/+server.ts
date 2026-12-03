import { error, json } from '@sveltejs/kit';
import { cosConfigured, presignPut } from '$lib/server/cos';
import { PRIVATE_HEADERS } from '$lib/server/drafts';
import { findByHash, isHash, PHOTO_MAX_SIZE, PHOTO_TYPES, photoJson, photoKey, photoUsage } from '$lib/server/photos';
import { hit } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

/**
 * 上传照片到「我的照片」（编辑器、我的照片页用）。要登录。照片归账号，不归请帖。
 *
 * 1. 浏览器先算原图（压缩前）的 SHA-256，POST { hash }
 *    → 这个账号传过：{ photo }，直接用，不用压缩也不用上传（秒传）
 *    → 没传过：{ photo: null }
 * 2. 浏览器压缩后 POST { hash, contentType, size } → { key, url, headers }
 *    键 = usersphotos/<uid>/photos/<指纹前 32 位>.<webp|jpg>，由服务端决定
 * 3. 浏览器 PUT url（带 headers），成功后 POST /api/photos 登记
 *
 * 只在同一个账号里去重：别的账号传过同一张图，这里也查不到，各存各的。
 * 签名里带了 Content-Type 和 Content-Length，浏览器只能按申请时的类型和大小上传这一个文件。
 */

/** 限流：同一个 IP 10 分钟 300 次；同一个账号 1 小时 400 次（每张照片最多 2 次请求） */
const LIMIT_PER_IP: [number, number] = [300, 10 * 60_000];
const LIMIT_PER_USER: [number, number] = [400, 60 * 60_000];

export const POST: RequestHandler = async ({ request, locals, getClientAddress }) => {
	const user = locals.user;
	if (!user) error(401, '登录已过期，请重新登录');

	const wait = hit(`photo:ip:${getClientAddress()}`, ...LIMIT_PER_IP) || hit(`photo:user:${user.id}`, ...LIMIT_PER_USER);
	if (wait) error(429, `上传太频繁了，请 ${Math.ceil(wait / 60)} 分钟后再试`);

	let body: Record<string, unknown>;
	try {
		body = await request.json();
	} catch {
		error(400, '请求格式不对，要 JSON');
	}
	const hash = body.hash;
	if (!isHash(hash)) error(400, '照片指纹不对');

	const existing = findByHash(user.id, hash);
	if (existing) return json({ photo: photoJson(existing, photoUsage(user.id).get(existing.key)?.length ?? 0) }, { headers: PRIVATE_HEADERS });
	if (body.contentType === undefined) return json({ photo: null }, { headers: PRIVATE_HEADERS });

	if (!cosConfigured()) error(503, '服务器没有配置 COS，见 docs/ENV.md');
	const contentType = String(body.contentType).toLowerCase().trim();
	const ext = PHOTO_TYPES[contentType];
	if (!ext) error(400, '照片格式不对');
	const size = Number(body.size);
	if (!Number.isInteger(size) || size <= 0) error(400, '文件大小不对');
	if (size > PHOTO_MAX_SIZE) error(413, `文件太大，最大 ${PHOTO_MAX_SIZE / 1024 / 1024}MB`);

	const key = photoKey(user.uid, hash, ext);
	return json({ key, ...presignPut(key, contentType, size) }, { headers: PRIVATE_HEADERS });
};
