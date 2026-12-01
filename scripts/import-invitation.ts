// 用法：npm run db:import -- data/invitations/<请帖id>.json [--dry-run] [--no-probe]
//
// 把一份真实请帖（JSON 文件）写进数据库：按 id 新建或覆盖，可重复执行。
//   - 写库前先跑发布前校验 validateInvitation()，并检查 slug 没被别的请帖占用
//   - 逐个访问 COS 上的图片和音乐，对象键写错（404）会直接报错；照片顺便读出宽高存进 gallery
//   - 正式写入前把 data/app.db 备份到 data/backups/
//   - --dry-run：只检查和打印，不写库；--no-probe：不访问 COS（离线时用）
//
// JSON 格式：{ id, slug, templateId, status?: 'published' | 'draft', owner: { id, nickname }, data: InvitationData }
// 媒体字段一律写 COS 对象键（如 inv/<请帖id>/photos/a.webp），不写完整网址，见 AGENTS.md「图片 / 音乐存储」。
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { eq } from 'drizzle-orm';
import { createDb } from '../src/lib/server/db/client';
import { invitations, users } from '../src/lib/server/db/schema';
import { slugError } from '../src/lib/server/slug';
import { validateInvitation } from '../src/lib/templates/rules';
import type { InvitationData } from '../src/lib/templates/types';

interface ImportFile {
	id: string;
	slug: string;
	templateId: string;
	status?: 'published' | 'draft';
	owner: { id: string; nickname: string };
	data: InvitationData;
}

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const dryRun = args.includes('--dry-run');
const probe = !args.includes('--no-probe');
if (!file) fail('用法：npm run db:import -- data/invitations/<请帖id>.json [--dry-run] [--no-probe]');

// 读 .env（PUBLIC_MEDIA_BASE_URL、DATABASE_URL）
if (existsSync('.env')) process.loadEnvFile('.env');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const inv = JSON.parse(readFileSync(file, 'utf8')) as ImportFile;
const status = inv.status ?? 'published';

// ---- 1. 校验 ----
const errors: string[] = [];
if (!UUID_RE.test(inv.id ?? '')) errors.push('id 必须是小写 UUID');
if (!UUID_RE.test(inv.owner?.id ?? '')) errors.push('owner.id 必须是小写 UUID');
const se = slugError(inv.slug ?? '');
if (se) errors.push(`slug：${se}`);
errors.push(...validateInvitation(inv.templateId, inv.data));
const keys = mediaKeys(inv.data);
for (const k of keys) if (/^https?:\/\//i.test(k)) errors.push(`媒体字段要写对象键，不要写完整网址：${k}`);
if (errors.length) fail(`校验失败：\n  - ${errors.join('\n  - ')}`);

// ---- 2. 访问 COS：确认文件存在，读照片宽高 ----
if (probe) {
	const base = (process.env.PUBLIC_MEDIA_BASE_URL ?? '').replace(/\/+$/, '');
	if (!base) fail('没有配置 PUBLIC_MEDIA_BASE_URL（见 docs/ENV.md），无法检查 COS 文件；离线时可加 --no-probe');
	const url = (k: string) => `${base}/${k.split('/').map(encodeURIComponent).join('/')}`;
	const missing: string[] = [];
	await Promise.all(
		keys.map(async (k) => {
			const res = await fetch(url(k), { method: 'HEAD' });
			if (!res.ok) missing.push(`${res.status} ${k}`);
		})
	);
	if (missing.length) fail(`COS 上找不到这些文件：\n  - ${missing.join('\n  - ')}`);
	for (const p of inv.data.gallery) {
		if (!p.url || (p.width && p.height)) continue;
		const res = await fetch(`${url(p.url)}?imageInfo`);
		if (!res.ok) continue;
		const info = (await res.json()) as { width?: string; height?: string };
		if (info.width && info.height) {
			p.width = Number(info.width);
			p.height = Number(info.height);
		}
	}
	console.log(`✓ COS 上 ${keys.length} 个文件都在`);
}

const { db, sqlite } = createDb();
const taken = db.select({ id: invitations.id }).from(invitations).where(eq(invitations.slug, inv.slug)).get();
if (taken && taken.id !== inv.id) fail(`slug「${inv.slug}」已经被请帖 ${taken.id} 占用`);
const existing = db.select({ id: invitations.id }).from(invitations).where(eq(invitations.id, inv.id)).get();

console.log(`${existing ? '覆盖' : '新建'}请帖 ${inv.id}`);
console.log(`  /${inv.slug} · ${inv.templateId} · ${status} · ${inv.data.groom} & ${inv.data.bride} · ${inv.data.date}`);
console.log(`  相册 ${inv.data.gallery.length} 张，音乐 ${inv.data.music || '无'}`);

if (dryRun) {
	console.log('（--dry-run，没有写入数据库）');
	sqlite.close();
	process.exit(0);
}

// ---- 3. 备份后写入 ----
mkdirSync('data/backups', { recursive: true });
const backup = `data/backups/app-${new Date().toISOString().replace(/[:.]/g, '-')}.db`;
await sqlite.backup(backup);
console.log(`✓ 已备份数据库到 ${backup}`);

db.transaction((tx) => {
	tx.insert(users).values({ id: inv.owner.id, nickname: inv.owner.nickname }).onConflictDoNothing().run();
	const values = { userId: inv.owner.id, slug: inv.slug, templateId: inv.templateId, data: inv.data, status };
	if (existing) tx.update(invitations).set(values).where(eq(invitations.id, inv.id)).run();
	else tx.insert(invitations).values({ id: inv.id, ...values }).run();
});
console.log(`✓ 已写入，打开 http://localhost:5173/${inv.slug}`);
sqlite.close();

/** 请帖数据里所有 COS 对象键（空值跳过） */
function mediaKeys(d: InvitationData): string[] {
	const list = [d.music, d.coverPhoto, d.endPhoto, d.groomAvatar, d.brideAvatar, d.shareImage, ...d.gallery.map((p) => p.url)];
	return [...new Set(list.filter((v): v is string => !!v && !v.startsWith('/')))];
}

function fail(msg: string): never {
	console.error(`✗ ${msg}`);
	process.exit(1);
}
