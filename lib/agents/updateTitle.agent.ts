// agent/updateTitle.agent.ts
import { generateObject, UIMessage } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { ConversationActions } from "@/db/actions";
import { bookingModel } from "./agent.config";

// Schema for validating the title update
const TitleUpdateSchema = z.object({
  newTitle: z.string()
    .min(1, "Title cannot be empty")
    .max(255, "Title cannot exceed 255 characters")
    .transform((title) => title.trim()),
});

// Function to update conversation title using AI to generate a better title
export async function updateConversationTitle(
  conversationId: string,
  userId: string,
  existingMessages: UIMessage[],
  apiBaseUrl?: string
): Promise<void> {
  try {
    
    // Check conversation length if messages are provided
    if (existingMessages && existingMessages.length > 0) {
      if (existingMessages.length < 1 || existingMessages.length > 3) {
        throw new Error("Conversation length must be between 1 and 3 messages for title update");
      }
    }
    
    // Check conversation length if messages are provided
    if (!conversationId && !userId) {
        throw new Error("ConversationId and UserId are required");
    }
    // First, check if the conversation exists and get its details
   const conversation=await ConversationActions.getById(conversationId,userId)
   if(!conversation){
       throw new Error("Conversation not found");
   }


    // Use AI to generate a better title based on conversation content
    const { object: titleResult } = await generateObject({
      model: bookingModel,
      schema: TitleUpdateSchema,
      prompt: `Based on the following conversation messages, generate a concise and descriptive title (1-3 words) for this chat:

      Messages: ${JSON.stringify(existingMessages, null, 2)}

      Requirements:
      - Title should be descriptive of the conversation topic
      - Keep it concise (1-3 words ideally)
      - Make it clear and actionable
      - If the conversation doesn't make sense, create a generic title like "Chat Session"

      Return only the title string.`,
    });

    const validatedTitle = TitleUpdateSchema.parse(titleResult);
    console.log("Updated conversation title: ", validatedTitle.newTitle)

      await ConversationActions.update(conversationId, userId, {title:validatedTitle.newTitle,updatedAt:new Date()})

  } catch (error) {
    console.error("Error updating conversation title:", error);
       throw new Error("Error updating conversation title");
  }
}
