import { api } from "@/lib/api/client";
import type { Message } from "@/db/schema";
import { UIMessage } from "ai";

/**
 * Chat message service — handles client-side API calls for fetching conversation messages.
 * Uses the existing axios instance from lib/api/client.ts.
 */
export const chatMessageService = {
  /**
   * Fetch initial messages for a specific conversation.
   * Calls GET /api/chat/messages?conversationId=ID to retrieve conversation history.
   */
  getConversationMessages: (conversationId: string): Promise<UIMessage[]> =>
    api.get<UIMessage[]>("chat/messages", { params: { conversationId } }),
};