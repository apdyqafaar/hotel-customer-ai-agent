// guest-notice.tsx (or inline in the same file)
import { Sparkles, MessageSquareOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function GuestNotice() {
  return (
    <div className="mx-3 my-4 rounded-xl border border-sidebar-border/50 bg-sidebar-accent/30 backdrop-blur-sm p-4 space-y-3">
      <div className="flex items-center gap-2">
        <div className="rounded-full bg-primary/10 p-1.5">
          <MessageSquareOff className="size-3.5 text-primary" />
        </div>
        <p className="text-xs font-medium text-sidebar-foreground">
          Your chats aren't being saved
        </p>
      </div>

      <p className="text-xs text-sidebar-foreground/60 leading-relaxed">
        You're chatting as a guest, so this conversation disappears when you leave.
        Log in and Dalla will remember your bookings, preferences, and past chats —
        like a concierge who actually knows you.
      </p>

      <Button asChild size="sm" className="w-full gap-1.5">
        <Link href="/auth/login">
          <Sparkles className="size-3.5" />
          Log in to unlock more
        </Link>
      </Button>
    </div>
  );
}