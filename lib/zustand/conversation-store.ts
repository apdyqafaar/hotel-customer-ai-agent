import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Conversation } from "@/db/schema";

interface ConversationState {
  conversations: Conversation[];
  // Actions
  setConversations: (conversations: Conversation[]) => void;
  addConversation: (conversation: Conversation) => void;
  removeConversation: (id: string) => void;
  clearConversations: () => void;
}

/**
 * Zustand store for offline/fallback conversation cache.
 * Primary source is always the API; this store is the fallback layer.
 * Persisted to localStorage under the key "conversation-store".
 */
export const useConversationStore = create<ConversationState>()(
  persist(
    (set) => ({
      conversations: [],

      setConversations: (conversations) => set({ conversations }),

      addConversation: (conversation) =>
        set((state) => ({
          conversations: [conversation, ...state.conversations],
        })),

      removeConversation: (id) =>
        set((state) => ({
          conversations: state.conversations.filter((c) => c.id !== id),
        })),

      clearConversations: () => set({ conversations: [] }),
    }),
    {
      name: "conversation-store",
    },
  ),
);
