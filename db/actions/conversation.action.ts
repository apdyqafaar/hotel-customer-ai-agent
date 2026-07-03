import { generateId } from "@/lib/helpers/generate-unique-id";
import { db } from "../index";
import { conversations, type Conversation } from "../schema";
import { NewConversation } from "../schema";
import { eq, and, desc, asc, count } from "drizzle-orm";
import { ConversationStatus } from "@/lib/types/schema.types";

export class ConversationActions {
  // Create a new conversation
  static async create(
    userId: string,
    agentId: string,
    metadata?: any,
     title?: string,
  ): Promise<Conversation[]> {
    const newConversation: NewConversation = {
      id: generateId("conver_"),
      userId,
      agentId,
      title:title||"New conversation",
      status: "active",
      metadata: JSON.stringify(metadata),
    };

    const conversation = await db
      .insert(conversations)
      .values(newConversation)
      .returning();
    return conversation;
  }

  // Get a single conversation by ID and userId (for authorization)
  static async getById(
    conversationId: string,
    userId: string,
  ): Promise<Conversation | null> {
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(
        and(
          eq(conversations.id, conversationId),
          eq(conversations.userId, userId),
        ),
      );
    return conversation || null;
  }

  // Get all conversations for a user
  static async getAllForUser(
    userId: string,
    options?: {
      status?: ConversationStatus;
      agentId?: string;
      page?: number;
      limit?: number;
      orderBy?: "desc" | "asc";
    },
  ): Promise<{ conversations: Conversation[]; total: number }> {
    const whereConditions = [eq(conversations.userId, userId)];

    if (options?.status) {
      whereConditions.push(eq(conversations.status, options.status));
    }

    if (options?.agentId) {
      whereConditions.push(eq(conversations.agentId, options.agentId));
    }

    const orderColumn = options?.orderBy === "asc" ? asc : desc;

    const offset =
      options?.page && options?.limit ? (options.page - 1) * options.limit : 0;
    const limit = options?.limit || 10;

    const conversationsList = await db
      .select()
      .from(conversations)
      .where(and(...whereConditions))
      .orderBy(orderColumn(conversations.updatedAt))
      .limit(limit)
      .offset(offset);

    const totalResult = await db
      .select({ total: count() })
      .from(conversations)
      .where(and(...whereConditions));

    const total = totalResult[0]?.total || 0;

    return {
      conversations: conversationsList,
      total,
    };
  }

  // Update conversation (e.g., title, status, metadata)
  static async update(
    conversationId: string,
    userId: string,
    updates: Partial<
      Pick<Conversation, "title" | "status" | "metadata" | "endedAt" |"updatedAt">
    >,
  ): Promise<Conversation | null> {
    const [conversation] = await db
      .update(conversations)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(conversations.id, conversationId),
          eq(conversations.userId, userId),
        ),
      )
      .returning();

    return conversation || null;
  }

  // Delete a conversation (only if user owns it)
  static async delete(
    conversationId: string,
    userId: string,
  ): Promise<boolean> {
    const conversation = await db.query.conversations.findFirst({
      where: and(
        eq(conversations.id, conversationId),
        eq(conversations.userId, userId),
      ),
    });

    if (!conversation) return false;

    await db.delete(conversations).where(eq(conversations.id, conversationId));

    return true;
  }

  // End a conversation
  static async end(
    conversationId: string,
    userId: string,
  ): Promise<Conversation | null> {
    return this.update(conversationId, userId, {
      status: "end",
      endedAt: new Date(),
    });
  }

  // Get conversation statistics for a user
  static async getStats(userId: string): Promise<any> {
    const stats = await db
      .select({
        total: count(conversations.id),
        active: count(conversations.id).as("active_count"),
      })
      .from(conversations)
      .where(eq(conversations.userId, userId));

    return stats[0] || { total: 0, active_count: 0 };
  }
}

export default ConversationActions;
