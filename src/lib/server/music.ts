/**
 * 公共曲库（只在服务端用），表结构见 schema.ts 的 musicLibrary，管理用 scripts/music.js。
 */
import { asc } from 'drizzle-orm';
import { db, musicLibrary } from './db';
import type { LibrarySong } from '../music-library';

/** 所有歌（含已下架的，编辑器要用它显示正在用的那首的歌名），按 sort 排 */
export function listMusic(): LibrarySong[] {
	return db
		.select()
		.from(musicLibrary)
		.orderBy(asc(musicLibrary.sort), asc(musicLibrary.id))
		.all()
		.map((s) => ({ key: s.key, title: s.title, ...(s.artist ? { artist: s.artist } : {}), enabled: s.enabled }));
}

/** 保存请帖时能选的曲库键（只算上架的；已经在用的下架歌由「原值」规则放行） */
export function musicKeys(): Set<string> {
	return new Set(listMusic().filter((s) => s.enabled).map((s) => s.key));
}
