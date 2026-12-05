/**
 * 示例请帖数据：模板广场的「先看效果」（/templates/<id>）和本地测试数据（scripts/seed.ts）共用。
 * 不依赖 $env 和 .svelte，脚本里也能 import。照片留空 = 模板显示占位图。
 */
import type { InvitationData } from './types';

export const SAMPLE: InvitationData = {
	groom: '子墨',
	bride: '念安',
	date: '2027-05-01T17:18:00+08:00',
	city: '杭州',
	venue: '云栖宴会厅',
	address: '杭州市西湖区龙井路 18 号',
	phoneGroom: '',
	phoneBride: '',
	music: '',
	seal: 'Z&N',
	coverPhoto: '',
	endPhoto: '',
	gallery: [
		{ url: '', caption: '初见' },
		{ url: '', caption: '一起散步' },
		{ url: '', caption: '靠近一点' },
		{ url: '', caption: '走向你' },
		{ url: '', caption: '小默契' },
		{ url: '', caption: '我们' }
	],
	schedule: [
		{ time: '16:30', title: '迎宾签到' },
		{ time: '17:18', title: '婚礼仪式' },
		{ time: '18:00', title: '晚宴开席' },
		{ time: '19:30', title: '敬酒合影' }
	],
	lunar: '农历三月廿五',
	receptionTime: '16:30'
};

/** 相册新样式的演示照片：带日期、小标题和较长的说明 */
export const STORY: InvitationData['gallery'] = [
	{ url: '', date: '2019.05.20', title: '初见', caption: '图书馆靠窗的位置，你借走了我想看的那本书' },
	{ url: '', date: '2020.10', title: '一起散步', caption: '沿着西湖走了一整圈，谁也没说累' },
	{ url: '', date: '2021.02.14', title: '靠近一点', caption: '第一个情人节，手忙脚乱的晚餐' },
	{ url: '', date: '2023.07', title: '走向你', caption: '异地的第 300 天，终于不用再说再见' },
	{ url: '', date: '2025.12.24', title: '小默契', caption: '一个眼神就知道对方想吃什么' },
	{ url: '', date: '2026.10.01', title: '我们', caption: '他单膝跪地，我说了「我愿意」' }
];

/** 男方父母版的示例署名 */
export const SAMPLE_HOSTS: InvitationData['hosts'] = [
	{ label: '父亲', name: '林建国' },
	{ label: '母亲', name: '周婉清' }
];

/** 水彩花园的示例（原稿 wedding-watercolor-v2.html 的文案） */
export const SAMPLE_WATERCOLOR: InvitationData = {
	...SAMPLE,
	groom: '林屿',
	bride: '沈栀',
	date: '2027-05-29T16:00:00+08:00',
	city: '',
	venue: '花间庭 · 玻璃花房',
	address: '栀子路 5 号',
	seal: '',
	lunar: '',
	receptionTime: '',
	gallery: ['初遇', '相知', '同行', '旅途', '求婚', '此刻'].map((caption) => ({ url: '', caption })),
	schedule: [
		{ time: '16:00', title: '宾客入场', note: '花茶与迎宾小点' },
		{ time: '16:40', title: '婚礼仪式', note: '在花拱门下交换誓言' },
		{ time: '17:30', title: '花园晚宴', note: '长桌、烛光与祝福' },
		{ time: '19:30', title: '夜色派对', note: '音乐与花瓣雨' }
	]
};

/** 信封甜心的示例（原稿「子墨 & 念安」，人和地点同 SAMPLE） */
export const SAMPLE_SWEET: InvitationData = {
	...SAMPLE,
	gallery: ['他', '她', '一起散步', '靠近一点', '走向你', '我们'].map((caption) => ({ url: '', caption }))
};

/** 森系自然的示例（原稿「森系自然 · 婚礼请柬.html」的文案） */
export const SAMPLE_FOREST: InvitationData = {
	...SAMPLE,
	groom: '顾言',
	bride: '宋禾',
	date: '2027-10-16T15:00:00+08:00',
	city: '',
	venue: '松间庄园 · 林中草坪',
	address: '云杉路 6 号',
	seal: '',
	lunar: '',
	receptionTime: '',
	gallery: ['初遇', '相知', '同居', '旅途', '求婚', '此刻'].map((caption) => ({ url: '', caption })),
	schedule: [
		{ time: '15:00', title: '宾客签到', note: '花草茶与手作伴手礼' },
		{ time: '15:40', title: '草坪仪式', note: '在树影下，说出我愿意' },
		{ time: '17:00', title: '长桌晚宴', note: '一起吃一顿慢慢的饭' },
		{ time: '19:30', title: '篝火夜谈', note: '星空、吉他与祝福' }
	]
};

/** 水墨东方的示例：带农历，照片说明用短词（竖排在照片旁） */
export const SAMPLE_INK: InvitationData = {
	...SAMPLE,
	seal: '',
	gallery: ['初见', '同游', '听雨', '归途', '执手', '此心'].map((caption) => ({ url: '', caption }))
};

/** 杂志大片的示例：封面大标题 + 带说明的流程 */
export const SAMPLE_EDITORIAL: InvitationData = {
	...SAMPLE,
	seal: '',
	tagline: '我们结婚了',
	gallery: ['初见', '一起散步', '靠近一点', '走向你', '小默契', '我们'].map((caption) => ({ url: '', caption })),
	schedule: [
		{ time: '16:30', title: '迎宾签到', note: '香槟、甜点与合影墙' },
		{ time: '17:18', title: '婚礼仪式', note: '交换誓言与戒指' },
		{ time: '18:00', title: '晚宴开席', note: '一起吃一顿好饭' },
		{ time: '19:30', title: '敬酒合影', note: '和每一位朋友碰杯' }
	]
};

export const SAMPLE_VINYL: InvitationData = {
	...SAMPLE_EDITORIAL,
	tagline: '我们的婚礼'
};

export const SAMPLE_CINEMA: InvitationData = {
	...SAMPLE_EDITORIAL,
	tagline: '我们结婚了',
	gallery: ['初见', '一起散步', '靠近一点', '走向你', '小默契', '我们'].map((caption) => ({ url: '', caption }))
};

/** 某个模板的示例数据：父母版用男方父母视角并带署名；水彩、信封甜心、森系用各自原稿的文案；其它模板用 SAMPLE */
export function sampleFor(templateId: string): InvitationData {
	if (templateId === 'parents-classic') return { ...SAMPLE, audience: 'groom-parents', hosts: SAMPLE_HOSTS };
	if (templateId === 'watercolor') return SAMPLE_WATERCOLOR;
	if (templateId === 'sweet-envelope') return SAMPLE_SWEET;
	if (templateId === 'forest-natural') return SAMPLE_FOREST;
	if (templateId === 'ink-wash' || templateId === 'papercut') return SAMPLE_INK;
	if (templateId === 'editorial') return SAMPLE_EDITORIAL;
	if (templateId === 'black-tie') return { ...SAMPLE_EDITORIAL, tagline: '', coverSubtitle: "Zimo & Nian'an" };
	if (templateId === 'bloom') return { ...SAMPLE_EDITORIAL, tagline: '' };
	if (templateId === 'vinyl') return SAMPLE_VINYL;
	if (templateId === 'cinema') return SAMPLE_CINEMA;
	return SAMPLE;
}
