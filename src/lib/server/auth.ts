/**
 * 账号密码登录（第一版）。
 * - 账号：小写字母 / 数字 / 下划线，3–20 位，大小写不敏感（存小写）
 * - 密码：至少 6 位，最多 64 位；用 Node 自带的 scrypt 加盐哈希，不存明文
 * - 会话：登录后发一个随机 token 放在 httpOnly cookie 里，数据库 sessions 表只存 token 的 SHA-256；
 *   有效期 30 天，剩不到 15 天时访问会自动续期。hooks.server.ts 每个请求读一次，放进 locals.user。
 */
import { createHash, randomBytes, randomInt, randomUUID, scrypt as scryptCb, timingSafeEqual, type ScryptOptions } from 'node:crypto';
import { error, redirect, type Cookies } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { eq, sql } from 'drizzle-orm';
import { db, sessions, users } from './db';
import type { Viewer } from '$lib/viewer';

export type { Viewer };

export const SESSION_COOKIE = 'wi_session';
const DAY = 24 * 60 * 60 * 1000;
const SESSION_DAYS = 30;
const RENEW_WHEN_LEFT = 15 * DAY;

export const USERNAME_RE = /^[a-z0-9_]{3,20}$/;
export const PASSWORD_MIN = 6;
export const PASSWORD_MAX = 64;

export interface AuthUser {
	id: string;
	/** 对外展示的用户编号 */
	uid: number;
	/** 登录账号 */
	username: string;
	/** 显示的姓名（没填时等于账号） */
	name: string;
	/** 角色：admin 能进 /admin 用户管理 */
	role: Role;
}

export type Role = 'user' | 'admin';

export const viewerOf = (u: AuthUser | null): Viewer | null => (u ? { uid: u.uid, username: u.username, name: u.name, admin: u.role === 'admin' } : null);

export const NAME_MAX = 20;
/** 姓名：去掉首尾空格，1–20 个字 */
export function nameError(n: string): string | null {
	if (!n) return '姓名不能为空';
	if ([...n].length > NAME_MAX) return `姓名最多 ${NAME_MAX} 个字`;
	return null;
}

/** 新用户的 uid：现有最大值 + 1，从 100001 开始。Node 单进程、better-sqlite3 同步执行，不会并发撞号；真撞了唯一索引会报错 */
export function nextUid(): number {
	const row = db.select({ max: sql<number | null>`max(${users.uid})` }).from(users).get();
	return Math.max(row?.max ?? 0, 100000) + 1;
}

/** 校验账号格式，返回错误文字；合法返回 null */
export function usernameError(u: string): string | null {
	if (!u) return '请填写账号';
	if (!USERNAME_RE.test(u)) return '账号只能用字母、数字和下划线，3–20 位';
	return null;
}
export function passwordError(p: string): string | null {
	if (p.length < PASSWORD_MIN) return `密码至少 ${PASSWORD_MIN} 位`;
	if (p.length > PASSWORD_MAX) return `密码最多 ${PASSWORD_MAX} 位`;
	return null;
}

// ---------- 密码哈希：scrypt$N$r$p$盐$哈希（base64url） ----------
const SCRYPT = { N: 16384, r: 8, p: 1 };
const KEYLEN = 32;

const scrypt = (pw: string, salt: Buffer, opts: ScryptOptions) =>
	new Promise<Buffer>((resolve, reject) =>
		scryptCb(pw.normalize('NFKC'), salt, KEYLEN, { ...opts, maxmem: 64 * 1024 * 1024 }, (err, key) => (err ? reject(err) : resolve(key)))
	);

export async function hashPassword(pw: string): Promise<string> {
	const salt = randomBytes(16);
	const key = await scrypt(pw, salt, SCRYPT);
	return ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64url'), key.toString('base64url')].join('$');
}

export async function verifyPassword(pw: string, stored: string | null): Promise<boolean> {
	const parts = (stored ?? '').split('$');
	if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
	const [, N, r, p, salt, hash] = parts;
	const expected = Buffer.from(hash, 'base64url');
	const key = await scrypt(pw, Buffer.from(salt, 'base64url'), { N: +N, r: +r, p: +p });
	return key.length === expected.length && timingSafeEqual(key, expected);
}

/** 账号不存在时也算一次哈希，让「账号不存在」和「密码错」的响应时间差不多，别人没法试出哪些账号存在 */
let dummyHash: Promise<string> | null = null;
export async function burnTime(pw: string) {
	dummyHash ??= hashPassword('not-a-real-password');
	await verifyPassword(pw, await dummyHash);
}

