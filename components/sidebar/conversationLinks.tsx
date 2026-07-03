// conversation-link.tsx
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { SidebarMenuButton } from "@/components/ui/sidebar";

export function ConversationLink({
  id,
  title,
}: {
  id: string;
  title: string | null;
}) {
  const pathname = usePathname();
  const isActive = pathname === `/chat/${id}`;

  return (
    <SidebarMenuButton
      asChild
      isActive={isActive}
      className={isActive ? "bg-primary/30 text-primary" : ""}
    >
      <Link href={`/chat/${id}`}>
        <MessageSquare className="size-4 shrink-0" />
        <span className="truncate">{title ?? "Untitled conversation"}</span>
      </Link>
    </SidebarMenuButton>
  );
}