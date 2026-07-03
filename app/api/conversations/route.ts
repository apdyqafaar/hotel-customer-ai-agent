import { type NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { ConversationActions } from "@/db/actions";
import type { ApiResponse } from "@/lib/api/client";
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
