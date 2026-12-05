import type { Component } from 'svelte';
import type { Audience, InvitationData, TemplateProps } from './types';
import { TEMPLATE_RULES } from './rules';
import Polaroid from './Polaroid.svelte';
import Envelope from './Envelope.svelte';
import GardenLight from './GardenLight.svelte';
import CoupleClassic from './CoupleClassic.svelte';
import ParentsClassic from './ParentsClassic.svelte';
import Watercolor from './Watercolor.svelte';
import SweetEnvelope from './SweetEnvelope.svelte';
import ForestNatural from './ForestNatural.svelte';
import InkWash from './InkWash.svelte';
import Editorial from './Editorial.svelte';
import Bloom from './Bloom.svelte';
import Vinyl from './Vinyl.svelte';
import Cinema from './Cinema.svelte';
import Boarding from './Boarding.svelte';
import Sunflower from './Sunflower.svelte';
import Popup from './Popup.svelte';
import Papercut from './Papercut.svelte';
import BlackTie from './BlackTie.svelte';

/** 编辑器根据这个清单决定显示哪些表单项 */
export type FieldKey = keyof InvitationData;

export interface TemplateDef {
	id: string;
	name: string;
	description: string;
	component: Component<TemplateProps>;
	/** 这个模板会用到的字段（编辑器只显示这些） */
	fields: FieldKey[];
	/** 必填字段（发布前校验，来自 rules.ts） */
	required: readonly FieldKey[];
	/** 支持的发帖视角（来自 rules.ts）；第一个是新建时的默认值 */
	audiences: readonly Audience[];
	/** 照片墙最多显示几张 */
	galleryMax: number;
	/** 浏览器地址栏颜色（<meta name="theme-color">），取模板主色 */
	themeColor: string;
	/** 模板广场（首页）用：排序（小的在前）、卡片底色、卖点标签。封面图是 static/plaza/<id>.webp（scripts/plaza-covers.mjs 生成） */
	plaza: { order: number; tint: string; highlights: string[] };
	/** 编辑器里个别字段换个叫法（同一个字段在不同模板里含义不同，如 seal 在信封里是蜡封、在水墨里是朱印） */
	labels?: Partial<Record<FieldKey, { label: string; placeholder?: string }>>;
}

const COMMON: FieldKey[] = ['groom', 'bride', 'date', 'venue', 'address', 'music', 'letter', 'schedule', 'gallery'];
/** 中式红两个模板共用的字段（letter = 邀请正文） */
const CLASSIC: FieldKey[] = [
	'groom', 'bride', 'date', 'receptionTime', 'lunar', 'city', 'venue', 'address', 'music', 'coverPhoto',
	'gallery', 'announcement', 'letter', 'thanksTitle', 'thanksText'
];

/** 规则统一在 rules.ts 里维护，这里按 id 取出来 */
const rule = (id: string) => ({ required: TEMPLATE_RULES[id].required, audiences: TEMPLATE_RULES[id].audiences });

