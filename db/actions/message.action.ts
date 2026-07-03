import { db } from "../index";
import { messages, conversations, type Message } from "../schema";
import type { NewMessage } from "../schema";
import { eq, and, desc, asc, count, sql, exists } from "drizzle-orm";

export class MessageActions {
  // Save a single new message to a conversation
  static async create(
    conversationId: string,
    userId: string,
    role: "user" | "assistant" | "system" | "tool",
    content: string,
    metadata?: any,
    toolCalls?: any,
    toolResults?: any,
  ): Promise<Message | null> {
    // Verify the conversation exists and user has access
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(
        and(
          eq(conversations.id, conversationId),
          eq(conversations.userId, userId),
        ),
      );

    if (!conversation) {
      throw new Error("Conversation not found or access denied");
    }

    const newMessage: NewMessage = {
      id: crypto.randomUUID(),
      conversationId,
      role,
      content,
      metadata: JSON.stringify(metadata),
      toolCalls: toolCalls ? JSON.stringify(toolCalls) : null,
      toolResults: toolResults ? JSON.stringify(toolResults) : null,
    };

    const [message] = await db.insert(messages).values(newMessage).returning();
    return message;
  }

  // Get all messages for a specific conversation
  static async getAllForConversation(
    conversationId: string,
    userId: string,
    options?: {
      roles?: ("user" | "assistant" | "system" | "tool")[];
      limit?: number;
      offset?: number;
      orderBy?: "desc" | "asc";
    },
  ): Promise<Message[]> {
    const whereConditions = [
      eq(messages.conversationId, conversationId),
      eq(conversations.userId, userId),
    ];

    const orderColumn = options?.orderBy === "asc" ? asc : desc;

    const messagesList = await db
      .select()
      .from(messages)
      .innerJoin(conversations, eq(conversations.id, messages.conversationId))
      .where(and(...whereConditions))
      .orderBy(orderColumn(messages.createdAt))
      .limit(options?.limit || 10)
      .offset(options?.offset || 0);

    return messagesList.map((row) => row.messages);
  }

  // Get paginated messages for a conversation
  static async getPaginatedMessages(
    conversationId: string,
    userId: string,
    options: {
      limit?: number;
      offset?: number;
      orderBy?: "desc" | "asc";
      roles?: ("user" | "assistant" | "system" | "tool")[];
    },
  ): Promise<{ messages: Message[]; total: number }> {
    const whereConditions = [
      eq(messages.conversationId, conversationId),
      eq(conversations.userId, userId),
    ];

    if (options.roles?.length) {
      whereConditions.push(
        sql`${messages.role} IN (${options.roles.map((role) => `'${role}'`).join(", ")})`,
      );
    }

    const orderColumn = options.orderBy === "asc" ? asc : desc;

    const messagesList = await db
      .select()
      .from(messages)
      .innerJoin(conversations, eq(conversations.id, messages.conversationId))
      .where(and(...whereConditions))
      .orderBy(orderColumn(messages.createdAt))
      .limit(options.limit || 100)
      .offset(options.offset || 0);

    const totalResult = await db
      .select({ total: count() })
      .from(messages)
      .innerJoin(conversations, eq(conversations.id, messages.conversationId))
      .where(and(...whereConditions));

    const total = totalResult[0]?.total || 0;

    return {
      messages: messagesList.map((row) => row.messages),
      total,
    };
  }

  // Update a message (rarely needed, but available)
  static async update(
    messageId: string,
    userId: string,
    conversationId: string,
    updates: Partial<Pick<Message, "content" | "metadata" | "toolResults">>,
  ): Promise<Message | null> {
    const [message] = await db
      .update(messages)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(messages.id, messageId),
          eq(messages.conversationId, conversationId),
          exists(
            db
              .select()
              .from(conversations)
              .where(
                and(
                  eq(conversations.id, conversationId),
                  eq(conversations.userId, userId),
                ),
              ),
          ),
        ),
      )
      .returning();

    return message ?? null;
  }

  // Delete all messages for a conversation
  static async deleteAllMessagesForConversation(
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

    await db
      .delete(messages)
      .where(
        and(
          eq(messages.conversationId, conversationId),
          eq(conversations.userId, userId),
        ),
      );

    return true;
  }

  // Get messages count for a conversation
  static async getCount(
    conversationId: string,
    userId: string,
  ): Promise<number> {
    const [{ total }] = await db
      .select({ total: count() })
      .from(messages)
      .innerJoin(conversations, eq(conversations.id, messages.conversationId))
      .where(
        and(
          eq(messages.conversationId, conversationId),
          eq(conversations.userId, userId),
        ),
      );

    return total || 0;
  }

  // Get last N messages for a conversation
  static async getLastMessages(
    conversationId: string,
    userId: string,
    limit: number,
  ): Promise<Message[]> {
    const messagesList = await db
      .select()
      .from(messages)
      .innerJoin(conversations, eq(conversations.id, messages.conversationId))
      .where(
        and(
          eq(messages.conversationId, conversationId),
          eq(conversations.userId, userId),
        ),
      )
      .orderBy(desc(messages.createdAt))
      .limit(limit);

    return messagesList.map((row) => row.messages);
  }

  // Get oldest messages (for pagination)
  static async getOldestMessages(
    conversationId: string,
    userId: string,
    limit: number,
  ): Promise<Message[]> {
    const messagesList = await db
      .select()
      .from(messages)
      .innerJoin(conversations, eq(conversations.id, messages.conversationId))
      .where(
        and(
          eq(messages.conversationId, conversationId),
          eq(conversations.userId, userId),
        ),
      )
      .orderBy(asc(messages.createdAt))
      .limit(limit);

    return messagesList.map((row) => row.messages);
  }

  // Search messages in a conversation
  static async searchMessages(
    conversationId: string,
    userId: string,
    searchTerm: string,
  ): Promise<Message[]> {
    const searchConditions = [
      sql`contains(${messages.content}, ${searchTerm})`,
    ];

    const messagesList = await db
      .select()
      .from(messages)
      .innerJoin(conversations, eq(conversations.id, messages.conversationId))
      .where(
        and(
          eq(messages.conversationId, conversationId),
          eq(conversations.userId, userId),
          ...searchConditions,
        ),
      );

    return messagesList.map((row) => row.messages);
  }

  // Get message statistics for a conversation
  static async getStats(conversationId: string, userId: string): Promise<any> {
    const stats = await db
      .select({
        total: count(messages.id),
        userMessages: count(
          sql`CASE WHEN ${messages.role} = 'user' THEN 1 END`,
        ).as("user_count"),
        assistantMessages: count(
          sql`CASE WHEN ${messages.role} = 'assistant' THEN 1 END`,
        ).as("assistant_count"),
        systemMessages: count(
          sql`CASE WHEN ${messages.role} = 'system' THEN 1 END`,
        ).as("system_count"),
        toolMessages: count(
          sql`CASE WHEN ${messages.role} = 'tool' THEN 1 END`,
        ).as("tool_count"),
        hasToolResults: count(
          sql`CASE WHEN ${messages.toolResults} IS NOT NULL THEN 1 END`,
        ).as("tool_results_count"),
      })
      .from(messages)
      .innerJoin(conversations, eq(conversations.id, messages.conversationId))
      .where(
        and(
          eq(messages.conversationId, conversationId),
          eq(conversations.userId, userId),
        ),
      );

    return stats[0] || { total: 0 };
  }
}

export default MessageActions;
