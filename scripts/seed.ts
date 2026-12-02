// 用法：npm run db:seed
// 写入一个测试用户 + 已发布的测试请帖（每个模板一份，父母版多一份女方视角），可重复执行（会覆盖同名 slug）。
//   http://localhost:5173/demo-polaroid
//   http://localhost:5173/demo-envelope
//   http://localhost:5173/demo-garden-light
//   http://localhost:5173/demo-couple-classic
//   http://localhost:5173/demo-parents-classic          （男方父母）
//   http://localhost:5173/demo-parents-classic-bride    （女方父母）
//   http://localhost:5173/demo-album-timeline           （相册：时间轴故事，中式红新人版）
//   http://localhost:5173/demo-album-stack              （相册：卡片堆叠，拍立得）
//   http://localhost:5173/demo-album-parallax           （相册：滚动视差，花园微光）
//   http://localhost:5173/demo-album-masonry            （相册：瀑布流 + 灯箱，蜡封信笺）
//   http://localhost:5173/demo-album-filmstrip          （相册：胶片条 + 灯箱，拍立得）
import { existsSync } from 'node:fs';
import { eq } from 'drizzle-orm';
import { createDb } from '../src/lib/server/db/client';
import { invitations, users } from '../src/lib/server/db/schema';
import type { InvitationData } from '../src/lib/templates/types';
import { validateInvitation } from '../src/lib/templates/rules';

if (existsSync('.env')) process.loadEnvFile('.env');

// 不直接 import registry.ts（它引用了 .svelte 文件，tsx 跑不了），新增模板时同步这里
const templates = ['polaroid', 'envelope', 'garden-light', 'couple-classic', 'parents-classic'];

const { db, sqlite } = createDb();

const USER_ID = '00000000-0000-4000-8000-000000000001';

const sample: InvitationData = {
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
const story: InvitationData['gallery'] = [
	{ url: '', date: '2019.05.20', title: '初见', caption: '图书馆靠窗的位置，你借走了我想看的那本书' },
	{ url: '', date: '2020.10', title: '一起散步', caption: '沿着西湖走了一整圈，谁也没说累' },
	{ url: '', date: '2021.02.14', title: '靠近一点', caption: '第一个情人节，手忙脚乱的晚餐' },
	{ url: '', date: '2023.07', title: '走向你', caption: '异地的第 300 天，终于不用再说再见' },
	{ url: '', date: '2025.12.24', title: '小默契', caption: '一个眼神就知道对方想吃什么' },
	{ url: '', date: '2026.10.01', title: '我们', caption: '他单膝跪地，我说了「我愿意」' }
];

/** 每个 slug 用哪个模板、在 sample 基础上改哪些字段 */
const demos: { slug: string; templateId: string; data: InvitationData }[] = [
	...templates.map((templateId) => ({ slug: `demo-${templateId}`, templateId, data: sample })),
	{
		slug: 'demo-parents-classic',
		templateId: 'parents-classic',
		data: {
			...sample,
			audience: 'groom-parents',
			hosts: [
				{ label: '父亲', name: '林建国' },
				{ label: '母亲', name: '周婉清' }
			]
		}
	},
	{
		slug: 'demo-parents-classic-bride',
		templateId: 'parents-classic',
		data: { ...sample, audience: 'bride-parents' }
	},
	// 相册三种新样式：只改 data.album，模板不变
	{ slug: 'demo-album-timeline', templateId: 'couple-classic', data: { ...sample, gallery: story, album: { style: 'timeline' } } },
	{ slug: 'demo-album-stack', templateId: 'polaroid', data: { ...sample, gallery: story, album: { style: 'stack', autoplay: 3000 } } },
	{ slug: 'demo-album-parallax', templateId: 'garden-light', data: { ...sample, gallery: story, album: { style: 'parallax', parallax: 0.3 } } },
	{ slug: 'demo-album-masonry', templateId: 'envelope', data: { ...sample, gallery: story, album: { style: 'masonry', columns: 2 } } },
	{ slug: 'demo-album-filmstrip', templateId: 'polaroid', data: { ...sample, gallery: story, album: { style: 'filmstrip', speed: 30 } } }
];
// 后写的覆盖先写的同名 slug
const bySlug = new Map(demos.map((d) => [d.slug, d]));

// 测试数据也走一遍发布前校验，模板和视角对不上就直接报错
for (const { slug, templateId, data } of bySlug.values()) {
	const errors = validateInvitation(templateId, data);
	if (errors.length) throw new Error(`/${slug} 校验失败：${errors.join('；')}`);
}

db.insert(users).values({ id: USER_ID, nickname: '测试用户' }).onConflictDoNothing().run();

for (const { slug, templateId, data } of bySlug.values()) {
	const existing = db.select({ id: invitations.id }).from(invitations).where(eq(invitations.slug, slug)).get();
	const values = {
		userId: USER_ID,
		slug,
		templateId,
		data,
		status: 'published' as const
	};
	if (existing) {
		db.update(invitations).set(values).where(eq(invitations.id, existing.id)).run();
	} else {
		db.insert(invitations).values({ id: crypto.randomUUID(), ...values }).run();
	}
	console.log(`✓ /${slug}`);
}

sqlite.close();
