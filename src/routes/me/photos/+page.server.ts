import { requireUser, viewerOf } from '$lib/server/auth';
import { PRIVATE_HEADERS } from '$lib/server/drafts';
import { listPhotos, photoJson, photoUsage } from '$lib/server/photos';
import type { PageServerLoad } from './$types';

/** 我的照片：这个账号上传过的所有照片（新的在前），以及每张被哪些请帖用着 */
export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
	setHeaders(PRIVATE_HEADERS);
	const user = requireUser(locals.user, url);
	const usage = photoUsage(user.id);
	return {
		viewer: viewerOf(user)!,
		photos: listPhotos(user.id).map((p) => ({ ...photoJson(p, usage.get(p.key)?.length ?? 0), usedBy: (usage.get(p.key) ?? []).map((u) => u.title) }))
	};
};
