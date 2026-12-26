import { and, asc, desc, eq, ne, or, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { createAudit, nextId, notify, nowIso, type UserRecord } from "@/lib/data-store"

export interface Conversation {
  id: string
  propertyId?: string | null
  propertyTitle?: string | null
  subject: string
  participantA: string
  participantB: string
  aliasA: string
  aliasB: string
  createdAt: string
  lastMessageAt: string
}

export interface ChatMessage {
  id: string
  conversationId: string
  senderId: string
  body: string
  read: boolean
  createdAt: string
}

import { createHash } from "node:crypto"

/** Masked alias shown to the other party instead of real contact details. */
export function maskedAlias(userId: string, role = "Member"): string {
  const suffix = createHash("sha256").update(userId).digest("hex").slice(0, 4).toUpperCase()
  return `${role} #${suffix}`
}

function toConversation(row: typeof tables.conversations.$inferSelect): Conversation {
  const aliases = row.aliases ?? {}
  return {
    id: row.id,
    propertyId: row.propertyId,
    propertyTitle: row.propertyTitle,
    subject: row.subject,
    participantA: row.participantA,
    participantB: row.participantB,
    aliasA: aliases[row.participantA] ?? maskedAlias(row.participantA),
    aliasB: aliases[row.participantB] ?? maskedAlias(row.participantB),
    createdAt: row.createdAt,
    lastMessageAt: row.lastMessageAt,
  }
}

function toMessage(row: typeof tables.messages.$inferSelect): ChatMessage {
  return {
    id: row.id,
    conversationId: row.conversationId,
    senderId: row.senderId,
    body: row.body,
    read: row.read,
    createdAt: row.createdAt,
  }
}

export async function getConversation(id: string): Promise<Conversation | undefined> {
  const [row] = await db.select().from(tables.conversations).where(eq(tables.conversations.id, id)).limit(1)
  return row ? toConversation(row) : undefined
}

export async function listConversations(userId: string): Promise<Conversation[]> {
  const rows = await db
    .select()
    .from(tables.conversations)
    .where(or(eq(tables.conversations.participantA, userId), eq(tables.conversations.participantB, userId)))
    .orderBy(desc(tables.conversations.lastMessageAt))
    .limit(100)
  return rows.map(toConversation)
}

export async function getOrCreateConversation(input: {
  participantA: string
  participantB: string
  propertyId?: string | null
  propertyTitle?: string | null
  subject?: string
  roleA?: string
  roleB?: string
}): Promise<Conversation> {
  if (input.participantA === input.participantB) throw new Error("You cannot start a chat with yourself.")
  const existing = await db
    .select()
    .from(tables.conversations)
    .where(
      and(
        input.propertyId
          ? eq(tables.conversations.propertyId, input.propertyId)
          : sql`${tables.conversations.propertyId} is null`,
        or(
          and(eq(tables.conversations.participantA, input.participantA), eq(tables.conversations.participantB, input.participantB)),
          and(eq(tables.conversations.participantA, input.participantB), eq(tables.conversations.participantB, input.participantA)),
        ),
      ),
    )
    .limit(1)
  if (existing.length) return toConversation(existing[0])
  const timestamp = nowIso()
  const [row] = await db
    .insert(tables.conversations)
    .values({
      id: nextId("conv"),
      propertyId: input.propertyId ?? null,
      propertyTitle: input.propertyTitle ?? null,
      subject: input.subject?.trim().slice(0, 140) ?? "",
      participantA: input.participantA,
      participantB: input.participantB,
      aliases: {
        [input.participantA]: maskedAlias(input.participantA, input.roleA ?? "Member"),
        [input.participantB]: maskedAlias(input.participantB, input.roleB ?? "Member"),
      },
      createdAt: timestamp,
      lastMessageAt: timestamp,
    })
    .returning()
  return toConversation(row)
}

export async function listMessages(conversationId: string, viewerId: string): Promise<ChatMessage[]> {
  const conversation = await getConversation(conversationId)
  if (!conversation || (conversation.participantA !== viewerId && conversation.participantB !== viewerId)) {
    throw new Error("Conversation not found.")
  }
  const rows = await db
    .select()
    .from(tables.messages)
    .where(eq(tables.messages.conversationId, conversationId))
    .orderBy(asc(tables.messages.createdAt))
    .limit(500)
  await db
    .update(tables.messages)
    .set({ read: true })
    .where(and(eq(tables.messages.conversationId, conversationId), ne(tables.messages.senderId, viewerId), eq(tables.messages.read, false)))
  return rows.map(toMessage)
}

export async function sendMessage(conversationId: string, senderId: string, body: string, actor: UserRecord | null = null): Promise<ChatMessage> {
  const conversation = await getConversation(conversationId)
  if (!conversation || (conversation.participantA !== senderId && conversation.participantB !== senderId)) {
    throw new Error("Conversation not found.")
  }
  const trimmed = body.trim()
  if (!trimmed || trimmed.length > 2000) throw new Error("Message must be between 1 and 2000 characters.")
  const timestamp = nowIso()
  const [row] = await db
    .insert(tables.messages)
    .values({ id: nextId("msg"), conversationId, senderId, body: trimmed, read: false, createdAt: timestamp })
    .returning()
  await db.update(tables.conversations).set({ lastMessageAt: timestamp }).where(eq(tables.conversations.id, conversationId))
  const recipient = conversation.participantA === senderId ? conversation.participantB : conversation.participantA
  await notify(recipient, "New message", `You have a new masked message about ${(conversation.propertyTitle ?? conversation.subject) || "a listing"}.`, "chat")
  await createAudit(actor, "chat.message_sent", conversation.id)
  return toMessage(row)
}

export async function getUnreadCount(userId: string): Promise<number> {
  const rows = await db
    .select({ id: tables.messages.id })
    .from(tables.messages)
    .innerJoin(tables.conversations, eq(tables.conversations.id, tables.messages.conversationId))
    .where(
      and(
        eq(tables.messages.read, false),
        ne(tables.messages.senderId, userId),
        or(eq(tables.conversations.participantA, userId), eq(tables.conversations.participantB, userId)),
      ),
    )
  return rows.length
}
