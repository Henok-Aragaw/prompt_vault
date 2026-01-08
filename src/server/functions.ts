import { createServerFn } from '@tanstack/react-start'
import { db } from 'db/drizzle'
import { prompts } from 'db/schema'
import { eq, desc, and, ilike } from 'drizzle-orm'
import { analyzePromptAI } from './ai'
import { z } from 'zod'
import { authMiddleware } from '@/middleware'
import { notFound } from '@tanstack/react-router'

type AuthContext = {
  userId: string
}

function requireAuth(context: unknown): AuthContext {
  if (
    !context ||
    typeof context !== 'object' ||
    !('userId' in context)
  ) {
    throw new Error('Unauthorized')
  }

  return context as AuthContext
}


/* Get User Prompts */
export const getMyPrompts = createServerFn()
  .middleware([authMiddleware])
  .inputValidator((search?: string) => search)
  .handler(async (opts) => {
    const auth = requireAuth(opts.context)

    const whereClause = opts.data
      ? and(
          eq(prompts.userId, auth.userId),
          ilike(prompts.title, `%${opts.data}%`)
        )
      : eq(prompts.userId, auth.userId)

    return db
      .select()
      .from(prompts)
      .where(whereClause)
      .orderBy(desc(prompts.createdAt))
  })

/* Create Prompt Validation + AI + DB */

const createPromptSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  isPublic: z.boolean(),
})

export const createPrompt = createServerFn()
  .middleware([authMiddleware])
  .inputValidator(createPromptSchema.parse)
  .handler(async (opts) => {
    const auth = requireAuth(opts.context)

    const analysis = await analyzePromptAI(opts.data.content)

    const [newPrompt] = await db
      .insert(prompts)
      .values({
        userId: auth.userId,
        title: opts.data.title,
        content: opts.data.content,
        isPublic: opts.data.isPublic,
        tags: analysis.tags,
        aiTags: analysis.tags,
        aiScore: analysis.score,
        improvedContent: analysis.improved,
      })
      .returning()

    return newPrompt
  })

/* Toggle Favorite */

export const toggleFavorite = createServerFn()
  .middleware([authMiddleware])
  .inputValidator(
    (data: { id: string; isFavorite: boolean }) => data
  )
  .handler(async (opts) => {
    const auth = requireAuth(opts.context)

    await db
      .update(prompts)
      .set({ isFavorite: opts.data.isFavorite })
      .where(
        and(
          eq(prompts.id, opts.data.id),
          eq(prompts.userId, auth.userId)
        )
      )
  })

/* Delete Prompt */
export const deletePrompt = createServerFn()
  .middleware([authMiddleware])
  .inputValidator((id: string) => id)
  .handler(async (opts) => {
    const auth = requireAuth(opts.context)

    await db
      .delete(prompts)
      .where(
        and(
          eq(prompts.id, opts.data),
          eq(prompts.userId, auth.userId)
        )
      )
  })

/* Improve Draft AI Only No DB Write */
export const improvePromptDraft = createServerFn()
  .middleware([authMiddleware])
  .inputValidator((content: string) => content)
  .handler(async (opts) => {
    requireAuth(opts.context)

    const analysis = await analyzePromptAI(opts.data)
    return analysis.improved
  })


const updatePromptSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  content: z.string().min(1),
  isPublic: z.boolean(),
})


export const updatePrompt = createServerFn()
  .middleware([authMiddleware])
  .inputValidator(updatePromptSchema.parse)
  .handler(async (opts) => {
    const auth = requireAuth(opts.context)
    const { id, title, content, isPublic } = opts.data

    const analysis = await analyzePromptAI(content)

    // Update Database
    const [updatedPrompt] = await db
      .update(prompts)
      .set({
        title,
        content,
        isPublic,

        tags: analysis.tags,
        aiTags: analysis.tags,
        aiScore: analysis.score,
        improvedContent: analysis.improved,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(prompts.id, id),
          eq(prompts.userId, auth.userId)
        )
      )
      .returning()

    return updatedPrompt
  })


  export const getPublicPrompt = createServerFn()
  .inputValidator((id: string) => id)
  .handler(async ({ data: id }) => {
    
    const [prompt] = await db
      .select()
      .from(prompts)
      .where(
        and(
          eq(prompts.id, id),
          eq(prompts.isPublic, true) 
        )
      )
      .limit(1)

    if (!prompt) {
      throw notFound() 
    }

    return prompt
  })