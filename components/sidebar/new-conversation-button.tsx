"use client"; // Required since we are using useRouter and hooks

import { useRouter } from "next/navigation";
import { MessageSquarePlus } from "lucide-react";
// Update these import paths to match your actual folder structure!
import { RainbowButton } from "@/components/ui/rainbow-button"; 
import { useNewConversation } from "@/lib/hooks/use-conversations";

interface NewConversationButtonProps {
  userId: string | undefined;
}

export function NewConversationButton({ userId }: NewConversationButtonProps) {
  const router = useRouter();
  const { createNewConversation, isCreating } = useNewConversation();

  return (
    <RainbowButton
      variant="outline"
      className="w-full py-3"
      // Disable the button if it's currently loading OR if the user isn't loaded yet
      disabled={isCreating || !userId} 
      onClick={() => {
        if (!userId) return;

        createNewConversation(
          { userId },
          {
            onSuccess: (newChat) => {
              // Navigate to the newly created chat
              router.push(`/chat/${newChat.id}`);
            },
          }
        );
      }}
    >
      <div className="flex items-center justify-center space-x-3 w-full cursor-pointer">
        <MessageSquarePlus className="size-5" />
        <span className="font-semibold">
          {isCreating ? "Creating..." : "New conversation"}
        </span>
      </div>
    </RainbowButton>
  );
}