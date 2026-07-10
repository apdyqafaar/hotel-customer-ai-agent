"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useConversations } from "@/lib/hooks/use-conversations";
import { ConversationListItem } from "./conversation-list-item";
import { Skeleton } from "@/components/ui/skeleton";

export function ConversationList({userId}:{userId:string}) {
  const searchParams = useSearchParams();
  const selectedConversationId = searchParams.get("conversation");
  const { conversations, isLoading, isError, error } = useConversations(
    userId ?? ""
  );

  const [selectedConversationIdState, setSelectedConversationIdState] = useState<
    string | null
  >(selectedConversationId || null);

  // Update selected conversation state when URL params change
  useEffect(() => {
    setSelectedConversationIdState(searchParams.get("conversation") || null);
  }, [searchParams]);

  const handleSelectConversation = (conversationId: string) => {
    setSelectedConversationIdState(conversationId);
  };

  if (isLoading) {
    return (
      <div className="space-y-2 p-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-4 text-center text-sm text-destructive">
        <p>Error loading conversations</p>
        <p className="text-xs mt-1 text-muted-foreground">
          {error?.message || "Please try again later"}
        </p>
      </div>
    );
  }

  if (!conversations || conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <div className="size-12 rounded-full bg-muted/50 flex items-center justify-center mb-4">
          <span className="text-2xl">💬</span>
        </div>
        <h3 className="font-medium text-sm mb-1">No conversations yet</h3>
        <p className="text-xs text-muted-foreground max-w-[200px]">
          Start a new conversation to get help with your hotel needs
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0  overflow-y-auto space-y-1 p-2">
      {conversations.map((conversation) => (
        <ConversationListItem
          key={conversation.id}
          conversation={conversation}
          isSelected={selectedConversationIdState === conversation.id}
          onSelect={handleSelectConversation}
        />
      ))}
    </div>
  );
}