"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, UIMessage } from "ai";
import { useState } from "react";
import { MessagesList } from "@/components/chat/messages-list";
import { MessageForm } from "@/components/chat/message-form";
import { useParams } from "next/navigation";
import { useChatMessages } from "@/lib/hooks/use-chat-messages";

export default function ChatArea({initialMessages}:{initialMessages:UIMessage[]}) {
const params = useParams<{ id: string }>();
  const id = params.id;

  // states
    const [input, setInput] = useState("");

  // use chat ai sdk frw
  const { messages, sendMessage, status, } = useChat({
    id:"v-1",
    messages: initialMessages ,
    transport: new DefaultChatTransport({
      api: "/api/chat",
     prepareSendMessagesRequest({messages, id}) {
        return {
          body: {
            message: messages[messages.length - 1],
            messages,
            conver_id:params.id,
            id
          },
        };
      },
      
    }),
  });

  console.log("messages", messages);
 
  const handleSubmit = () => {
    if(!input.trim()) return;
    sendMessage({ text: input.trim() });
    setInput("");
  };


  
  return (
    <div className="flex flex-col w-full  px-4 md:px-5 py-24  stretch">
      <MessagesList messages={messages} status={status} className="mb-24" />
      <div className="fixed bottom-0 left-0 right-0 w-full  p-4">
        <div className=" flex items-center justify-center">
          <MessageForm
            status={status}
            onSubmit={handleSubmit}
            value={input}
            onChange={setInput}
            placeholder="Say something..."
            className="w-full max-w-2xl md:ml-20"
          />
        </div>
      </div>
    </div>
  );
}
