import { env } from '$env/dynamic/private';
import { createDb } from './client';

// 整个 Node 进程只开一个连接（better-sqlite3 是同步的，单连接即可）
export const { db, sqlite } = createDb(env.DATABASE_URL || 'data/app.db');
export * from './schema';
