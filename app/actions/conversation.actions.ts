"use server";

import { ConversationActions } from "@/db/actions";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function getUserConversations({
  orderBy = "desc",
  limit = 50,
}: {
  orderBy?: "asc" | "desc";
  limit?: number;
}) {

  try {
      // 1. Always resolve session inside the action
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // 2. Hard guard
  if (!session?.user?.id) {
    return {
      conversations: [],
    };
  }

  // 3. Fetch using trusted userId from session only
  const result = await ConversationActions.getAllForUser(session.user.id, {
    orderBy,
    limit,
  });

  return result;
  } catch (error) {
    console.error("Error fetching user conversations:", error);
    return {
      conversations: [],
    };
  }
}
