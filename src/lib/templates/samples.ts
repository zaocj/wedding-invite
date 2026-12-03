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

/** 某个模板的示例数据：父母版用男方父母视角并带署名，其它模板用 SAMPLE */
export function sampleFor(templateId: string): InvitationData {
	if (templateId === 'parents-classic') return { ...SAMPLE, audience: 'groom-parents', hosts: SAMPLE_HOSTS };
	return SAMPLE;
}
