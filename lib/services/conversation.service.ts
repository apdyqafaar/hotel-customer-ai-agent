import { api } from "@/lib/api/client";
import type { Conversation } from "@/db/schema";

/**
 * Conversation service — single source of truth for client-side API calls.
 * Uses the existing axios instance from lib/api/client.ts.
 */
export const conversationService = {
  /**
   * Fetch all conversations for the authenticated user.
   * Calls GET /api/conversations via the project's existing axios client.
   */
  getConversations: (): Promise<Conversation[]> =>
    api.get<Conversation[]>("conversations"),

  /**
   * Create a new conversation with "New conversation" title.
   * Calls POST /api/conversations/new via the project's existing axios client.
   */
  createNewConversation: (userId: string, agentId:string="cohera-mini"): Promise<Conversation> =>{
   return api.post<Conversation>("conversations/new", { userId, agentId})
  },

  /**
   * Delete a conversation.
   * Calls DELETE /api/conversations with conversationId in body.
   */
  deleteConversation: (conversationId: string): Promise<void> => {
    return api.delete<void>("conversations", { data: { conversationId } });
  },

};
