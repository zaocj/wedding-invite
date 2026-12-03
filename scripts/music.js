// 公共曲库管理（数据库 music_library 表；文件在 COS 的 music/library/ 下）。纯 JS：服务器上没有 tsx。
//
// 用法（本地 node scripts/music.js …；线上在服务器 /srv/wedding-invite 里
//   sudo docker compose exec -T app node scripts/music.js …）
//   node scripts/music.js                      列出曲库（id、排序、上下架、歌名、对象键）
//   node scripts/music.js sync                 扫描 COS 的 music/library/，没登记的歌按文件名登记进来，排在最后
//   node scripts/music.js title <id> <歌名>     改歌名
//   node scripts/music.js artist <id> [署名]    改歌手 / 署名（不写 = 清空）
//   node scripts/music.js sort <id> <数字>      改排序，越小越靠前
//   node scripts/music.js off <id>             下架：编辑器里不再显示，已经用了它的请帖照常播放
//   node scripts/music.js on <id>              重新上架
// 改完立即生效，不用重新发布。
import Database from 'better-sqlite3';
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const db = new Database(process.env.DATABASE_URL || 'data/app.db');
db.pragma('busy_timeout = 5000');

const [cmd = 'list', id, ...rest] = process.argv.slice(2);
const PREFIX = 'music/library/';

function list() {
	const rows = db.prepare('select id, sort, enabled, title, artist, key from music_library order by sort, id').all();
	if (!rows.length) console.log('曲库是空的');
	for (const r of rows) console.log(`${String(r.id).padStart(3)}  ${String(r.sort).padStart(4)}  ${r.enabled ? '上架' : '下架'}  ${r.title}${r.artist ? ` — ${r.artist}` : ''}\n               ${r.key}`);
}

function one() {
	const r = db.prepare('select * from music_library where id = ?').get(Number(id));
	if (!r) {
		console.error(`没有 id = ${id} 的歌，先 node scripts/music.js 看一下列表`);
		process.exit(1);
	}
	return r;
}

async function cosKeys() {
	const { default: COS } = await import('cos-nodejs-sdk-v5');
	const { COS_SECRET_ID, COS_SECRET_KEY, COS_BUCKET, COS_REGION } = process.env;
	if (!COS_SECRET_ID || !COS_SECRET_KEY || !COS_BUCKET || !COS_REGION) throw new Error('缺少 COS_SECRET_ID / COS_SECRET_KEY / COS_BUCKET / COS_REGION');
	const cos = new COS({ SecretId: COS_SECRET_ID, SecretKey: COS_SECRET_KEY });
	const keys = [];
	let Marker = '';
	for (;;) {
		const d = await new Promise((resolve, reject) =>
			cos.getBucket({ Bucket: COS_BUCKET, Region: COS_REGION, Prefix: PREFIX, Marker, MaxKeys: 1000 }, (e, v) => (e ? reject(e) : resolve(v)))
		);
		for (const c of d.Contents) if (/\.(mp3|m4a|aac)$/i.test(c.Key)) keys.push(c.Key);
		if (d.IsTruncated !== 'true') break;
		Marker = d.NextMarker || d.Contents.at(-1).Key;
	}
	return keys;
}

switch (cmd) {
	case 'list':
		list();
		break;
	case 'sync': {
		const keys = await cosKeys();
		const have = new Set(db.prepare('select key from music_library').all().map((r) => r.key));
		let sort = db.prepare('select coalesce(max(sort), 0) m from music_library').get().m;
		const add = db.prepare('insert into music_library (key, title, sort) values (?, ?, ?)');
		let n = 0;
		for (const k of keys) {
			if (have.has(k)) continue;
			const title = k.slice(PREFIX.length).replace(/\.[^.]+$/, '').trim();
			add.run(k, title, (sort += 10));
			console.log(`+ ${title}  (${k})`);
			n++;
		}
		const gone = [...have].filter((k) => !keys.includes(k));
		console.log(`COS 上 ${keys.length} 首，新登记 ${n} 首`);
		if (gone.length) console.log(`这些已登记的歌在 COS 上找不到了（没有自动删，确认后用 off 下架）：\n  ${gone.join('\n  ')}`);
		break;
	}
	case 'title': {
		const r = one();
		const t = rest.join(' ').trim();
		if (!t) throw new Error('用法：node scripts/music.js title <id> <歌名>');
		db.prepare('update music_library set title = ? where id = ?').run(t, r.id);
		console.log(`已改：${r.title} → ${t}`);
		break;
	}
	case 'artist': {
		const r = one();
		const a = rest.join(' ').trim() || null;
		db.prepare('update music_library set artist = ? where id = ?').run(a, r.id);
		console.log(`已改：${r.title} 的署名 → ${a ?? '（空）'}`);
		break;
	}
	case 'sort': {
		const r = one();
		const n = Number(rest[0]);
		if (!Number.isInteger(n)) throw new Error('用法：node scripts/music.js sort <id> <整数>');
		db.prepare('update music_library set sort = ? where id = ?').run(n, r.id);
		console.log(`已改：${r.title} 排序 → ${n}`);
		break;
	}
	case 'on':
	case 'off': {
		const r = one();
		db.prepare('update music_library set enabled = ? where id = ?').run(cmd === 'on' ? 1 : 0, r.id);
		console.log(`已${cmd === 'on' ? '上架' : '下架'}：${r.title}`);
		break;
	}
	default:
		console.error('未知命令，用法见 scripts/music.js 开头的注释');
		process.exit(1);
}
