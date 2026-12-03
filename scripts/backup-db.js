// 用法：node scripts/backup-db.js        （线上由服务器 cron 每天在容器里跑，见 docs/DEPLOY.md「数据库」）
// 在线备份 SQLite（网站不用停），gzip 压缩后上传到私有 COS 备份桶的 backups/db/，本地再留最近 7 份。
// 备份桶和密钥与图片桶分开：BACKUP_COS_*，子账号只有 backups/db/* 的 PutObject 权限（只能写，不能读和删）。
// 桶上配了生命周期规则：backups/db/ 30 天后自动删除。
// 故意写成纯 JS：服务器上只装生产依赖（没有 tsx）。
import Database from 'better-sqlite3';
import COS from 'cos-nodejs-sdk-v5';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { gzipSync } from 'node:zlib';

if (existsSync('.env')) process.loadEnvFile('.env');

const KEEP_LOCAL = 7;
const url = process.env.DATABASE_URL || 'data/app.db';
const dir = join(dirname(url), 'backups');
const { BACKUP_COS_SECRET_ID: id, BACKUP_COS_SECRET_KEY: key, BACKUP_COS_BUCKET: bucket, BACKUP_COS_REGION: region } =
	process.env;

const log = (...a) => console.log(new Date().toISOString(), ...a);

async function main() {
	if (!existsSync(url)) throw new Error(`数据库不存在：${url}`);
	// 北京时间做文件名，和服务器 cron 时间对得上
	const stamp = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
	mkdirSync(dir, { recursive: true });
	const raw = join(dir, `daily-${stamp}.db`);

	const db = new Database(url, { readonly: true, fileMustExist: true });
	try {
		await db.backup(raw);
	} finally {
		db.close();
	}
	const check = new Database(raw);
	// 备份文件继承了 WAL 模式，改回普通模式，关闭后不留 -wal / -shm
	check.pragma('journal_mode = DELETE');
	const ok = check.pragma('integrity_check', { simple: true });
	const n = check.prepare('select (select count(*) from invitations) i, (select count(*) from rsvps) r').get();
	check.close();
	if (ok !== 'ok') throw new Error(`备份文件校验失败：${ok}`);

	const gz = gzipSync(readFileSync(raw), { level: 9 });
	rmSync(raw);
	const file = `${raw}.gz`;
	writeFileSync(file, gz);
	log(`✓ 本地备份 ${file}（${(gz.length / 1024).toFixed(1)} KB，请帖 ${n.i} 份，回执 ${n.r} 条）`);

	// 本地只留最近几份
	readdirSync(dir)
		.filter((f) => /^daily-.*\.db\.gz$/.test(f))
		.sort()
		.slice(0, -KEEP_LOCAL)
		.forEach((f) => rmSync(join(dir, f)));

	if (!id || !key || !bucket || !region) throw new Error('缺少 BACKUP_COS_SECRET_ID / BACKUP_COS_SECRET_KEY / BACKUP_COS_BUCKET / BACKUP_COS_REGION，只做了本地备份');
	const cos = new COS({ SecretId: id, SecretKey: key });
	const objectKey = `backups/db/app-${stamp}.db.gz`;
	const res = await cos.putObject({
		Bucket: bucket,
		Region: region,
		Key: objectKey,
		Body: gz,
		ContentType: 'application/gzip',
		ContentLength: gz.length
	});
	if (res.statusCode !== 200) throw new Error(`上传失败：HTTP ${res.statusCode}`);
	log(`✓ 已上传 cos://${bucket}/${objectKey}`);
}

main().catch((e) => {
	log('✗ 备份失败：', e?.message || e);
	process.exit(1);
});
