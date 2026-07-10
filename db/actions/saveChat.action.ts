import { db } from "../index";
import { conversations, messages, type Message } from "../schema";
import { eq, and } from "drizzle-orm";
import { ConversationActions } from "./conversation.action";
import { MessageActions } from "./message.action";
import { UIMessage } from "ai";

export class SaveChatActions {
  // Save chat messages to conversation
  static async saveChat(
    conversationId: string,
    userId: string,
    newMessages: any[],
  ): Promise<{ saved: number; messageIds: string[] }> {
    const messageIds: string[] = [];
    let saved = 0;
  
    // console.log("saveChat",newMessages)
    // Verify conversation exists and user has access
    const conversation = await ConversationActions.getById(conversationId, userId);
    if (!conversation) {
      throw new Error("Conversation not found or access denied");
    }

    // Get existing messages for this conversation
    const existingMessages = await MessageActions.getAllForConversation(
      conversationId,
      userId,
      { limit: 1000 } // Get all existing messages to compare
    );

    // Track existing message IDs for comparison
    const existingMessageIds = new Set(existingMessages.map(msg => msg.id));

    // Filter for new messages (those not already in the database)
    const messagesToSave = newMessages.filter(
      (msg) => !existingMessageIds.has(msg.id)
    );

    if (messagesToSave.length === 0) {
      return { saved: 0, messageIds: [] };
    }

    // Format messages for database storage
    for (const msg of messagesToSave) {
      // console.log("single msg to save", msg)
      const text=msg.parts.map((p:any)=>(p.type==="text"?p.text:"")).join()
      try {
      
        // Map UI message format to database format
        const formattedMessage = {
          id: msg.id,
          conversationId,
          role: msg.role as "user" | "assistant" | "system" | "tool",
          content:text as string || "",
          metadata: msg.metadata ? JSON.stringify(msg.metadata) : null,
          toolCalls: msg.toolCalls ? JSON.stringify(msg.toolCalls) : null,
          toolResults: msg.toolResults ? JSON.stringify(msg.toolResults) : null,
        };

        // Save to database
        const savedMessage = await MessageActions.create(
          conversationId,
          userId,
          formattedMessage.role,
          formattedMessage.content,
          formattedMessage.metadata ? JSON.parse(formattedMessage.metadata) : undefined,
          formattedMessage.toolCalls ? JSON.parse(formattedMessage.toolCalls) : undefined,
          formattedMessage.toolResults ? JSON.parse(formattedMessage.toolResults) : undefined
        );

        if (savedMessage) {
          messageIds.push(savedMessage.id);
          saved++;
        }
      } catch (error) {
        console.error(`Failed to save message ${msg.id}:`, error);
        // Continue with other messages even if one fails
        continue;
      }
    }

    return { saved, messageIds };
  }
}

export default SaveChatActions;