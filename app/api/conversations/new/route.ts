import { type NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { ConversationActions } from "@/db/actions";
import type { ApiResponse } from "@/lib/api/client";
import type { Conversation } from "@/db/schema";

export async function POST(req: NextRequest) {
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

    // 2. Parse the request body
    const body = await req.json();
    
    // Extract agentId from the body, fallback to "cohera-mini" if not provided
    const agentId = body.agentId || "cohera-mini";

    // 3. Create the new conversation in the database
    // We use session.user properties here so a user can never forge a request 
    // to create a conversation under someone else's ID.
    const newConversation = await ConversationActions.create(
      session.user.id,
      agentId,
      session.user.email
    );

    // 4. Return success response
    return NextResponse.json<ApiResponse<Conversation>>(
      {
        success: true,
        message: "Conversation created successfully",
        data: newConversation[0],
      },
      { status: 201 } // 201 Status Code = "Created"
    );

  } catch (error) {
    console.error("Error creating conversation:", error);
    
    // Return a clean error to the frontend if the DB fails
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Failed to create conversation" },
      { status: 500 }
    );
  }
}