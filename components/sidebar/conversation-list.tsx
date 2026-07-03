import { Suspense } from "react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { MessagesSquare } from "lucide-react";
import { getUserConversations } from "@/app/actions/conversation.actions";
import { ConversationLink } from "./conversationLinks";

export function ConversationList() {
  return (
    <Suspense fallback={<ConversationListSkeleton />}>
      <ConversationListContent />
    </Suspense>
  );
}

async function ConversationListContent() {
  const {conversations} = await getUserConversations({});

  if (!conversations || conversations.length === 0) {
    return <EmptyState />;
  }

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Conversations</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {conversations.map((conversation) => (
            <SidebarMenuItem key={conversation.id}>
              <ConversationLink
                id={conversation.id}
                title={conversation.title}
              />
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function ConversationListSkeleton() {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Conversations</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {Array.from({ length: 5 }).map((_, i) => (
            <SidebarMenuItem key={i}>
              <div className="flex items-center gap-2 px-2 py-1.5">
                <div className="size-4 rounded bg-sidebar-accent animate-pulse" />
                <div className="h-3 flex-1 rounded bg-sidebar-accent animate-pulse" />
              </div>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
      <div className="animate-pulse rounded-full bg-sidebar-accent p-3">
        <MessagesSquare className="size-6 text-sidebar-accent-foreground/60" />
      </div>

      <div className="space-y-1">
        <p className="text-sm font-medium text-sidebar-foreground">
          No conversations yet
        </p>
        <p className="text-xs text-sidebar-foreground/50 leading-relaxed">
          Start chatting with the Customer AI Agent
        </p>
      </div>
    </div>
  );
}