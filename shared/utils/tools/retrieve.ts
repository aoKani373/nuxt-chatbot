import { tool } from 'ai'
import { z } from 'zod'
import type { UIToolInvocation } from 'ai'

export type RetrieveUIToolInvocation = UIToolInvocation<typeof retrieveTool>

const chunkPublicSchema = z.object({
  chunk: z.string(),
  chunk_seq: z.number(),
  id: z.number(),
  embedding_uuid: z.string(),
})

const apiResponseSchema = z.array(chunkPublicSchema);

export const findRelevantChunks = async (userQuery: string) => {
  const ragUrl = useRuntimeConfig().naiveragURL
  const rawResponse = await $fetch(ragUrl, {
    query: {
      query: userQuery, 
      limit: 3
    }
  });

  const validationResult = apiResponseSchema.safeParse(rawResponse);

  // if (!validationResult.success){
  //   return "Failed to retrieve context."
  // }
  const chunks = validationResult.data;
  // if (chunks.length === 0){
  //   return "No related information was found."
  // }
  return {chunks};
}

export const retrieveTool = tool({
  description: '闇夜の蛍という小説に関する質問に対して、ナレッジベースから情報を取得して回答する。',
  inputSchema: z.object({
    question: z.string().describe('the user question'),
  }),
  execute: async ({ question }) => findRelevantChunks(question),
})