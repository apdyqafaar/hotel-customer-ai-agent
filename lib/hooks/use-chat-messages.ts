import { useQuery } from "@tanstack/react-query";
import { chatMessageService } from "@/lib/services/chat-message.service";
import { UIMessage } from "ai";

/**
 * React Query hook for fetching initial messages for a specific conversation.
 * Uses the existing QueryClient / QueryProvider from lib/query/.
 */
export function useChatMessages(conversationId: string | null) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["chat-messages", conversationId],
    queryFn: () => chatMessageService.getConversationMessages(conversationId!),
    enabled: !!conversationId,
    retry: 3,

    staleTime: 10 * 1000,      // fresh for 10 seconds
    gcTime: 5 * 60 * 1000,      // keep cache for 5 minutes

    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    refetchOnMount: true,
  });

  return {
    messages: data ?? [],
    isLoading,
    isError,
    error,
  };
}