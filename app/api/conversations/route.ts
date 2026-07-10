import { type NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { ConversationActions } from "@/db/actions";
import type { ApiResponse } from "@/lib/api/client";

export async function DELETE(req: NextRequest) {
  try {
    // 1. Verify Authentication
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Get the request body to extract conversationId
    const body = await req.json();
    const { conversationId } = body;

    if (!conversationId) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Conversation ID is required" },
        { status: 400 }
      );
    }

    // 3. Delete the conversation (authorization is handled inside ConversationActions.delete)
    const success = await ConversationActions.delete(conversationId, session.user.id);

    if (!success) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Conversation not found or you don't have permission to delete it" },
        { status: 404 }
      );
    }

    // 4. Return success response
    return NextResponse.json<ApiResponse<null>>(
      {
        success: true,
        message: "Conversation deleted successfully",
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error deleting conversation:", error);

    return NextResponse.json<ApiResponse>(
      { success: false, message: "Failed to delete conversation" },
      { status: 500 }
    );
  }
}
import type { Conversation } from "@/db/schema";

export async function GET(_req: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  const { conversations } = await ConversationActions.getAllForUser(
    session.user.id,
    { orderBy: "desc", limit: 50 },
  );

  if(session?.user && conversations.length===0){
    const conversation=await ConversationActions.create(session?.user?.id, "cohera-mini",session?.user?.email)
      return NextResponse.json<ApiResponse<Conversation[]>>({
    success: true,
    message: "Conversations fetched successfully",
    data: conversation,
  });
  }

  return NextResponse.json<ApiResponse<Conversation[]>>({
    success: true,
    message: "Conversations fetched successfully",
    data: conversations,
  });
}
