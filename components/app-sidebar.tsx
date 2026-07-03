"use server";
import { ConversationList } from "@/components/sidebar/conversation-list";
import { UserProfileMenu } from "@/components/sidebar/user-profile-menu";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { signOut } from "@/lib/auth-client";
import {
  CalendarDays,
  Hotel,
  Settings,
  Sparkles,
  User,
} from "lucide-react";
import Link from "next/link";
import { NewConversationButton } from "./sidebar/new-conversation-button";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Button } from "./ui/button";
import { GuestNotice } from "./sidebar/gustNotice";

/**
 * Sidebar Component — fetches conversations client-side or syncs them,
 * and renders user options (bookings, profile, settings) when authenticated.
 */
export default async function AppSidebar() {
  const session=await auth.api.getSession({headers:await headers()});

  return (
    <Sidebar>
      {/* HEADER */}
      <SidebarHeader className="space-y-4">
        {/* Brand Section */}
        <div className="flex items-center gap-3 px-2 pt-2">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
            <Hotel className="size-5 text-primary" />
          </div>

          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold">Dollo Hotel</span>
            <span className="text-xs text-muted-foreground">
              Customer AI Assistant
            </span>
          </div>
        </div>

        {/* AI Greeting / Info Card */}
        <Alert className="border-primary/20 bg-primary/5">
          <Sparkles className="h-4 w-4 text-primary" />
          <AlertTitle className="text-xs font-semibold">
            Your AI concierge is ready
          </AlertTitle>
          <AlertDescription className="text-xs text-muted-foreground">
            I can help you book rooms, answer questions, and manage your stay at
            Dollo Hotel.
          </AlertDescription>
        </Alert>

        {/* New Conversation Button */}
        <SidebarMenu>
          <SidebarMenuItem>
          <NewConversationButton userId={session?.user?.id}/>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* CONTENT */}
      <SidebarContent>

        {/* Conversation List */}
        {session?.user ? (
          <ConversationList />
        ):(
          <GuestNotice  />
        )}


        {/* Navigation links if logged in */}
        {session?.user && (
          <SidebarGroup className="mt-8">
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/chat/bookings">
                      <CalendarDays className="size-4 shrink-0 text-primary" />
                      <span className="font-medium text-sidebar-foreground">
                        View your bookings
                      </span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/chat/profile">
                      <User className="size-4 shrink-0 text-primary" />
                      <span className="font-medium text-sidebar-foreground">
                        Profile
                      </span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/chat/settings">
                      <Settings className="size-4 shrink-0 text-primary" />
                      <span className="font-medium text-sidebar-foreground">
                        Settings
                      </span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

      </SidebarContent>

      {/* FOOTER */}
      <SidebarFooter className="border-t border-sidebar-border bg-sidebar-accent/10">
        {session?.user ? (
          <UserProfileMenu
            user={{
              name:session?.user.name,
              email:session?.user.email,
              avatarUrl:session?.user.image || undefined,
              level: "basic",
            }}
          />
        ) : (
        <div className="p-3 text-center">
    <Link
      href="/auth/login"
      className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2 transition-colors"
    >
      Guest Mode · Sign in
    </Link>
  </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
