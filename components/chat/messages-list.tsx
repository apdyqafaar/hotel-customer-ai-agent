"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Streamdown } from "streamdown";
import { UIMessage } from "@ai-sdk/react";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Bot, Loader2, User } from "lucide-react";
import { ShineBorder } from "../ui/shine-border";
interface MessagesListProps {
  messages: UIMessage[];
  className?: string;
}

export function MessagesList({ messages, className }: MessagesListProps) {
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
          {message.role === "assistant" && (
            <Avatar className="size-9">
              <AvatarFallback>
                <Bot className="size-5" />
              </AvatarFallback>
            </Avatar>
          )}

          <div
            className={cn(
              "max-w-[75%] rounded-2xl px-4 py-3",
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
            <Avatar className="size-9">
              <AvatarFallback>
                <User className="size-5" />
              </AvatarFallback>
            </Avatar>
          )}
        </div>
      ))}

      {(status === "submitted" || status === "streaming") && (
        <div className="flex gap-3 animate-in fade-in">
          <Avatar className="size-9 ">
            <AvatarFallback className="size-9 relative overflow-hidden">
              <ShineBorder shineColor="white" />
              <Bot className="size-5" />
            </AvatarFallback>
          </Avatar>

          <div className="rounded-2xl bg-muted px-4 py-3">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              <span className="text-sm">AI is thinking...</span>
            </div>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
}
