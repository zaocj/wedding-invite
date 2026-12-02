// 用法：npm run db:migrate
// 把 drizzle/ 目录下还没执行过的迁移 SQL 应用到数据库。
// 故意写成纯 JS：服务器上只装生产依赖（没有 tsx）也能直接 `node scripts/migrate.js`。
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

if (existsSync('.env')) process.loadEnvFile('.env');

const url = process.env.DATABASE_URL || 'data/app.db';
mkdirSync(dirname(url), { recursive: true });
const sqlite = new Database(url);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');
migrate(drizzle(sqlite), { migrationsFolder: 'drizzle' });
console.log('✓ 迁移完成：', url);
sqlite.close();