// ---------- 会话 ----------
const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

export function createSession(userId: string, cookies: Cookies) {
	const token = randomBytes(32).toString('base64url');
	const expiresAt = new Date(Date.now() + SESSION_DAYS * DAY);
	db.insert(sessions).values({ id: sha256(token), userId, expiresAt }).run();
	setCookie(cookies, token, expiresAt);
}

function setCookie(cookies: Cookies, token: string, expiresAt: Date) {
	cookies.set(SESSION_COOKIE, token, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: !dev,
		expires: expiresAt
	});
}

/**
 * 读 cookie 里的会话：有效返回用户，过期或不存在返回 null。
 * write = false 时不写 cookie（不续期、不删过期 cookie）：首页、请帖页的响应可能被 CDN 缓存，
 * 响应里带 Set-Cookie 会把一个人的登录 cookie 缓存给所有人。只在私有页面（/me、/edit、/api 等）传 true。
 */
export function readSession(cookies: Cookies, write: boolean): AuthUser | null {
	const token = cookies.get(SESSION_COOKIE);
	if (!token) return null;
	const id = sha256(token);
	const row = db
		.select({ expiresAt: sessions.expiresAt, userId: users.id, username: users.username, uid: users.uid, nickname: users.nickname, role: users.role })
		.from(sessions)
		.innerJoin(users, eq(users.id, sessions.userId))
		.where(eq(sessions.id, id))
		.get();
	if (!row || !row.username || row.uid === null || row.expiresAt.getTime() <= Date.now()) {
		if (row) db.delete(sessions).where(eq(sessions.id, id)).run();
		if (write) cookies.delete(SESSION_COOKIE, { path: '/' });
		return null;
	}
	if (write && row.expiresAt.getTime() - Date.now() < RENEW_WHEN_LEFT) {
		const expiresAt = new Date(Date.now() + SESSION_DAYS * DAY);
		db.update(sessions).set({ expiresAt }).where(eq(sessions.id, id)).run();
		setCookie(cookies, token, expiresAt);
	}
	return { id: row.userId, uid: row.uid, username: row.username, name: row.nickname?.trim() || row.username, role: row.role };
}

export function destroySession(cookies: Cookies) {
	const token = cookies.get(SESSION_COOKIE);
	if (token) db.delete(sessions).where(eq(sessions.id, sha256(token))).run();
	cookies.delete(SESSION_COOKIE, { path: '/' });
}

/** 登录后跳回的地址：只接受站内路径，防止被拿去跳到别的网站 */
export function safeNext(v: string | null | undefined, fallback = '/me'): string {
	if (!v || !v.startsWith('/') || v.startsWith('//') || v.startsWith('/\\')) return fallback;
	return v;
}

/** 管理员页面用：没登录跳登录页；登录了但不是管理员一律 404（不暴露后台存在） */
export function requireAdmin(user: AuthUser | null, url: URL): AuthUser {
	const u = requireUser(user, url);
	if (u.role !== 'admin') error(404, 'Not Found');
	return u;
}

// ---------- 建账号 / 重设密码（/admin 用户管理用；scripts/create-user.js 是同样逻辑的纯 JS 版） ----------

/** 随机密码：10 位，去掉容易看错的 0 O o 1 l I */
export function generatePassword(): string {
	const abc = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
	return Array.from({ length: 10 }, () => abc[randomInt(abc.length)]).join('');
}

/** 新建账号（角色是 user）。调用方先用 usernameError / passwordError / nameError 校验；账号重复时唯一索引会抛错 */
export async function createUser(username: string, password: string, nickname: string): Promise<{ id: string; uid: number }> {
	const id = randomUUID();
	const passwordHash = await hashPassword(password);
	const uid = nextUid();
	db.insert(users).values({ id, uid, username, passwordHash, nickname: nickname || username }).run();
	return { id, uid };
}

/** 重设密码，并让这个账号所有已登录的设备下线 */
export async function setPassword(userId: string, password: string) {
	const passwordHash = await hashPassword(password);
	db.transaction((tx) => {
		tx.update(users).set({ passwordHash }).where(eq(users.id, userId)).run();
		tx.delete(sessions).where(eq(sessions.userId, userId)).run();
	});
}

/** 页面里用：没登录就跳到登录页，登录后回到当前地址 */
export function requireUser(user: AuthUser | null, url: URL): AuthUser {
	if (!user) redirect(303, `/login?next=${encodeURIComponent(url.pathname + url.search)}`);
	return user;
}
