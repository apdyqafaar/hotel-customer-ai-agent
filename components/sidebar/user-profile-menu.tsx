"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, Settings, LogOut, CreditCard, Crown } from "lucide-react";
import Link from "next/link";

interface UserProfile {
  name: string;
  email: string;
  avatarUrl?: string;
  level?: "basic" | "premium" | "vip";
}

interface UserProfileMenuProps {
  user: UserProfile;
  onSignOut?: () => void;
  className?: string;
}

export function UserProfileMenu({
  user,
  onSignOut,
  className,
}: UserProfileMenuProps) {
  const [open, setIsOpen]=React.useState(false)
  const getLevelIcon = () => {
    switch (user.level) {
      case "vip":
        return <Crown className="h-3 w-3 text-yellow-500" />;
      case "premium":
        return <CreditCard className="h-3 w-3 text-purple-500" />;
      default:
        return null;
    }
  };

  const getLevelLabel = () => {
    switch (user.level) {
      case "vip":
        return "VIP Member";
      case "premium":
        return "Premium";
      default:
        return "Free Plan";
    }
  };

  return (
    <div className={cn("flex items-center gap-3 p-3", className)}>
      <DropdownMenu >
        <DropdownMenuTrigger >
          <Button
          asChild
            variant="ghost"
            className="relative h-10 w-10 rounded-full p-0 hover:ring-2 hover:ring-primary/20 transition-all"
          >
            <Avatar size="default">
              <AvatarImage src={user.avatarUrl} alt={user.name} />
              <AvatarFallback className="bg-primary/10 text-primary font-medium">
                {user.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-72 p-2" align="end" sideOffset={8}>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{user.name}</p>
              <p className="text-xs leading-none text-muted-foreground">
                {user.email}
              </p>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem asChild>
            <Link
              href="/profile"
              className="flex items-center w-full cursor-pointer"
            >
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link
              href="/settings"
              className="flex items-center w-full cursor-pointer"
            >
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
            Account Status
          </div>

          <div className="flex items-center px-2 py-1.5">
            <div className="flex items-center gap-2">
              {getLevelIcon()}
              <span className="text-sm">{getLevelLabel()}</span>
            </div>
          </div>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={onSignOut}
            className="text-destructive focus:text-destructive cursor-pointer"
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>Sign Out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{user.name}</p>
        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
      </div>

      {user.level && (
        <div className="flex items-center gap-1">
          {getLevelIcon()}
          <span
            className={cn(
              "text-xs font-medium",
              user.level === "vip" && "text-yellow-600 dark:text-yellow-400",
              user.level === "premium" &&
                "text-purple-600 dark:text-purple-400",
              user.level === "basic" && "text-blue-600 dark:text-blue-400",
            )}
          >
            {getLevelLabel()}
          </span>
        </div>
      )}
    </div>
  );
}
