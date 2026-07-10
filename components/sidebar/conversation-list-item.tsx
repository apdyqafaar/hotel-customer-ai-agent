import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { useConversationDelete } from "@/lib/hooks/use-conversation-delete";
import type { Conversation } from "@/db/schema";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical, Trash2, Edit } from "lucide-react";

interface ConversationListItemProps {
  conversation: Conversation;
  isSelected: boolean;
  onSelect: (conversationId: string) => void;
}

export function ConversationListItem({
  conversation,
  isSelected,
  onSelect,
}: ConversationListItemProps) {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { deleteConversation, isDeleting } = useConversationDelete();
  const [isDeletingItem, setIsDeletingItem] = useState(false);

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffInDays = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffInDays === 0) {
      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (diffInDays < 7) {
      return date.toLocaleDateString("en-US", { weekday: "short" });
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };
  const isCurrentConversation = params.id === conversation.id;
  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDeletingItem(true);

  

    try {
      await deleteConversation({
        conversationId: conversation.id,
      });

      // If the deleted conversation is currently being viewed, navigate away
      if (isCurrentConversation) {
        router.push("/chat");
      }
    } catch (error) {
      console.error("Failed to delete conversation:", error);
    } finally {
      setIsDeletingItem(false);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    // TODO: Implement edit functionality
    console.log("Edit conversation:", conversation.id);
  };

  const handleClick = () => {
    onSelect(conversation.id);
    router.push(`/chat/${conversation.id}`);
  };

  return (
    <div
      className={cn(
        "group flex items-center justify-between rounded-lg px-3 py-2 cursor-pointer transition-colors",
        isCurrentConversation
          ? "bg-accent text-accent-foreground shadow-sm"
          : "hover:bg-muted/50 text-sidebar-foreground",
      )}
      onClick={handleClick}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium truncate">
            {conversation.title}
          </span>
          {isDeletingItem && (
            <div className="h-3 w-3 rounded-full border-2 border-muted-foreground border-t-transparent animate-spin" />
          )}
        </div>
        <div className="text-xs text-muted-foreground mt-0.5">
          {formatDate(new Date(conversation.updatedAt))}
        </div>
      </div>

      <div className="flex items-center gap-1 ml-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreVertical className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleEdit}>
              <Edit className="mr-2 h-3.5 w-3.5" />
              <span>Rename</span>
            </DropdownMenuItem>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                  <span>Delete</span>
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Conversation</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this conversation? This action
                    cannot be undone. The conversation will be permanently deleted.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    disabled={isDeletingItem || isDeleting}
                  >
                    {isDeletingItem || isDeleting ? "Deleting..." : "Delete"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}