/**
 * 图片 / 音乐地址。数据库里只存 COS 对象键（如 `inv/<请帖id>/photos/a.webp`），
 * 渲染时由这里拼上 PUBLIC_MEDIA_BASE_URL 和腾讯云数据万象的缩图参数。规则见 AGENTS.md「图片 / 音乐存储」。
 * 依赖 $env，只能在 SvelteKit 里用；scripts/ 下的脚本不要 import 它。
 */
import { env } from '$env/dynamic/public';
import type { InvitationData } from './templates/types';

export type MediaPreset = 'cover' | 'gallery' | 'avatar' | 'raw';

/** 数据万象处理参数：按宽度缩放并转 WebP。raw = 原文件（音乐、分享图） */
const PRESETS: Record<MediaPreset, string> = {
	cover: 'imageMogr2/thumbnail/1080x/format/webp',
	gallery: 'imageMogr2/thumbnail/1080x/format/webp',
	avatar: 'imageMogr2/thumbnail/400x/format/webp',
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
