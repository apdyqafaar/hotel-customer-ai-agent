// app/api/chat/route.ts
import {
  convertToModelMessages,
  createIdGenerator,
  stepCountIs,
  streamText,
  UIMessage,
} from "ai";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import {
  bookingModel,
  bookingTools,
  getSystemPrompt,
} from "@/lib/agents/agent.config";
import { NextResponse } from "next/server";
import { IUser } from '@/lib/types/schema.types';
import { SaveChatActions } from '@/db/actions/saveChat.action';
import { updateConversationTitle } from "@/lib/agents/updateTitle.agent";
import { ConversationActions } from "@/db/actions";


export async function POST(req: Request) {
  const { messages, message, user_id, conver_id } = await req.json();
    let userId:string = String(user_id)
    let currentUser:any|undefined = undefined
    let conversationId:string = String(conver_id)
     console.log("messages first",messages.length);
  if(userId.trim()&&conversationId.trim()){
    
      // 1. Fetch current user context
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  userId = session?.user?.id as string;
  currentUser = session?.user as IUser 
  }
  

  // Configure messages
  const singleMessage: UIMessage = message;
  let allMessages: any;
 if (messages && messages.length > 0) {
    allMessages = [...messages];
  } else if (singleMessage &&  messages.length === 0) {
     allMessages = [ singleMessage]
  } else {
    return NextResponse.json(
      { message: "No message was provided" },
      { status: 400 },
    );
  }

  
     const validatedMessages = allMessages.map((msg: any) => {
  // Normalize content
  let content = msg.content

  if (!content && msg.parts && Array.isArray(msg.parts)) {
    content = msg.parts
      .filter((p: any) => p.type === "text")
      .map((p: any) => p.text || "")
      .join(" ")
  }

  // Return only fields convertToModelMessages needs
  return {
    id: msg.id,
    role: msg.role,
    content: content || "",
    parts: msg.parts ?? [{ type: "text", text: content || "" }],
  }
})

     console.log("allMessages length",validatedMessages.length);


  // 2. Stream the response using dynamic user credentials/context
  const result =  await streamText({
    model: bookingModel,
    system: getSystemPrompt(userId, currentUser,conversationId),
    messages: await convertToModelMessages(validatedMessages),
    tools: bookingTools,
    toolChoice: "auto",
    stopWhen: stepCountIs(10), 

  });

  return result.toUIMessageStreamResponse({
    originalMessages: validatedMessages,
    generateMessageId: createIdGenerator({ prefix: "_msg", size: 16 }),
   
    onFinish: async ({ messages:messagesToSave }) => {
      try {
            // console.log("messages to save length",messages.length);
            // console.log("finishReason",finishReason);
       if(userId && (conversationId && conversationId!=="gust")){
          
        const result = await SaveChatActions.saveChat(
          conversationId,
          userId,
          messagesToSave
        );
        console.log("Successfully saved", result.saved, "messages to database");
     

      //  update title if conversation is new
      if(messagesToSave.length>1 && messagesToSave.length<3){
           await updateConversationTitle(conversationId, userId, messagesToSave)
      }
        await ConversationActions.update(conversationId, userId, {updatedAt:new Date()})
          }
      } catch (error) {
        console.error("Error saving messages to database:", error);
        // Don't throw the error - it's non-critical for the streaming response
      }
    },
  });
}
