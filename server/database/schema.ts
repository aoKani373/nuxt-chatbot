import { pgTable, varchar, pgEnum, timestamp, index, uniqueIndex, json, text } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

const timestamps = {
  createdAt: timestamp().defaultNow().notNull(),
  updatedAt: timestamp().defaultNow().notNull().$onUpdate(() => new Date())
}

export const providerEnum = pgEnum('provider', ['github'])
export const roleEnum = pgEnum('role', ['user', 'assistant'])
// 評価用のEnumを追加
export const ratingEnum = pgEnum('rating', ['good', 'bad'])

export const users = pgTable('users', {
  id: varchar({ length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: varchar({ length: 255 }).notNull(),
  name: varchar({ length: 100 }).notNull(),
  avatar: varchar({ length: 500 }).notNull(),
  username: varchar({ length: 50 }).notNull(),
  provider: providerEnum().notNull(),
  providerId: varchar({ length: 50 }).notNull(),
  createdAt: timestamp().defaultNow().notNull() // usersテーブルは更新日時がないようなので元のtimestamps定義に合わせる調整が必要ですが、ここでは既存維持
}, table => [
  uniqueIndex('users_provider_id_idx').on(table.provider, table.providerId)
])

export const usersRelations = relations(users, ({ many }) => ({
  chats: many(chats),
  feedbacks: many(feedbacks)
}))

export const chats = pgTable('chats', {
  id: varchar({ length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: varchar({ length: 200 }),
  userId: varchar({ length: 36 }).notNull(),
  createdAt: timestamp().defaultNow().notNull()
}, table => [
  index('chats_user_id_idx').on(table.userId)
])

export const chatsRelations = relations(chats, ({ one, many }) => ({
  user: one(users, {
    fields: [chats.userId],
    references: [users.id]
  }),
  messages: many(messages)
}))

export const messages = pgTable('messages', {
  id: varchar({ length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  chatId: varchar({ length: 36 }).notNull().references(() => chats.id, { onDelete: 'cascade' }),
  role: roleEnum().notNull(),
  parts: json(),
  createdAt: timestamp().defaultNow().notNull()
}, table => [
  index('messages_chat_id_idx').on(table.chatId)
])

export const messagesRelations = relations(messages, ({ one }) => ({
  chat: one(chats, {
    fields: [messages.chatId],
    references: [chats.id]
  }),
  feedback: one(feedbacks)
}))

// フィードバックテーブルの追加
export const feedbacks = pgTable('feedbacks', {
  id: varchar({ length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  messageId: varchar({ length: 36 }).notNull().references(() => messages.id, { onDelete: 'cascade' }),
  userId: varchar({ length: 36 }).notNull().references(() => users.id, { onDelete: 'cascade' }),
  rating: ratingEnum().notNull(),
  comment: text(),
  ...timestamps
}, table => [
  index('feedbacks_message_id_idx').on(table.messageId),
  index('feedbacks_user_id_idx').on(table.userId),
  // 同じユーザーが同じメッセージに対して重複して評価できないようにユニーク制約を追加
  uniqueIndex('feedbacks_user_message_unique').on(table.userId, table.messageId)
])

export const feedbacksRelations = relations(feedbacks, ({ one }) => ({
  message: one(messages, {
    fields: [feedbacks.messageId],
    references: [messages.id]
  }),
  user: one(users, {
    fields: [feedbacks.userId],
    references: [users.id]
  })
}))
