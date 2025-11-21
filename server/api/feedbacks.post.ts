import { z } from 'zod'

export default defineEventHandler(async (event) => {
  // ユーザー認証を確認 (nuxt-auth-utils)
  const { user } = await requireUserSession(event)

  // バリデーションスキーマ
  const schema = z.object({
    messageId: z.string(),
    rating: z.enum(['good', 'bad']),
    comment: z.string().optional()
  })

  const body = await readValidatedBody(event, schema.parse)
  const db = useDrizzle()

  console.log('Received feedback body:', body)

  const targetMessage = await db.query.messages.findFirst({
    where: eq(tables.messages.id, body.messageId),
    with: {
      chat: true
    }
  })
  if (!targetMessage) {
    throw createError({ statusCode: 404, statusMessage: 'Message not found' })
  }
  if (targetMessage.chat.userId !== user.id) {
    throw createError({ statusCode: 403, statusMessage: 'Unauthorized access to this message' })
  }
  if (targetMessage.role !== 'assistant') {
    throw createError({ statusCode: 400, statusMessage: 'Only assistant messages can be rated' })
  }

  // Upsert処理 (ON CONFLICT DO UPDATE)
  // 同一ユーザー・同一メッセージの評価があれば更新、なければ作成
  const [feedback] = await db.insert(tables.feedbacks).values({
    messageId: body.messageId,
    userId: user.id,
    rating: body.rating,
    comment: body.comment
  }).onConflictDoUpdate({
    target: [tables.feedbacks.userId, tables.feedbacks.messageId],
    set: {
      rating: body.rating,
      comment: body.comment,
      updatedAt: new Date()
    }
  }).returning()

  return feedback
})