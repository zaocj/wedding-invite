import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import type { InvitationData } from '../../templates/types';

/** 时间统一存 Unix 秒（integer），Drizzle 里读出来是 Date */
const createdAt = () =>
	integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`);
const updatedAt = () =>
	integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
		.$onUpdate(() => new Date());

export const users = sqliteTable('users', {
	id: text('id').primaryKey(), // crypto.randomUUID()，内部关联用
	/** 对外展示的用户编号，从 100001 开始递增，注册时分配（auth.ts 的 nextUid）。账号名只用来登录 */
	uid: integer('uid').unique(),
	/** 显示的姓名，用户可以在顶栏菜单「编辑资料」里改；注册时默认等于账号名 */
	nickname: text('nickname'),
	phone: text('phone').unique(), // 手机号登录以后再做，先留着
	/** 登录账号：小写字母 / 数字 / 下划线，3–20 位，存小写，唯一。旧数据和访客用户为空 */
	username: text('username').unique(),
	/** 密码哈希（scrypt，格式见 src/lib/server/auth.ts），不存明文 */
	passwordHash: text('password_hash'),
	/** 角色：user 普通用户（默认）；admin 管理员，能进 /admin 用户管理。迁移 0008 把 zhaojie 设成 admin */
	role: text('role', { enum: ['user', 'admin'] }).notNull().default('user'),
	createdAt: createdAt(),
	updatedAt: updatedAt()
});

export const invitations = sqliteTable(
	'invitations',
	{
		id: text('id').primaryKey(), // crypto.randomUUID()
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		/** 发布前可以为空；发布时必须设置，全局唯一 */
		slug: text('slug').unique(),
		templateId: text('template_id').notNull(),
		/** 新人填写的全部内容，结构见 src/lib/templates/types.ts */
		data: text('data', { mode: 'json' }).$type<InvitationData>().notNull(),
		status: text('status', { enum: ['draft', 'published'] })
			.notNull()
			.default('draft'),
		paidAt: integer('paid_at', { mode: 'timestamp' }),
		/** 回执查看页 /admin/<adminKey> 的密钥，32 位随机串；为空 = 还没生成链接。生成 / 重置见 scripts/rsvp-link.js */
		adminKey: text('admin_key').unique(),
		/** 编辑页 /edit/<editKey> 的地址，32 位随机串。打开要登录，且必须是请帖的主人（userId）。见 src/lib/server/drafts.ts */
		editKey: text('edit_key').unique(),
		createdAt: createdAt(),
		updatedAt: updatedAt()
	},
	(t) => [index('invitations_user_idx').on(t.userId)]
);

/** 登录会话：浏览器 cookie 里放随机 token，这里只存 token 的 SHA-256，数据库泄露也冒充不了 */
export const sessions = sqliteTable(
	'sessions',
	{
		id: text('id').primaryKey(), // sha256(token) 的十六进制
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
		createdAt: createdAt()
	},
	(t) => [index('sessions_user_idx').on(t.userId)]
);

export const rsvps = sqliteTable(
	'rsvps',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		invitationId: text('invitation_id')
			.notNull()
			.references(() => invitations.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		attending: integer('attending', { mode: 'boolean' }).notNull(),
		guests: integer('guests').notNull().default(1),
		message: text('message'),
		/** 最后一次提交的时间（同名再次提交会覆盖原记录并更新这个时间） */
		createdAt: createdAt()
	},
	(t) => [
		index('rsvps_invitation_idx').on(t.invitationId),
		// 去重：同一份请帖里同一个名字只保留一条回执，再次提交视为修改
		uniqueIndex('rsvps_invitation_name_unique').on(t.invitationId, t.name)
	]
);

/**
 * 「我的照片」：照片归账号，不归请帖。请帖 data 里只存对象键，同一张照片可以被多张请帖引用。
 * 新上传的照片键是 usersphotos/<uid>/photos/<原图 SHA-256 前 32 位>.<webp|jpg>，同一个账号同一张原图只存一份（秒传）。
 * 老请帖的照片（inv/…、usersphotos/<slug>/…）由迁移 0006 登记进来，hash 为空，文件不动。
 * 删请帖不删这里的照片；在「我的照片」里删时，有请帖在用会先提示（见 src/lib/server/photos.ts）。
 */
export const userPhotos = sqliteTable(
	'user_photos',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		/** COS 对象键 */
		key: text('key').notNull(),
		/** 原图（压缩前）文件的 SHA-256 十六进制；老照片为空 */
		hash: text('hash'),
		width: integer('width'),
		height: integer('height'),
		/** 压缩后上传的字节数；老照片为空 */
		size: integer('size'),
		createdAt: createdAt()
	},
	(t) => [uniqueIndex('user_photos_user_key_unique').on(t.userId, t.key), uniqueIndex('user_photos_user_hash_unique').on(t.userId, t.hash)]
);

/**
 * 公共曲库：编辑器「婚礼曲库」里可以选的歌，所有请帖共用。文件在 COS 的 music/library/ 下，只由管理员维护。
 * 管理用 scripts/music.js（sync 扫描 COS 把新歌登记进来、改歌名 / 排序 / 上下架）。
 * 下架（enabled = false）只是编辑器里不再显示，已经用了这首歌的请帖照常播放。
 */
export const musicLibrary = sqliteTable('music_library', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	/** COS 对象键，以 music/library/ 开头 */
	key: text('key').notNull().unique(),
	/** 编辑器里显示的歌名 */
	title: text('title').notNull(),
	/** 歌手 / 署名，可不填 */
	artist: text('artist'),
	/** 越小越靠前 */
	sort: integer('sort').notNull().default(0),
	enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
	createdAt: createdAt()
});

/**
 * 访问统计（推广效果）：请帖页、模板广场、模板预览页里的 src/lib/scripts/stats.js 上报，接口 /api/hit（规则写在那里）。
 * 每个事件一行，不存 IP 和任何个人信息；visitor 是浏览器 localStorage 里的随机串，用来算「多少人」。
 * 类型：view 打开请帖 / credit 点请帖底部署名 / plaza 进模板广场 / tpl 打开模板预览 / use 点「用这套做请帖」。
 * invitationId 不设外键：请帖删了统计还留着（漏斗总数不变），按请帖列表时自然查不到它。
 */
export const statsEvents = sqliteTable(
	'stats_events',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		type: text('type', { enum: ['view', 'credit', 'plaza', 'tpl', 'use'] }).notNull(),
		/** view / credit：哪份请帖 */
		invitationId: text('invitation_id'),
		/** tpl / use：哪个模板 */
		templateId: text('template_id'),
		/** plaza / tpl / use：来源，credit = 24 小时内从请帖署名进来的；其他为空 */
		source: text('source'),
		/** 浏览器里的随机访客 ID */
		visitor: text('visitor').notNull(),
		createdAt: createdAt()
	},
	(t) => [index('stats_inv_type_idx').on(t.invitationId, t.type), index('stats_type_time_idx').on(t.type, t.createdAt)]
);

export type User = typeof users.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type Invitation = typeof invitations.$inferSelect;
export type NewInvitation = typeof invitations.$inferInsert;
export type Rsvp = typeof rsvps.$inferSelect;
export type UserPhoto = typeof userPhotos.$inferSelect;
export type MusicSong = typeof musicLibrary.$inferSelect;
