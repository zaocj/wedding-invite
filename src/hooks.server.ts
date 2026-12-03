import type { Handle } from '@sveltejs/kit';
import { readSession } from '$lib/server/auth';

/** 这些路径的响应都是 private, no-store，可以安全地写登录 cookie（续期、清掉过期的） */
const PRIVATE_PATHS = /^\/(me|edit|api|login|register|logout|admin)(\/|$)/;

/** 每个请求读一次登录状态，放进 locals.user（没登录是 null）。规则见 src/lib/server/auth.ts */
export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = readSession(event.cookies, PRIVATE_PATHS.test(event.url.pathname));
	return resolve(event);
};
