// 回执查看链接：每份请帖一个，只能看这一份请帖的回执。
//
// 用法（本地 npm run rsvp:link -- …；线上在服务器 /srv/wedding-invite 里
//   sudo docker compose exec -T app node scripts/rsvp-link.js …）
//   node scripts/rsvp-link.js                 列出所有请帖和已生成的链接
//   node scripts/rsvp-link.js <slug|id> …     打印这份请帖的链接，还没有就生成一个
//   node scripts/rsvp-link.js <slug|id> --rotate   换一个新链接，旧链接立刻失效（链接泄露时用）
//
// 故意写成纯 JS：服务器上没有 tsx。链接里的密钥存在 invitations.admin_key。
import Database from 'better-sqlite3';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const site = (process.env.PUBLIC_SITE_URL || 'https://minvitation.site').replace(/\/+$/, '');
const db = new Database(process.env.DATABASE_URL || 'data/app.db');
db.pragma('busy_timeout = 5000');

const args = process.argv.slice(2);
const rotate = args.includes('--rotate');
const targets = args.filter((a) => !a.startsWith('--'));

const AUDIENCE = { couple: '新人版', 'groom-parents': '男方父母版', 'bride-parents': '女方父母版' };

function label(row) {
	const d = JSON.parse(row.data);
	const who = [d.groom, d.bride].filter(Boolean).join(' & ') || '（未填姓名）';
	return `${who} · ${AUDIENCE[d.audience ?? 'couple'] ?? d.audience}`;
}
const linkOf = (key) => `${site}/admin/${key}`;
const newKey = () => randomBytes(24).toString('base64url'); // 32 位

const count = db.prepare('select count(*) n, coalesce(sum(guests), 0) g from rsvps where invitation_id = ?');

if (!targets.length) {
	const rows = db.prepare("select id, slug, status, data, admin_key from invitations where slug not like 'demo-%' order by created_at").all();
	if (!rows.length) console.log('没有请帖（demo-* 不列出）');
	for (const r of rows) {
		const c = count.get(r.id);
		console.log(`${r.slug ?? '(无 slug)'}  ${label(r)}  [${r.status}]  回执 ${c.n} 份 / ${c.g} 人`);
		console.log(`  ${r.admin_key ? linkOf(r.admin_key) : '还没生成链接：node scripts/rsvp-link.js ' + (r.slug ?? r.id)}`);
	}
	process.exit(0);
}

const find = db.prepare('select id, slug, data, admin_key from invitations where slug = ? or id = ?');
const save = db.prepare('update invitations set admin_key = ? where id = ?');
let failed = false;
for (const t of targets) {
	const r = find.get(t.toLowerCase(), t);
	if (!r) {
		console.error(`✗ 找不到请帖：${t}`);
		failed = true;
		continue;
	}
	let key = r.admin_key;
	let note = '';
	if (!key || rotate) {
		key = newKey();
		save.run(key, r.id);
		note = r.admin_key ? '（已换新，旧链接失效）' : '（新生成）';
	}
	console.log(`${r.slug}  ${label(r)}${note}\n  ${linkOf(key)}`);
}
db.close();
process.exit(failed ? 1 : 0);
