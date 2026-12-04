/**
 * 图片 / 音乐地址。数据库里只存 COS 对象键（如 `inv/<请帖id>/photos/a.webp`），
 * 渲染时由这里拼上 PUBLIC_MEDIA_BASE_URL 和腾讯云数据万象的缩图参数。规则见 AGENTS.md「图片 / 音乐存储」。
 * 依赖 $env，只能在 SvelteKit 里用；scripts/ 下的脚本不要 import 它。
 */
import { env } from '$env/dynamic/public';
import type { InvitationData } from './templates/types';

export type MediaPreset = 'cover' | 'gallery' | 'avatar' | 'share' | 'raw';

/** 数据万象处理参数：按宽度缩放并转 WebP。raw = 原文件（音乐、分享图） */
const PRESETS: Record<MediaPreset, string> = {
	cover: 'imageMogr2/thumbnail/1080x/format/webp',
	gallery: 'imageMogr2/thumbnail/1080x/format/webp',
	avatar: 'imageMogr2/thumbnail/400x/format/webp',
	/** 分享图：短边缩到 600 再居中裁成 600×600，转 JPG（分享卡片普遍不认 WebP） */
	share: 'imageMogr2/thumbnail/600x600r/crop/600x600/gravity/center/format/jpg/quality/85',
	raw: ''
};

/**
 * 对象键 → 可访问的网址。
 * - 空值 → ''（模板显示占位色块）
 * - 已经是完整网址（旧数据）、站内路径 `/...`、data: → 原样返回，不加缩图参数
 * - 没配 PUBLIC_MEDIA_BASE_URL → ''，并在服务端打一次警告
 */
export function mediaUrl(value: string | undefined, preset: MediaPreset = 'raw', base = env.PUBLIC_MEDIA_BASE_URL ?? ''): string {
	const v = (value ?? '').trim();
	if (!v) return '';
	if (/^(https?:)?\/\//i.test(v) || v.startsWith('/') || v.startsWith('data:')) return v;
	if (!base) {
		warnNoBase();
		return '';
	}
	const path = v.split('/').map(encodeURIComponent).join('/');
	const url = `${base.replace(/\/+$/, '')}/${path}`;
	const p = PRESETS[preset];
	return p ? `${url}?${p}` : url;
}

let warned = false;
function warnNoBase() {
	if (warned) return;
	warned = true;
	console.warn('[media] 没有配置 PUBLIC_MEDIA_BASE_URL，COS 对象键无法拼成网址，图片和音乐会显示为空。见 docs/ENV.md');
}

/**
 * 模板自带的装饰图（如鲜花素材），放在 COS `assets/` 下，所有请帖共用，由站长上传，用户上传不会写到这里。
 * key 是 assets/ 后面的部分，如 `flowers/rose-red.webp`。w = 让数据万象按宽度缩图（透明 webp 缩完仍是 webp）。
 */
export function decorUrl(key: string, w = 0, base = env.PUBLIC_MEDIA_BASE_URL ?? ''): string {
	const url = mediaUrl(`assets/${key}`, 'raw', base);
	return url && w ? `${url}?imageMogr2/thumbnail/${w}x/format/webp` : url;
}

/** 媒体域名（如 https://image.minvitation.site），给 <link rel="preconnect"> 用；没配时返回 '' */
export function mediaOrigin(base = env.PUBLIC_MEDIA_BASE_URL ?? ''): string {
	try {
		return base ? new URL(base).origin : '';
	} catch {
		return '';
	}
}

/** 把请帖数据里所有媒体字段换成网址。模板里 `withMedia(normalize(raw))` 之后直接用 */
export function withMedia(d: InvitationData): InvitationData {
	return {
		...d,
		music: mediaUrl(d.music),
		coverPhoto: mediaUrl(d.coverPhoto, 'cover'),
		endPhoto: mediaUrl(d.endPhoto, 'cover'),
		groomAvatar: mediaUrl(d.groomAvatar, 'avatar'),
		brideAvatar: mediaUrl(d.brideAvatar, 'avatar'),
		shareImage: mediaUrl(d.shareImage),
		gallery: d.gallery.map((p) => ({ ...p, url: mediaUrl(p.url, 'gallery') }))
	};
}

/** 托管在 COS `fonts/<slug>.css` 的切片字体清单（由 scripts/fetch-google-fonts.ts 拉取） */
export type FontSlug =
	| 'noto-serif-sc'
	| 'ma-shan-zheng'
	| 'long-cang'
	| 'caveat'
	| 'cormorant-garamond'
	| 'pinyon-script'
	| 'zcool-kuaile';

/**
 * 字体切片 CSS 网址列表。
 * 每个 CSS 仅声明按 unicode-range 拆分的 @font-face，浏览器只按需拉取页面实际用到的字符分片。
 */
export function fontCssUrls(fonts: readonly FontSlug[]): string[] {
	return fonts.map((slug) => mediaUrl(`fonts/${slug}.css`)).filter(Boolean);
}