export const templates: TemplateDef[] = [
	{
		id: 'polaroid',
		name: '拍立得手帐',
		description: '方格手帐纸、胶带和拍立得照片，开屏翻开手帐',
		component: Polaroid,
		fields: [...COMMON, 'phoneGroom', 'phoneBride', 'coverPhoto', 'endPhoto'],
		...rule('polaroid'),
		galleryMax: 6,
		themeColor: '#f7f0e4',
		plaza: { order: 5, tint: '#efe6d6', highlights: ['手帐开屏', '背景音乐', '相册 6 张', '回执'] }
	},
	{
		id: 'envelope',
		name: '蜡封信笺',
		description: '信封蜡封开屏，信笺纸质感，偏复古优雅',
		component: Envelope,
		fields: [...COMMON, 'phoneGroom', 'phoneBride', 'seal', 'coverPhoto', 'endPhoto'],
		...rule('envelope'),
		galleryMax: 4,
		themeColor: '#fffbf4',
		plaza: { order: 4, tint: '#f1e3d8', highlights: ['蜡封开屏', '背景音乐', '相册 4 张', '回执'] }
	},
	{
		id: 'garden-light',
		name: '花园微光',
		description: '推开花园之门，鼠尾草绿与金色细线，清新森系',
		component: GardenLight,
		fields: [...COMMON, 'city', 'coverPhoto'],
		...rule('garden-light'),
		galleryMax: 6,
		themeColor: '#fcf7ee',
		plaza: { order: 3, tint: '#e3e8dc', highlights: ['花园开门', '背景音乐', '相册 6 张', '回执'] }
	},
	{
		id: 'couple-classic',
		name: '中式红 · 新人版',
		description: '火漆信封开屏、婚纱相册轮播、婚礼日历与倒计时，新人亲自向亲友发出的邀请',
		component: CoupleClassic,
		fields: [...CLASSIC, 'groomAvatar', 'brideAvatar', 'tagline'],
		...rule('couple-classic'),
		galleryMax: 12,
		themeColor: '#931434',
		plaza: { order: 1, tint: '#f3e4e2', highlights: ['火漆开屏', '背景音乐', '相册 12 张', '地图导航', '回执'] }
	},
	{
		id: 'parents-classic',
		name: '中式红 · 父母版',
		description: '红纸折页信封，以男方或女方父母名义敬邀亲友，支持长辈署名',
		component: ParentsClassic,
		fields: [...CLASSIC, 'audience', 'hosts', 'coverSubtitle'],
		...rule('parents-classic'),
		galleryMax: 12,
		themeColor: '#a51020',
		plaza: { order: 2, tint: '#efd9d6', highlights: ['折页开屏', '长辈署名', '相册 12 张', '回执'] }
	},
	{
		id: 'watercolor',
		name: '水彩花园',
		description: '轻触晕开一场花事，粉紫水彩花束与蝴蝶，温柔浪漫',
		component: Watercolor,
		fields: [...COMMON, 'city', 'receptionTime', 'coverPhoto'],
		...rule('watercolor'),
		galleryMax: 6,
		themeColor: '#fcf9f5',
		plaza: { order: 6, tint: '#efe4f0', highlights: ['水彩开花', '背景音乐', '相册 6 张', '回执'] }
	},
	{
		id: 'sweet-envelope',
		name: '信封甜心',
		description: '粉色爱心信封开屏，拍立得照片墙，甜甜的新人自邀',
		component: SweetEnvelope,
		fields: [...COMMON, 'city', 'receptionTime', 'coverPhoto', 'tagline'],
		...rule('sweet-envelope'),
		galleryMax: 6,
		themeColor: '#fff4f1',
		plaza: { order: 7, tint: '#f8dfe2', highlights: ['拆信开屏', '背景音乐', '相册 6 张', '回执'] }
	},
	{
		id: 'forest-natural',
		name: '森系自然',
		description: '枝叶花环生长开屏，牛皮纸与手写字，林间草坪婚礼',
		component: ForestNatural,
		fields: [...COMMON, 'city', 'receptionTime', 'coverPhoto'],
		...rule('forest-natural'),
		galleryMax: 6,
		themeColor: '#f6f0e2',
		plaza: { order: 8, tint: '#e6dcc4', highlights: ['花环开屏', '背景音乐', '相册 6 张', '回执'] }
	},
	{
		id: 'ink-wash',
		name: '水墨东方',
		description: '宣纸远山、竖排毛笔字与一方朱印，轻触展开一幅立轴',
		component: InkWash,
		fields: [...COMMON, 'city', 'receptionTime', 'lunar', 'coverPhoto', 'seal'],
		...rule('ink-wash'),
		galleryMax: 8,
		themeColor: '#f3eee4',
		plaza: { order: 9, tint: '#e7e1d5', highlights: ['展卷开屏', '竖排请柬', '相册 8 张', '回执'] },
		labels: { seal: { label: '朱印上的字', placeholder: '一到四个字，不填用「囍」' } }
	},
	{
		id: 'editorial',
		name: '杂志大片',
		description: '把婚礼做成一期杂志：封面翻页开屏、目录、卷首语和拼版大片',
		component: Editorial,
		fields: [...COMMON, 'city', 'receptionTime', 'coverPhoto', 'tagline'],
		...rule('editorial'),
		galleryMax: 9,
		themeColor: '#f4f1ea',
		plaza: { order: 10, tint: '#e9e5dc', highlights: ['封面翻页', '杂志排版', '相册 9 张', '回执'] },
		labels: { tagline: { label: '封面大标题', placeholder: '如 我们结婚了' } }
	},
	{
		id: 'bloom',
		name: '繁花',
		description: '暗夜里的一束玫瑰：金线拱门、四角玫瑰长出、花瓣飘落，轻触拆开花束',
		component: Bloom,
		fields: [...COMMON, 'city', 'receptionTime', 'lunar', 'coverPhoto'],
		...rule('bloom'),
		galleryMax: 8,
		themeColor: '#16120e',
		plaza: { order: 11, tint: '#2a221b', highlights: ['玫瑰开屏', '花瓣飘落', '相册 8 张', '回执'] }
	},
	{
		id: 'vinyl',
		name: '黑胶唱片',
		description: '唱片从封套里滑出、转起来，轻触放下唱针，音乐随之响起',
		component: Vinyl,
		fields: [...COMMON, 'city', 'receptionTime', 'coverPhoto', 'tagline'],
		...rule('vinyl'),
		galleryMax: 8,
		themeColor: '#ece4d6',
		plaza: { order: 12, tint: '#e4d9c6', highlights: ['唱针开屏', '曲目单流程', '相册 8 张', '点歌回执'] },
		labels: { tagline: { label: '唱片名', placeholder: '如 我们的婚礼' } }
	},
	{
		id: 'cinema',
		name: '港风电影',
		description: '胶片倒数 3-2-1、片头字幕、黑边拉开，把婚礼拍成一部港片',
		component: Cinema,
		fields: [...COMMON, 'city', 'receptionTime', 'coverPhoto', 'tagline'],
		...rule('cinema'),
		galleryMax: 9,
		themeColor: '#0e0c0a',
		plaza: { order: 13, tint: '#1f1a15', highlights: ['片头开屏', '字幕台词', '剧照胶片', '电影票回执'] },
		labels: { tagline: { label: '片名', placeholder: '如 我们结婚了' } }
	},
	{
		id: 'boarding',
		name: '海岛登机牌',
		description: '卡通大飞机载着你们的名字飞来，航空信封落下翻开成登机牌，盖章、撕下存根就登机',
		component: Boarding,
		fields: [...COMMON, 'city', 'receptionTime', 'lunar', 'coverPhoto'],
		...rule('boarding'),
		galleryMax: 8,
		themeColor: '#8fd8f2',
		plaza: { order: 14, tint: '#d4f0f8', highlights: ['卡通飞机开屏', '翻牌倒计时', '邮票相册', '值机回执'] }
	},
	{
		id: 'sunflower',
		name: '向日葵田',
		description: '蓝天下一朵大向日葵一瓣瓣绽放，身后整片花田冒出来，轻触推进花心',
		component: Sunflower,
		fields: [...COMMON, 'city', 'receptionTime', 'lunar', 'coverPhoto'],
		...rule('sunflower'),
		galleryMax: 8,
		themeColor: '#ffe7a0',
		plaza: { order: 15, tint: '#fff0c2', highlights: ['花朵绽放开屏', '向日葵花田', '相册 8 张', '回执'] }
	},
	{
		id: 'popup',
		name: '立体书',
		description: '一本纸艺故事书：书皮倒下，城堡、树、名字横幅和你们俩一层层立起来',
		component: Popup,
		fields: [...COMMON, 'city', 'receptionTime', 'lunar', 'coverPhoto'],
		...rule('popup'),
		galleryMax: 8,
		themeColor: '#ffeef0',
		plaza: { order: 16, tint: '#ffe7e3', highlights: ['立体书开屏', '章节式排版', '相册 8 张', '回执'] }
	},
	{
		id: 'papercut',
		name: '红囍剪纸',
		description: '金剪刀剪开一张对折红纸，展开成双喜窗花，红灯笼亮起；新人和父母都能发',
		component: Papercut,
		fields: [...COMMON, 'city', 'receptionTime', 'lunar', 'coverPhoto', 'coverSubtitle', 'hosts'],
		...rule('papercut'),
		galleryMax: 8,
		themeColor: '#a8101a',
		plaza: { order: 17, tint: '#f6dcd6', highlights: ['剪纸开屏', '竖排婚书', '窗花相框', '父母可用'] },
		labels: { coverSubtitle: { label: '喜事称呼', placeholder: '不填自动生成，如 新婚之喜 / 爱子囍儿媳新婚之喜' } }
	},
	{
		id: 'black-tie',
		name: '黑白礼服',
		description: '高奢极简西式：细线画出新人字母徽章，轻触后幕布上下拉开，黑白大片与大量留白',
		component: BlackTie,
		fields: [...COMMON, 'city', 'receptionTime', 'coverPhoto', 'coverSubtitle'],
		...rule('black-tie'),
		galleryMax: 9,
		themeColor: '#faf9f6',
		plaza: { order: 18, tint: '#efeeea', highlights: ['字母徽章开屏', '黑白极简', '相册 9 张', '回执'] },
		labels: { coverSubtitle: { label: '英文名（做字母徽章）', placeholder: "如 Zimo & Nian'an，不填用中文名" } }
	}
];

const byId = new Map(templates.map((t) => [t.id, t]));

export function getTemplate(id: string): TemplateDef | undefined {
	return byId.get(id);
}

/** 某个视角能用哪些模板（编辑器「选模板」页按发帖人筛选用） */
export function templatesFor(audience: Audience): TemplateDef[] {
	return templates.filter((t) => t.audiences.includes(audience));
}
