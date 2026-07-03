import "dotenv/config";

import { db } from "../db";
import { user } from "../db/schema";
import { get_user_recent_conversations, get_conversation_messages } from "../lib/agents/tools/conversation.tool";

async function main() {
  console.log("Starting tool verification script...");

  // 1. Find a user in the database
  const users = await db.select().from(user).limit(1);
  if (users.length === 0) {
    console.log("No users found in the database. Cannot run verification.");
    return;
  }

  const testUser = users[0];
  console.log(`Found test user: ${testUser.name} (ID: ${testUser.id})`);

  // 2. Call get_user_recent_conversations tool
  console.log("\n--- Testing get_user_recent_conversations ---");
  const conversationsResult = await get_user_recent_conversations.execute({
    userId: testUser.id,
  });

  console.log("Result:", JSON.stringify(conversationsResult, null, 2));

  if (!conversationsResult.success || !conversationsResult.conversations || conversationsResult.conversations.length === 0) {
    console.log("No recent conversations found for this user. Cannot test get_conversation_messages.");
    return;
  }

  // 3. Call get_conversation_messages tool with the first conversation ID
  const testConversation = conversationsResult.conversations[0];
  console.log(`\n--- Testing get_conversation_messages for conversation ID: ${testConversation.id} ("${testConversation.title}") ---`);
  
  const messagesResult = await get_conversation_messages.execute({
    userId: testUser.id,
    conversationId: testConversation.id,
  });

  console.log("Result:", JSON.stringify(messagesResult, null, 2));
}

main().catch((err) => {
  console.error("Test execution failed:", err);
});
