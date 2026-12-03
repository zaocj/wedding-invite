import { error, json } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db, users } from '$lib/server/db';
import { nameError, viewerOf } from '$lib/server/auth';
import { hit } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

/** 当前用户的资料。GET 读；PATCH JSON { name } 改姓名（顶栏菜单「编辑资料」） */
const NO_STORE = { 'cache-control': 'private, no-store' };

export const GET: RequestHandler = async ({ locals }) => json({ user: viewerOf(locals.user) }, { headers: NO_STORE });

export const PATCH: RequestHandler = async ({ locals, request }) => {
	const user = locals.user;
	if (!user) error(401, '登录已过期，请重新登录');

	const wait = hit(`profile:${user.id}`, 30, 10 * 60_000);
	if (wait) error(429, `改得太频繁了，请 ${Math.ceil(wait / 60)} 分钟后再试`);

	let body: Record<string, unknown>;
	try {
		body = await request.json();
	} catch {
		error(400, '请求格式不对，要 JSON');
	}
	const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
	const bad = nameError(name);
	if (bad) error(400, bad);

	db.update(users).set({ nickname: name }).where(eq(users.id, user.id)).run();
	return json({ user: { ...viewerOf(user), name } }, { headers: NO_STORE });
};
