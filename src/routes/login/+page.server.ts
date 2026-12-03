import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db, users } from '$lib/server/db';
import { burnTime, createSession, safeNext, verifyPassword } from '$lib/server/auth';
import { hit } from '$lib/server/rate-limit';
import type { Actions, PageServerLoad } from './$types';

/** 限流：同一个 IP 10 分钟 30 次，同一个账号 10 分钟 10 次（防止猜密码） */
const LIMIT_IP: [number, number] = [30, 10 * 60_000];
const LIMIT_USER: [number, number] = [10, 10 * 60_000];

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	const next = safeNext(url.searchParams.get('next'));
	if (locals.user) redirect(303, next);
	return { next };
};

export const actions: Actions = {
	default: async ({ request, cookies, getClientAddress }) => {
		const fd = await request.formData();
		const username = String(fd.get('username') ?? '').trim().toLowerCase().slice(0, 40);
		const password = String(fd.get('password') ?? '').slice(0, 200);
		const next = safeNext(String(fd.get('next') ?? ''));

		const wait = hit(`login:ip:${getClientAddress()}`, ...LIMIT_IP) || hit(`login:user:${username}`, ...LIMIT_USER);
		if (wait) return fail(429, { username, message: `尝试次数太多了，请 ${Math.ceil(wait / 60)} 分钟后再试` });
		if (!username || !password) return fail(400, { username, message: '请填写账号和密码' });

		const user = db.select({ id: users.id, passwordHash: users.passwordHash }).from(users).where(eq(users.username, username)).get();
		if (!user) {
			await burnTime(password);
			return fail(400, { username, message: '账号或密码不对' });
		}
		if (!(await verifyPassword(password, user.passwordHash))) return fail(400, { username, message: '账号或密码不对' });

		createSession(user.id, cookies);
		redirect(303, next);
	}
};
