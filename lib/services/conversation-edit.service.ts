import { api } from "@/lib/api/client";
import type { Conversation } from "@/db/schema";

/**
 * Conversation editing service — handles client-side API calls for updating conversations.
 * Uses the existing axios instance from lib/api/client.ts.
 */
export const conversationEditService = {
  /**
   * Edit a conversation's title.
   * Calls PATCH /api/conversations/edit with conversationId and title.
   */
  editConversation: (conversationId: string, title: string): Promise<Conversation> =>
    api.patch<Conversation>("conversations/edit", { conversationId, title }),
};