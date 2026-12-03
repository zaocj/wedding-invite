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
	id: text('id').primaryKey(), // crypto.randomUUID()
	nickname: text('nickname'),
	phone: text('phone').unique(), // 登录方式以后再定，先留着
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
		/** 编辑链接 /edit/<editKey> 的密钥，32 位随机串；第一版没有登录，拿着这个链接就能改这份请帖。见 src/lib/server/drafts.ts */
		editKey: text('edit_key').unique(),
		createdAt: createdAt(),
		updatedAt: updatedAt()
	},
	(t) => [index('invitations_user_idx').on(t.userId)]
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

export type User = typeof users.$inferSelect;
export type Invitation = typeof invitations.$inferSelect;
export type NewInvitation = typeof invitations.$inferInsert;
export type Rsvp = typeof rsvps.$inferSelect;
