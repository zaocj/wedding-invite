/**
 * 模板规则：每个模板支持哪些发帖视角、哪些字段必填，以及发布前的校验。
 * 故意不 import 任何 .svelte 文件，scripts/seed.ts 和以后的发布接口都能直接用。
 * registry.ts 从这里读 audiences / required，新增模板时两边都要登记。
 */
import type { Audience, InvitationData } from './types';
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
	'parents-classic': { audiences: ['groom-parents', 'bride-parents'], required: [...BASE_REQUIRED, 'audience'] }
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
	return errors;
}
