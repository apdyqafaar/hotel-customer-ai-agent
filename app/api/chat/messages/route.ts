import { type NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { ConversationActions } from "@/db/actions";
import { MessageActions } from "@/db/actions/message.action";
import type { ApiResponse } from "@/lib/api/client";

export async function GET(_req: NextRequest) {
  const searchParams = _req.nextUrl.searchParams;
  const conversationId = searchParams.get("conversationId");

  if (!conversationId) {
    return NextResponse.json<ApiResponse>({
      success: false,
      message: "Conversation ID is required"
    }, { status: 400 });
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return NextResponse.json<ApiResponse>({
      success: false,
      message: "Unauthorized"
    }, { status: 401 });
  }

  try {
    // Verify the conversation exists and user has access
    const conversation = await ConversationActions.getById(conversationId, session.user.id);

    if (!conversation) {
      return NextResponse.json<ApiResponse>({
        success: false,
        message: "Conversation not found or you don't have access to it"
      }, { status: 404 });
    }

    // Fetch messages for this conversation
    const messages = await MessageActions.getAllForConversation(conversationId, session.user.id, {
      orderBy: "asc",
      limit: 100,
    });

    // Transform messages to match the expected format for the chat
   const transformedMessages = messages.map((msg) => ({
  id: msg.id,
  role: msg.role,
  parts: [
    {
      type: "text",
      text: msg.content,
    },
  ]
}));
    return NextResponse.json<ApiResponse<typeof transformedMessages>>({
      success: true,
      message: "Conversation messages fetched successfully",
      data: transformedMessages,
    });

  } catch (error) {
    console.error("Error fetching conversation messages:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      message: "Failed to fetch conversation messages"
    }, { status: 500 });
  }
}