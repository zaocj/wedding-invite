import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import * as schema from './schema';

/**
 * 创建数据库连接。SvelteKit 应用和 scripts/ 下的脚本共用这一个函数，
 * 保证 pragma 设置一致。
 */
export function createDb(url = process.env.DATABASE_URL || 'data/app.db') {
	mkdirSync(dirname(url), { recursive: true });
	const sqlite = new Database(url);
	sqlite.pragma('journal_mode = WAL'); // 读写并发
	sqlite.pragma('synchronous = NORMAL'); // WAL 下安全且更快
	sqlite.pragma('foreign_keys = ON');
	sqlite.pragma('busy_timeout = 5000');
	return { sqlite, db: drizzle(sqlite, { schema }) };
}
