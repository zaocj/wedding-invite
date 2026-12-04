import { redirect } from '@sveltejs/kit';
import { safeNext } from '$lib/server/auth';
import type { PageServerLoad } from './$types';

/**
 * 自助注册已关闭（2026-12-04，jack）：页面只显示微信二维码，让对方联系站长开通账号；没有表单动作，POST 会得到 405。
 * 建账号用 `node scripts/create-user.js <账号>`（见 AGENTS.md「登录」一节）。
 * 以后要重新开放，git 历史里有原来的注册动作（限流、查重、createSession）。
 */
export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	if (locals.user) redirect(303, safeNext(url.searchParams.get('next')));
	return {};
};
