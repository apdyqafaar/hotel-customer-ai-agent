import { type NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import type { ApiResponse } from "@/lib/api/client";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { bookingId } = await req.json();

    if (!bookingId) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Booking ID is required" },
        { status: 400 }
      );
    }

    // Check if booking exists and belongs to the user
    const [existingBooking] = await db
      .select()
      .from(bookings)
      .where(and(eq(bookings.id, bookingId), eq(bookings.userId, session.user.id)));

    if (!existingBooking) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Booking not found or access denied" },
        { status: 404 }
      );
    }

    if (existingBooking.status === "cancelled") {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Booking is already cancelled" },
        { status: 400 }
      );
    }

    // Update status to cancelled
    await db
      .update(bookings)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(eq(bookings.id, bookingId));

    return NextResponse.json<ApiResponse<null>>({
      success: true,
      message: "Booking cancelled successfully",
    });
  } catch (error: any) {
    console.error("Error cancelling booking:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: error.message || "Failed to cancel booking" },
      { status: 500 }
    );
  }
}
