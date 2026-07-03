"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast, Toaster } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  getUserSettingsAction,
  updateContextPermissionAction,
} from "@/app/actions/user.actions";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { ShieldCheck, UserCog, KeyRound, Sparkles } from "lucide-react";

// Premium Custom Animated Switch Component using framer-motion
interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}

function Switch({ checked, onCheckedChange, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onCheckedChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
        checked ? "bg-primary" : "bg-muted-foreground/30"
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-background shadow ring-0"
        style={{ originX: 0.5 }}
      />
    </button>
  );
}

export default function SettingsPage() {
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const [loading, setLoading] = useState(true);
  const [savingName, setSavingName] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [savingPermission, setSavingPermission] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [allowContextFetch, setAllowContextFetch] = useState(true);

  // Load settings on mount
  useEffect(() => {
    async function loadSettings() {
      if (sessionLoading) return;
      if (!session?.user) {
        setLoading(false);
        return;
      }

      try {
        const settings = await getUserSettingsAction();
        if (settings) {
          setName(settings.name);
          setEmail(settings.email);
          setAllowContextFetch(settings.allowContextFetch);
        }
      } catch (err) {
        console.error("Failed to load user settings:", err);
        toast.error("Failed to load user settings.");
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, [session, sessionLoading]);

  // Handle Name update
  const handleNameUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }

    setSavingName(true);
    try {
      const { error } = await authClient.updateUser({ name });
      if (error) {
        toast.error(error.message || "Failed to update profile name.");
      } else {
        toast.success("Name updated successfully!");
      }
    } catch (err) {
      toast.error("An error occurred while updating profile name.");
    } finally {
      setSavingName(false);
    }
  };

  // Handle Password update
  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long.");
      return;
    }

    setSavingPassword(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
      });

      if (error) {
        toast.error(
          error.message ||
            "Failed to change password. Make sure current password is correct.",
        );
      } else {
        toast.success("Password changed successfully!");
        setCurrentPassword("");
        setNewPassword("");
      }
    } catch (err) {
      toast.error("An error occurred while changing password.");
    } finally {
      setSavingPassword(false);
    }
  };

  // Handle Permission Toggle
  const handlePermissionToggle = async (checked: boolean) => {
    setSavingPermission(true);
    // Optimistic UI update
    setAllowContextFetch(checked);
    try {
      const res = await updateContextPermissionAction(checked);
      if (res?.success) {
        toast.success(
          checked
            ? "AI Context Access granted. The assistant can fetch your room bookings."
            : "AI Context Access restricted. The assistant is blocked from your account context.",
        );
      } else {
        // Rollback
        setAllowContextFetch(!checked);
        toast.error("Failed to update context permission.");
      }
    } catch (err) {
      // Rollback
      setAllowContextFetch(!checked);
      toast.error("An error occurred while updating permission.");
    } finally {
      setSavingPermission(false);
    }
  };

  if (sessionLoading || loading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8 text-primary" />
          <p className="text-sm text-muted-foreground animate-pulse">
            Loading settings...
          </p>
        </div>
      </div>
    );
  }

  // if (!session?.user) {
  //   return (
  //     <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
  //       <motion.div
  //         initial={{ opacity: 0, scale: 0.95 }}
  //         animate={{ opacity: 1, scale: 1 }}
  //         transition={{ duration: 0.4 }}
  //         className="w-full max-w-md"
  //       >
  //         <Card className="border-destructive/30 bg-destructive/5 text-center p-6">
  //           <CardHeader>
  //             <CardTitle className="text-xl font-semibold text-destructive">
  //               Not Authenticated
  //             </CardTitle>
  //             <CardDescription>
  //               You must be signed in to configure settings.
  //             </CardDescription>
  //           </CardHeader>
  //           <CardContent>
  //             <p className="text-sm text-muted-foreground">
  //               Please sign in to view and change your account preferences,
  //               name, password, or context sharing permissions.
  //             </p>
  //           </CardContent>
  //         </Card>
  //       </motion.div>
  //     </div>
  //   );
  // }

  // Fade-in animations container
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 300, damping: 24 },
    },
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 md:py-16">
      <Toaster position="top-right" theme="dark" closeButton />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent inline-block">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your account profile details, security credentials, and AI
          assistant permissions.
        </p>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-8"
      >
        {/* Profile Card */}
        <motion.div variants={itemVariants}>
          <Card className="border border-primary/10 bg-card/40 backdrop-blur-md shadow-lg overflow-hidden">
            <CardHeader className="flex flex-row items-center gap-4 bg-primary/5 pb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <UserCog className="size-5" />
              </div>
              <div>
                <CardTitle className="text-lg">Profile Information</CardTitle>
                <CardDescription>
                  Update your display name and view account details.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleNameUpdate} className="space-y-4">
                <div className="grid gap-2">
                  <label
                    htmlFor="email"
                    className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                  >
                    Email Address
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    disabled
                    className="bg-muted/40 cursor-not-allowed border-muted rounded-0"
                  />
                  <span className="text-[10px] text-muted-foreground">
                    Your account email cannot be changed.
                  </span>
                </div>

                <div className="grid gap-2">
                  <label
                    htmlFor="name"
                    className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                  >
                    Display Name
                  </label>
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    required
                    className="border-primary/20 focus:border-primary/50  rounded-sm"
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={savingName}
                    className="min-w-[120px]"
                  >
                    {savingName ? (
                      <Spinner className="mr-2 h-4 w-4" />
                    ) : (
                      "Save Name"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Security / Password Card */}
        <motion.div variants={itemVariants}>
          <Card className="border border-primary/10 bg-card/40 backdrop-blur-md shadow-lg overflow-hidden">
            <CardHeader className="flex flex-row items-center gap-4 bg-primary/5 pb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <KeyRound className="size-5" />
              </div>
              <div>
                <CardTitle className="text-lg">Security & Password</CardTitle>
                <CardDescription>
                  Change your account password to keep your credentials secure.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handlePasswordUpdate} className="space-y-4">
                <div className="grid gap-2">
                  <label
                    htmlFor="current"
                    className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                  >
                    Current Password
                  </label>
                  <Input
                    id="current"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="border-primary/20 focus:border-primary/50 rounded-sm"
                  />
                </div>

                <div className="grid gap-2">
                  <label
                    htmlFor="new"
                    className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                  >
                    New Password
                  </label>
                  <Input
                    id="new"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    required
                    className="border-primary/20 focus:border-primary/50 rounded-sm"
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={savingPassword}
                    variant="outline"
                    className="min-w-[150px]"
                  >
                    {savingPassword ? (
                      <Spinner className="mr-2 h-4 w-4" />
                    ) : (
                      "Change Password"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Model Context Permissions Card */}
        <motion.div variants={itemVariants}>
          <Card className="border border-primary/10 bg-card/40 backdrop-blur-md shadow-lg overflow-hidden relative">
            <div className="absolute top-0 right-0 p-3">
              <Sparkles className="size-4 text-primary animate-pulse" />
            </div>

            <CardHeader className="flex flex-row items-center gap-4 bg-primary/5 pb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <CardTitle className="text-lg">
                  AI Assistant Permissions
                </CardTitle>
                <CardDescription>
                  Configure what data the AI concierge is allowed to access.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-start justify-between gap-4 p-4 rounded-xl border border-primary/5 bg-primary/5 backdrop-blur-sm">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-foreground">
                    Allow the model to fetch your context
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed max-w-xl">
                    When active, the AI concierge can read your profile, room
                    booking history, and active reservations to automatically
                    recognize you, help you book or edit stays, and offer
                    personalized room recommendations. Disabling this blocks the
                    AI model from accessing any of your session metadata or
                    bookings.
                  </p>
                </div>
                <div className="flex items-center h-full pt-1">
                  <Switch
                    checked={allowContextFetch}
                    onCheckedChange={handlePermissionToggle}
                    disabled={savingPermission}
                  />
                </div>
              </div>

              <div className="text-[10px] text-muted-foreground/60 flex items-center gap-1.5 px-1">
                <span>🛡️</span>
                <span>
                  Your preferences are stored securely. You can revoke AI
                  context access at any time.
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}
