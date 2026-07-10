import { useQuery } from "@tanstack/react-query";
import { conversationService } from "@/lib/services/conversation.service";
import type { Conversation } from "@/db/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

/**
 * React Query hook for fetching the authenticated user's conversations.
 * Uses the existing QueryClient / QueryProvider from lib/query/.
 * Do NOT add a custom QueryClient here — rely on the provider in layout.tsx.
 */
export function useConversations(userId:string) {
  const { data, isLoading, isError, error } = useQuery<Conversation[]>({
    queryKey: ["conversations"],
    queryFn: () => conversationService.getConversations(),
    // Inherits staleTime / gcTime from the global QueryClient (60s each)
    retry: 1,
    enabled:!!userId
  });

  return {
    conversations: data ?? [],
    isLoading,
    isError,
    error,
  };
}


/**
 * React Query hook for creating new conversations and deleting conversations.
 * Uses the existing QueryClient / QueryProvider from lib/query/.
 */
export function useNewConversation() {
  const queryClient = useQueryClient();

  const createMutation = useMutation<Conversation, Error, { userId: string; agentId?: string }>({
    mutationFn: ({ userId, agentId }) =>
      conversationService.createNewConversation(userId, agentId),
    onSuccess: () => {
      // Invalidate and refetch conversations list when a new conversation is created
      queryClient.invalidateQueries({ queryKey: ["conversations"] });

    },
    onError: (error) => {
      toast.error(error.message||"Failed to create new conversation")
      console.error("Error creating new conversation:", error);
    },
  });

  return {
    createNewConversation: createMutation.mutate,
    isCreating: createMutation.isPending,
    isSuccess: createMutation.isSuccess,
    isError: createMutation.isError,
    error: createMutation.error,
    createdConversation: createMutation.data,
  };
}
