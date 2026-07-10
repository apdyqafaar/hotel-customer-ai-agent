import { useMutation, useQueryClient } from "@tanstack/react-query";
import { conversationService } from "@/lib/services/conversation.service";
import { toast } from "sonner";

/**
 * React Query hook for deleting a conversation.
 * Uses the existing QueryClient / QueryProvider from lib/query/.
 * Invalidates the conversations list after successful deletion.
 */
export function useConversationDelete() {
  const queryClient = useQueryClient();

  const mutation = useMutation<void, Error, { conversationId: string }>({
    mutationFn: ({ conversationId }) => conversationService.deleteConversation(conversationId),
    onSuccess: () => {
      // Invalidate and refetch conversations list when a conversation is deleted
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      toast.success("Conversation deleted successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete conversation");
      console.error("Error deleting conversation:", error);
    },
  });

  return {
    deleteConversation: mutation.mutate,
    isDeleting: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
  };
}