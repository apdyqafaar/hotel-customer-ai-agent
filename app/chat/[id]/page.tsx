"use client";
import { useParams, useRouter } from "next/navigation";
import { useChatMessages } from "@/lib/hooks/use-chat-messages";
import ChatAre from "@/components/chat/chatArea";
import { toast } from "sonner";
import { AiCoreLoader } from "@/components/ui/ai-core-loader";

export default function Chat() {
const params = useParams<{ id: string }>();
  const id = params.id==="gust" ? null : params.id;
    // Use the new hook to fetch conversation messages
    const router = useRouter();
  const { messages: initialMessages, isLoading, isError, error } = useChatMessages(id);
 
  
    // Show loading state
  if (isLoading) {
    return (
         <div className="flex items-center gap-2 justify-center h-full p-8 text-muted-foreground">
      <AiCoreLoader size={16} />
      <span className="text-sm">Initializing conversation...</span>
    </div>
    );
  }

  // Show error state
  if (isError || error) {
    

    toast.warning(`Your conversation will not be saved`, {description: "Please login to continue to save your conversation", duration: 5000, action: { label: "Login", onClick: () => { window.location.href = "/auth/login"; } }});

    if(id!==null){
      router.push("/chat/gust");
    }
  }


  
  return (
    <ChatAre initialMessages={initialMessages}/>
  );
}
