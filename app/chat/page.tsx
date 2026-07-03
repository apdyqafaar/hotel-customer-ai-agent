// app/chat/page.tsx
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth"; // your betterauth instance
import { Spinner } from "@/components/ui/spinner";
import { getUserConversations } from "../actions/conversation.actions";

export default async function ChatIndexPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect(`/chat/guest`);
    return
  }

  const {conversations} = await getUserConversations({});

  if (conversations && conversations.length > 0) {
    redirect(`/chat/${conversations[0].id}`);
  }else{
    redirect(`/chat/guest`);
  }

  // No conversations yet — show a start-chat state instead of redirecting nowhere
    return <>
    <div>
      <Spinner/>
    </div>
  </>
}