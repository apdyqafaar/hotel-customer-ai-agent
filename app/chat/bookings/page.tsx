"use client";

import { motion } from "framer-motion";
import { CalendarRange } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

export default function BookingsPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg"
      >
        <Card className="border border-primary/20 bg-background/50 backdrop-blur-md shadow-2xl relative overflow-hidden">
          {/* Animated glowing border accent */}
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-primary via-purple-500 to-pink-500" />
          <CardHeader className="text-center pt-8">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 mb-4">
              <CalendarRange className="size-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
              My Bookings
            </CardTitle>
            <CardDescription className="text-muted-foreground mt-2">
              Review and manage your hotel reservations at Dollo Hotel.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center pb-8">
            <p className="text-sm text-muted-foreground leading-relaxed">
              This page will be configured later to display your active and past
              hotel room bookings, check-in statuses, and receipt summaries.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
