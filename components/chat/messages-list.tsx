"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Streamdown } from "streamdown";
import { UIMessage } from "@ai-sdk/react";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Bot, Loader2, User } from "lucide-react";

import { ChatStatus } from "ai";
interface MessagesListProps {
  messages: UIMessage[];
   status: ChatStatus;
  className?: string;
 
}

export function MessagesList({ messages, className,status }: MessagesListProps) {
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);
  if (messages.length === 0) {
    return (
      <div className={cn("text-center text-muted-foreground py-8", className)}>
        No messages yet. Start the conversation!
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 py-6 mx-auto w-full max-w-4xl">
      {messages.map((message) => (
        <div
          key={message.id}
          className={cn(
            "flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300",
            message.role === "user" ? "justify-end" : "justify-start",
          )}
        >

          <div
            className={cn(
              "max-w-[75%] rounded-xl p-3",
              message.role === "assistant"
                ? "bg-muted"
                : "bg-primary/5 border border-primary/10",
            )}
          >
            {message.parts.map((part, index) => {
              if (part.type !== "text") return null;

              return (
                <div
                  key={index}
                  className="prose prose-sm dark:prose-invert max-w-none"
                >
                  {message.role === "assistant" ? (
                    <Streamdown animated caret="block">
                      {part.text}
                    </Streamdown>
                  ) : (
                    <p className="whitespace-pre-wrap">{part.text}</p>
                  )}
                </div>
              );
            })}
          </div>

          {message.role === "user" && (
            <Avatar className="size-9 top-4">
              <AvatarFallback>
                <User className="size-5" />
              </AvatarFallback>
            </Avatar>
          )}
        </div>
      ))}

     

      <div ref={messagesEndRef} />
    </div>
  );
}
