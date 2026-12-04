// 站长建账号（网站的自助注册已关闭，有人扫码加微信后，用这个脚本给他开通）。
//
// 用法（本地 node scripts/create-user.js …；线上在服务器 /srv/wedding-invite 里
//   sudo docker compose exec -T app node scripts/create-user.js …）
//   node scripts/create-user.js <账号> [<密码>] [--name 姓名]   新建账号；不给密码就随机生成一个并打印出来
//   node scripts/create-user.js <账号> [<密码>] --reset         账号已存在时重设密码（会让这个账号所有已登录的设备下线）
//
// 规则和网站一致（src/lib/server/auth.ts）：账号小写字母 / 数字 / 下划线 3–20 位，存小写；密码 6–64 位；
// 密码哈希格式 scrypt$N$r$p$盐$哈希（base64url），uid 取现有最大值 + 1（从 100001 开始）。纯 JS：服务器上没有 tsx。
import Database from 'better-sqlite3';
import { randomBytes, randomInt, randomUUID, scryptSync } from 'node:crypto';
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const args = process.argv.slice(2);
const reset = args.includes('--reset');
const nameAt = args.indexOf('--name');
const nickname = nameAt >= 0 ? (args[nameAt + 1] ?? '').trim() : '';
const plain = args.filter((a, i) => !a.startsWith('--') && !(nameAt >= 0 && i === nameAt + 1));
const username = (plain[0] ?? '').trim().toLowerCase();
let password = plain[1] ?? '';

const die = (msg) => {
	console.error(msg);
	process.exit(1);
};
if (!username) die('用法：node scripts/create-user.js <账号> [<密码>] [--name 姓名] [--reset]');
if (!/^[a-z0-9_]{3,20}$/.test(username)) die('账号只能用字母、数字和下划线，3–20 位');
if (nameAt >= 0 && (!nickname || [...nickname].length > 20)) die('--name 后面要跟姓名，1–20 个字');

const generated = !password;
if (generated) {
	// 去掉容易看错的 0 O o 1 l I
	const abc = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
	password = Array.from({ length: 10 }, () => abc[randomInt(abc.length)]).join('');
}
if (password.length < 6 || password.length > 64) die('密码要 6–64 位');

const SCRYPT = { N: 16384, r: 8, p: 1 };
function hashPassword(pw) {
	const salt = randomBytes(16);
	const key = scryptSync(pw.normalize('NFKC'), salt, 32, { ...SCRYPT, maxmem: 64 * 1024 * 1024 });
	return ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64url'), key.toString('base64url')].join('$');
}

const db = new Database(process.env.DATABASE_URL || 'data/app.db');
db.pragma('busy_timeout = 5000');
db.pragma('foreign_keys = ON');

const existing = db.prepare('select id, uid from users where username = ?').get(username);
if (existing && !reset) die(`账号「${username}」已经存在；要重设密码加 --reset`);
if (!existing && reset) die(`没有账号「${username}」，去掉 --reset 就是新建`);

if (existing) {
	db.transaction(() => {
		db.prepare('update users set password_hash = ?, updated_at = unixepoch() where id = ?').run(hashPassword(password), existing.id);
		if (nickname) db.prepare('update users set nickname = ? where id = ?').run(nickname, existing.id);
		db.prepare('delete from sessions where user_id = ?').run(existing.id);
	})();
	console.log(`已重设密码：${username}（uid ${existing.uid}），这个账号已登录的设备都已下线`);
} else {
	const uid = Math.max(db.prepare('select max(uid) as m from users').get().m ?? 0, 100000) + 1;
	db.prepare('insert into users (id, uid, username, password_hash, nickname) values (?, ?, ?, ?, ?)').run(
		randomUUID(),
		uid,
		username,
		hashPassword(password),
		nickname || username
	);
	console.log(`已建账号：${username}（uid ${uid}，姓名 ${nickname || username}）`);
}
console.log(`账号：${username}\n密码：${password}${generated ? '（随机生成，发给对方后提醒他保管好）' : ''}`);
console.log('登录地址：/login');
