import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

// 模板广场就是首页；/templates 只是为了 /templates/<id> 预览页的路径好看
export const load: PageServerLoad = () => redirect(308, '/');
