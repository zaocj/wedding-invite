import { error, json } from '@sveltejs/kit';
import { mediaUrl } from '$lib/media';
import { PRIVATE_HEADERS } from '$lib/server/drafts';
import { addPhoto, isHash, listPhotos, PHOTO_MAX_SIZE, PHOTO_TYPES, photoJson, photoKey, photoUsage } from '$lib/server/photos';
import type { RequestHandler } from './$types';

/**
 * 「我的照片」。要登录。
 *   GET  → { photos: [{ id, key, width, height, used }] }，新的在前；used = 有几张请帖在用
 *   POST JSON { hash, key, width, height, size } → { photo }
 *        浏览器把文件 PUT 到 COS 成功后调用，把照片登记进照片库。上传流程见 ./upload/+server.ts
 */

const int = (v: unknown, lo: number, hi: number) => (typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi ? v : null);

export const GET: RequestHandler = async ({ locals }) => {
	const user = locals.user;
	if (!user) error(401, '登录已过期，请重新登录');
	const usage = photoUsage(user.id);
	const photos = listPhotos(user.id).map((p) => photoJson(p, usage.get(p.key)?.length ?? 0));
	return json({ photos }, { headers: PRIVATE_HEADERS });
};

export const POST: RequestHandler = async ({ locals, request, fetch }) => {
	const user = locals.user;
	if (!user) error(401, '登录已过期，请重新登录');
	let body: Record<string, unknown>;
	try {
		body = await request.json();
	} catch {
		error(400, '请求格式不对，要 JSON');
	}
	const hash = body.hash;
	if (!isHash(hash)) error(400, '照片指纹不对');
	const key = String(body.key ?? '');
	// 键必须正好是服务端按这个账号和指纹算出来的那个
	if (!Object.values(PHOTO_TYPES).some((ext) => key === photoKey(user.uid, hash, ext))) error(400, '照片地址不对');
	const width = int(body.width, 1, 20000);
	const height = int(body.height, 1, 20000);
	const size = int(body.size, 1, PHOTO_MAX_SIZE);

	// 确认文件真的传上去了，免得照片库里出现打不开的图
	const r = await fetch(mediaUrl(key), { method: 'HEAD' }).catch(() => null);
	if (!r?.ok) error(400, '没找到上传的文件，请重新上传');

	const photo = addPhoto(user.id, { key, hash, width, height, size });
	return json({ photo: photoJson(photo, photoUsage(user.id).get(key)?.length ?? 0) }, { headers: PRIVATE_HEADERS });
};
