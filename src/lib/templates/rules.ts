/**
 * 模板规则：每个模板支持哪些发帖视角、哪些字段必填，以及发布前的校验。
 * 故意不 import 任何 .svelte 文件，scripts/seed.ts 和以后的发布接口都能直接用。
 * registry.ts 从这里读 audiences / required，新增模板时两边都要登记。
 */
import type { Audience, InvitationData } from './types';
import { ALBUM_MAX, ALBUM_STYLES } from './types';
import { parseDate } from './format';

export interface TemplateRule {
	/** 这个模板支持的发帖视角，第一个是默认值 */
	audiences: readonly Audience[];
	/** 发布前必须填写的字段 */
	required: readonly (keyof InvitationData)[];
}

const BASE_REQUIRED = ['groom', 'bride', 'date', 'venue', 'address'] as const;

export const TEMPLATE_RULES: Record<string, TemplateRule> = {
	polaroid: { audiences: ['couple'], required: BASE_REQUIRED },
	envelope: { audiences: ['couple'], required: BASE_REQUIRED },
	'garden-light': { audiences: ['couple'], required: BASE_REQUIRED },
	'couple-classic': { audiences: ['couple'], required: BASE_REQUIRED },
	'parents-classic': { audiences: ['groom-parents', 'bride-parents'], required: [...BASE_REQUIRED, 'audience'] },
	watercolor: { audiences: ['couple'], required: BASE_REQUIRED },
	'sweet-envelope': { audiences: ['couple'], required: BASE_REQUIRED },
	'forest-natural': { audiences: ['couple'], required: BASE_REQUIRED },
	'ink-wash': { audiences: ['couple'], required: BASE_REQUIRED },
	editorial: { audiences: ['couple'], required: BASE_REQUIRED },
	bloom: { audiences: ['couple'], required: BASE_REQUIRED },
	vinyl: { audiences: ['couple'], required: BASE_REQUIRED },
	cinema: { audiences: ['couple'], required: BASE_REQUIRED },
	boarding: { audiences: ['couple'], required: BASE_REQUIRED },
	sunflower: { audiences: ['couple'], required: BASE_REQUIRED },
	popup: { audiences: ['couple'], required: BASE_REQUIRED },
	papercut: { audiences: ['couple', 'groom-parents', 'bride-parents'], required: BASE_REQUIRED },
	'black-tie': { audiences: ['couple'], required: BASE_REQUIRED }
};

export const AUDIENCE_LABELS: Record<Audience, string> = {
	couple: '新人自邀',
	'groom-parents': '男方父母',
	'bride-parents': '女方父母'
};

const FIELD_LABELS: Partial<Record<keyof InvitationData, string>> = {
	groom: '新郎姓名',
	bride: '新娘姓名',
	date: '婚礼时间',
	venue: '场地名称',
	address: '详细地址',
	audience: '发帖人'
};

/**
 * 发布前校验：返回给用户看的错误列表，空数组 = 可以发布。
 * 检查必填字段、时间格式（必须带时区）、视角和模板是否匹配。
 */
export function validateInvitation(templateId: string, data: Partial<InvitationData>): string[] {
	const rule = TEMPLATE_RULES[templateId];
	if (!rule) return [`模板「${templateId}」不存在`];
	const errors: string[] = [];

	for (const key of rule.required) {
		const v = data[key];
		if (v === undefined || v === null || (typeof v === 'string' && !v.trim())) {
			errors.push(`请填写${FIELD_LABELS[key] ?? key}`);
		}
	}
	if (data.date && (!parseDate(data.date) || !/(Z|[+-]\d\d:\d\d)$/.test(data.date))) {
		errors.push('婚礼时间格式不对，需要带时区，例如 2027-05-01T17:18:00+08:00');
	}
	const audience = data.audience ?? 'couple';
	if (!rule.audiences.includes(audience)) {
		errors.push(
			`这个模板只支持「${rule.audiences.map((a) => AUDIENCE_LABELS[a]).join(' / ')}」，当前是「${AUDIENCE_LABELS[audience] ?? audience}」`
		);
	}
	if (audience === 'couple' && data.hosts?.some((h) => h.name.trim())) {
		errors.push('新人自邀的请帖不需要长辈署名');
	}
	if (data.receptionTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(data.receptionTime)) {
		errors.push('迎宾时间格式应为 HH:MM，例如 16:30');
	}
	errors.push(...albumErrors(data));
	return errors;
}

/** 相册配置 data.album 的格式检查（字段含义见 types.ts 的 AlbumConfig） */
function albumErrors(data: Partial<InvitationData>): string[] {
	const a = data.album;
	if (a === undefined) return [];
	if (a === null || typeof a !== 'object' || Array.isArray(a)) return ['album 应该是一个对象，例如 { "style": "timeline" }'];
	const errors: string[] = [];
	if (a.style !== undefined && !ALBUM_STYLES.includes(a.style)) {
		errors.push(`album.style 只能是 ${ALBUM_STYLES.join(' / ')}，当前是「${String(a.style)}」`);
	}
	if (a.max !== undefined && !(Number.isInteger(a.max) && a.max >= 1 && a.max <= ALBUM_MAX)) {
		errors.push(`album.max 应为 1–${ALBUM_MAX} 的整数`);
	}
	if (
		a.autoplay !== undefined &&
		typeof a.autoplay !== 'boolean' &&
		!(typeof a.autoplay === 'number' && a.autoplay >= 800 && a.autoplay <= 20000)
	) {
		errors.push('album.autoplay 应为 true / false，或 800–20000 之间的毫秒数');
	}
	if (a.loop !== undefined && typeof a.loop !== 'boolean') errors.push('album.loop 应为 true 或 false');
	if (a.captions !== undefined && typeof a.captions !== 'boolean') errors.push('album.captions 应为 true 或 false');
	if (a.parallax !== undefined && !(typeof a.parallax === 'number' && a.parallax >= 0 && a.parallax <= 0.6)) {
		errors.push('album.parallax 应为 0–0.6 之间的数字');
	}
	if (a.columns !== undefined && a.columns !== 2 && a.columns !== 3) errors.push('album.columns 只能是 2 或 3');
	if (a.lightbox !== undefined && typeof a.lightbox !== 'boolean') errors.push('album.lightbox 应为 true 或 false');
	if (a.hint !== undefined && typeof a.hint !== 'boolean') errors.push('album.hint 应为 true 或 false');
	if (a.speed !== undefined && !(typeof a.speed === 'number' && a.speed >= 10 && a.speed <= 120)) {
		errors.push('album.speed 应为 10–120 之间的数字（像素/秒）');
	}
	for (const [i, p] of (data.gallery ?? []).entries()) {
		for (const k of ['caption', 'title', 'date'] as const) {
			if (p[k] !== undefined && typeof p[k] !== 'string') errors.push(`gallery[${i}].${k} 应为文字`);
		}
	}
	return errors;
}
