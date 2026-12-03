// 把请帖转到某个账号名下（登录功能上线前做的请帖，比如用脚本导入的，归属的是种子用户）。
//
// 用法（本地 node scripts/assign-owner.js …；线上在服务器 /srv/wedding-invite 里
//   sudo docker compose exec -T app node scripts/assign-owner.js …）
//   node scripts/assign-owner.js <账号>                         列出这个账号名下的请帖
//   node scripts/assign-owner.js <账号> <slug|id> [<slug|id> …] 把这些请帖转给这个账号
//   加 --editable：请帖还没有编辑页地址（edit_key）的，顺便生成一个，「我的请帖」里就会出现「继续编辑」。
//     注意：已发布的请帖在编辑器里改动会自动保存，宾客打开就是新内容。
//
// 请帖用到的照片也会登记进新主人的「我的照片」（只加记录，文件不动；原主人那边的记录保留）。
//
// 账号要先在网站上注册。纯 JS：服务器上没有 tsx。
import Database from 'better-sqlite3';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const db = new Database(process.env.DATABASE_URL || 'data/app.db');
db.pragma('busy_timeout = 5000');

const args = process.argv.slice(2);
const editable = args.includes('--editable');
const [username, ...targets] = args.filter((a) => !a.startsWith('--'));
if (!username) {
	console.error('用法：node scripts/assign-owner.js <账号> [<slug|id> …] [--editable]');
	process.exit(1);
}

const user = db.prepare('select id, username from users where username = ?').get(username.toLowerCase());
if (!user) {
	console.error(`没有账号「${username}」，先在网站上注册`);
	process.exit(1);
}

const label = (r) => {
	const d = JSON.parse(r.data);
	return `${r.slug ?? '(无 slug)'}  ${[d.groom, d.bride].filter(Boolean).join(' & ') || '（未填姓名）'}  [${r.status}]${r.edit_key ? '  可编辑' : ''}`;
};

if (!targets.length) {
	const rows = db.prepare('select slug, data, status, edit_key from invitations where user_id = ? order by updated_at desc').all(user.id);
	if (!rows.length) console.log(`${user.username} 名下没有请帖`);
	for (const r of rows) console.log(label(r));
	process.exit(0);
}

const find = db.prepare('select id, user_id, slug, data, status, edit_key from invitations where slug = ? or id = ?');
const move = db.prepare('update invitations set user_id = ?, updated_at = unixepoch() where id = ?');
const setKey = db.prepare('update invitations set edit_key = ? where id = ?');
// 照片登记：原主人库里有这张就连宽高、指纹一起抄过去，没有就只登记键
const addPhoto = db.prepare(`insert or ignore into user_photos (user_id, key, hash, width, height, size)
	select @to, @key, p.hash, coalesce(p.width, @w), coalesce(p.height, @h), p.size
	from (select 1) left join user_photos p on p.user_id = @from and p.key = @key`);
const photoRefs = (d) =>
	[
		...(d.gallery ?? []).map((p) => ({ key: p?.url, w: p?.width ?? null, h: p?.height ?? null })),
		...['coverPhoto', 'endPhoto', 'groomAvatar', 'brideAvatar', 'shareImage'].map((k) => ({ key: d[k], w: null, h: null }))
	].filter((r) => typeof r.key === 'string' && r.key && !/^(https?:|\/|data:)/.test(r.key));
let failed = false;
for (const t of targets) {
	const r = find.get(t, t);
	if (!r) {
		console.error(`找不到请帖：${t}`);
		failed = true;
		continue;
	}
	move.run(user.id, r.id);
	for (const p of photoRefs(JSON.parse(r.data))) addPhoto.run({ to: user.id, from: r.user_id, key: p.key, w: p.w, h: p.h });
	if (editable && !r.edit_key) {
		r.edit_key = randomBytes(24).toString('base64url');
		setKey.run(r.edit_key, r.id);
	}
	console.log(`已转给 ${user.username}：${label(r)}`);
}
process.exit(failed ? 1 : 0);
