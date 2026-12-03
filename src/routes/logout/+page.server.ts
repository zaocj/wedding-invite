import { redirect } from '@sveltejs/kit';
import { destroySession } from '$lib/server/auth';
import type { Actions, PageServerLoad } from './$types';

/** 退出只接受 POST（顶栏的「退出」按钮是个表单），GET 直接回首页 */
export const load: PageServerLoad = async () => redirect(303, '/');

export const actions: Actions = {
	default: async ({ cookies }) => {
		destroySession(cookies);
		redirect(303, '/');
	}
};
