// 用法：npm run db:seed
// 写入一个测试用户 + 已发布的测试请帖（每个模板一份，父母版多一份女方视角），可重复执行（会覆盖同名 slug）。
//   http://localhost:5173/demo-polaroid
//   http://localhost:5173/demo-envelope
//   http://localhost:5173/demo-garden-light
//   http://localhost:5173/demo-couple-classic
//   http://localhost:5173/demo-parents-classic          （男方父母）
//   http://localhost:5173/demo-parents-classic-bride    （女方父母）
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
	}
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
