import { error, json } from '@sveltejs/kit';
import { cosConfigured, deleteObject } from '$lib/server/cos';
import { PRIVATE_HEADERS } from '$lib/server/drafts';
import { deletePhoto, getPhoto, photoUsage } from '$lib/server/photos';
import type { RequestHandler } from './$types';

/**
 * 从「我的照片」里删一张。要登录，只能删自己的。
 *   DELETE            有请帖在用 → 409 { used: [{ id, title }] }，什么都不删，前端先提示
 *   DELETE ?force=1   确认后删除：只从照片库里去掉，用着它的请帖照常显示（文件留在 COS 上）
 * 没有请帖在用的新照片（usersphotos/<uid>/…），COS 上的文件也一起删；老照片的文件不动。
 */
export const DELETE: RequestHandler = async ({ locals, params, url }) => {
	const user = locals.user;
	if (!user) error(401, '登录已过期，请重新登录');
	const photo = getPhoto(user.id, Number(params.id));
	if (!photo) error(404, '没有这张照片');

	const used = photoUsage(user.id).get(photo.key) ?? [];
	if (used.length && url.searchParams.get('force') !== '1') return json({ used }, { status: 409, headers: PRIVATE_HEADERS });

	deletePhoto(user.id, photo.id);
	if (!used.length && photo.key.startsWith(`usersphotos/${user.uid}/photos/`) && cosConfigured()) {
		await deleteObject(photo.key).catch((e) => console.warn('[photos] COS 文件删除失败，只删了记录', photo.key, e?.code ?? e));
	}
	return json({ ok: true }, { headers: PRIVATE_HEADERS });
};
