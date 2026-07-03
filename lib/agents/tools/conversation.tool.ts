import { tool } from "ai";
import { z } from "zod";
import { ConversationActions, MessageActions } from "@/db/actions";

export const get_user_recent_conversations = tool({
  description:
    "Retrieves the last 50 conversations for the authenticated user, returning only conversation metadata (ID, title, and creation time). Use this when the user asks about their recent chats or past support history, so you can see what topics were discussed and get the conversation IDs to look up specific messages.",
  inputSchema: z.object({
    userId: z.string().describe("The authenticated user ID"),
  }),
  execute: async ({ userId }) => {
    console.log("get_user_recent_conversations called for user:", userId);
    try {
      const result = await ConversationActions.getAllForUser(userId, {
        limit: 50,
        orderBy: "desc",
      });

      // Map to only what's necessary (id, title, createdAt) to keep context small
      const recent = result.conversations.map((c) => ({
        id: c.id,
        title: c.title,
        createdAt: c.createdAt,
      }));

      return {
        success: true,
        conversations: recent,
      };
    } catch (error: any) {
      console.error("Error fetching recent conversations:", error);
      return {
        success: false,
        error: `Failed to fetch recent conversations: ${error.message || error}`,
      };
    }
  },
});

export const get_conversation_messages = tool({
  description:
    "Retrieves all messages for a specific conversation of the authenticated user to use as context. Use this when the user asks about details or instructions from a specific past conversation, or when you need to retrieve context from a conversation ID obtained from get_user_recent_conversations.",
  inputSchema: z.object({
    userId: z.string().describe("The authenticated user ID"),
    conversationId: z.string().describe("The ID of the conversation to retrieve messages from"),
  }),
  execute: async ({ userId, conversationId }) => {
    console.log(`get_conversation_messages called for conversation ${conversationId} and user ${userId}`);
    try {
      const messages = await MessageActions.getAllForConversation(conversationId, userId, {
        limit: 100,
        orderBy: "asc", // older first
      });

      // Format the messages to be clean and readable for context
      const formattedMessages = messages.map((m) => ({
        role: m.role,
        content: m.content,
        createdAt: m.createdAt,
      }));

      return {
        success: true,
        messages: formattedMessages,
      };
    } catch (error: any) {
      console.error(`Error fetching messages for conversation ${conversationId}:`, error);
      return {
        success: false,
        error: `Failed to fetch messages: ${error.message || error}`,
      };
    }
  },
});
