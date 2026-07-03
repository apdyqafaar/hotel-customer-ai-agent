"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertCircle, Loader2, Send, Sparkles } from "lucide-react";
import { Textarea } from "../ui/textarea";
import { ShimmerButton } from "../ui/shimmer-button";
import { RainbowButton } from "../ui/rainbow-button";
import { ChatStatus } from "ai";
interface MessageFormProps {
  onSubmit: () => void;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  status: ChatStatus;
}

export function MessageForm({
  onSubmit,
  value,
  onChange,
  placeholder = "Say something...",
  className,
  disabled = false,
  status,
}: MessageFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() && !disabled) {
      onSubmit();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "group flex items-end gap-2",
        "rounded-3xl border border-border/50",
        "bg-background/70 backdrop-blur-2xl",
        "p-2",
        "shadow-lg transition-all duration-300",
        "focus-within:border-primary/50",
        "focus-within:shadow-xl",
        "focus-within:shadow-primary/10",
        "focus-within:scale-[1.01]",
        className,
      )}
    >
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={1}
        className="
          min-h-[48px]
          max-h-40
          flex-1
          resize-none
          overflow-y-auto
          border-0
          bg-transparent
          p-2
          shadow-none
          transition-all
          duration-300
          focus-visible:ring-0
          focus-visible:outline-none
          placeholder:text-muted-foreground/70
        "
      />
      <RainbowButton
        type="submit"
        disabled={
          !value.trim() ||
          disabled ||
          status === "submitted" ||
          status === "streaming"
        }
        className="
    h-11
    w-11
    rounded-2xl
    transition-all
    duration-300
    hover:scale-105
    active:scale-95
  "
      >
        {status === "submitted" ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : status === "streaming" ? (
          <>
            <div className="flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-current animate-bounce opacity-70"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </>
        ) : status === "error" ? (
          <AlertCircle className="h-5 w-5 text-destructive" />
        ) : (
          <Send className="h-5 w-5" />
        )}
      </RainbowButton>
    </form>
  );
}

function TypingDots() {
  return (
    <div className="flex items-end gap-1">
      <span className="h-2 w-2 rounded-full  animate-bounce [animation-delay:-0.3s]" />
      <span className="h-2 w-2 rounded-full  animate-bounce [animation-delay:-0.15s]" />
      <span className="h-2 w-2 rounded-full  animate-bounce" />
    </div>
  );
}
