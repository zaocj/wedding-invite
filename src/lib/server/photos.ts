/**
 * 「我的照片」（只在服务端用）：照片归账号，表结构见 schema.ts 的 userPhotos。
 * 新照片键：usersphotos/<uid>/photos/<原图 SHA-256 前 32 位>.<webp|jpg>
 *   - 同一个账号、同一张原图只存一份：上传前浏览器先算原图指纹来问，有就直接用（秒传）
 *   - 只在同一个账号里去重，不同账号同一张图各存各的，别人探测不到你传过什么
 * 编辑器保存时，照片字段只接受这个账号照片库里的键（见 editable.ts 的 applyEdits）。
 */
import { and, desc, eq } from 'drizzle-orm';
import { db, invitations, userPhotos, type UserPhoto } from './db';
import type { InvitationData } from '../templates/types';
import type { LibraryPhoto } from '../editor/upload';

/** 照片允许的类型 → 扩展名，以及大小上限（浏览器里已压成长边 1600 的 webp / jpeg，正常几百 KB） */
export const PHOTO_TYPES: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg' };
export const PHOTO_MAX_SIZE = 5 * 1024 * 1024;

/** 原图指纹：SHA-256 的 64 位小写十六进制 */
export const isHash = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);

/** 照片对象键（文件名用指纹前 32 位，同一张图键不变） */
export function photoKey(uid: number, hash: string, ext: string): string {
	return `usersphotos/${uid}/photos/${hash.slice(0, 32)}.${ext}`;
}

export function findByHash(userId: string, hash: string): UserPhoto | undefined {
	return db
		.select()
		.from(userPhotos)
		.where(and(eq(userPhotos.userId, userId), eq(userPhotos.hash, hash)))
		.get();
}

export function listPhotos(userId: string): UserPhoto[] {
	return db.select().from(userPhotos).where(eq(userPhotos.userId, userId)).orderBy(desc(userPhotos.id)).all();
}

/** 这个账号照片库里所有的键 */
export function photoKeysOf(userId: string): Set<string> {
	return new Set(
		db
			.select({ key: userPhotos.key })
			.from(userPhotos)
			.where(eq(userPhotos.userId, userId))
			.all()
			.map((r) => r.key)
	);
}

/** 登记一张照片（同一个键已经在库里就更新宽高和指纹） */
export function addPhoto(userId: string, p: { key: string; hash: string | null; width: number | null; height: number | null; size: number | null }): UserPhoto {
	return db
		.insert(userPhotos)
		.values({ userId, ...p })
		.onConflictDoUpdate({ target: [userPhotos.userId, userPhotos.key], set: { hash: p.hash, width: p.width, height: p.height, size: p.size } })
		.returning()
		.get();
}

/** 请帖里用到的所有照片键 */
export function photoKeysIn(d: InvitationData): string[] {
	const keys = [d.coverPhoto, d.endPhoto, d.groomAvatar, d.brideAvatar, d.shareImage, ...(d.gallery ?? []).map((p) => p.url)];
	return keys.filter((k): k is string => typeof k === 'string' && k !== '');
}

export interface PhotoUse {
	id: string;
	title: string;
}

/** 这个账号的每张照片被哪些请帖用着：键 → 请帖列表 */
export function photoUsage(userId: string): Map<string, PhotoUse[]> {
	const rows = db.select({ id: invitations.id, data: invitations.data }).from(invitations).where(eq(invitations.userId, userId)).all();
	const out = new Map<string, PhotoUse[]>();
	for (const r of rows) {
		const d = r.data;
		const title = [d.groom, d.bride].filter(Boolean).join(' & ') || '未填姓名的请帖';
		for (const k of new Set(photoKeysIn(d))) {
			const list = out.get(k) ?? [];
			list.push({ id: r.id, title });
			out.set(k, list);
		}
	}
	return out;
}

export function deletePhoto(userId: string, id: number): void {
	db.delete(userPhotos)
		.where(and(eq(userPhotos.userId, userId), eq(userPhotos.id, id)))
		.run();
}

export function getPhoto(userId: string, id: number): UserPhoto | undefined {
	return db
		.select()
		.from(userPhotos)
		.where(and(eq(userPhotos.userId, userId), eq(userPhotos.id, id)))
		.get();
}

/** 给前端的照片信息 */
export function photoJson(p: UserPhoto, used = 0): LibraryPhoto {
	return { id: p.id, key: p.key, width: p.width, height: p.height, used };
}

