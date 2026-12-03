/**
 * slug 规则：发布时用。保留词不能被用户占用（这些是站点自己的路由/静态目录）。
 */
export const RESERVED_SLUGS = new Set([
	'editor', 'edit', 'api', 'admin', 'login', 'logout', 'register', 'me', 'signup', 'account', 'settings',
	'pay', 'payment', 'order', 'orders', 'templates', 'template', 'preview', 'help', 'about',
	'terms', 'privacy', 'static', 'assets', 'js', 'css', 'img', 'images', 'fonts', 'audio', 'artwork',
	'_app', 'favicon.ico', 'robots.txt', 'sitemap.xml', 'www', 'mp', 'wx', 'wechat'
]);

/** 小写字母/数字/连字符，2-40 位，不能以连字符开头或结尾 */
export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;

export function slugError(slug: string): string | null {
	if (!SLUG_RE.test(slug) || slug.length < 2) return '链接只能用小写字母、数字和 -，长度 2-40 位';
	if (RESERVED_SLUGS.has(slug)) return '这个链接是系统保留的，换一个吧';
	return null;
}
