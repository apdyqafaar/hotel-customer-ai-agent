import { type NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { ConversationActions } from "@/db/actions";
import type { ApiResponse } from "@/lib/api/client";
import type { Conversation } from "@/db/schema";

export async function PATCH(request: NextRequest) {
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
    const { conversationId, title } = await request.json();

    if (!conversationId) {
      return NextResponse.json<ApiResponse>({
        success: false,
        message: "Conversation ID is required"
      }, { status: 400 });
    }

    // Update the conversation
    const updatedConversation = await ConversationActions.update(
      conversationId,
      session.user.id,
      { title }
    );

    if (!updatedConversation) {
      return NextResponse.json<ApiResponse>({
        success: false,
        message: "Conversation not found or you don't have permission to edit it"
      }, { status: 404 });
    }

    return NextResponse.json<ApiResponse<Conversation>>({
      success: true,
      message: "Conversation updated successfully",
      data: updatedConversation,
    }));

  } catch (error) {
    console.error("Error updating conversation:", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      message: "Failed to update conversation"
    }, { status: 500 });
  }
}