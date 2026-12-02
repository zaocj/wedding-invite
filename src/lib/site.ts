/**
 * 站点级公开配置（读环境变量，避免把域名/备案号写死在模板里）。
 * 依赖 $env，只能在 SvelteKit 里用；scripts/ 下的脚本不要 import 它。
 */
import { env } from '$env/dynamic/public';

export const ICP_URL = 'https://beian.miit.gov.cn/';

/** ICP 备案号（未配置时返回空字符串，页脚不显示） */
export function icpNumber(): string {
	return (env.PUBLIC_ICP_NUMBER ?? '').trim();
}
