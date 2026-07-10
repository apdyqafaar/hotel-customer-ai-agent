import { type NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { bookings, bookingRooms, rooms, hotels } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";
import type { ApiResponse } from "@/lib/api/client";

export async function GET(req: NextRequest) {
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

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.toLowerCase() || "";
    const checkInDateFilter = searchParams.get("checkInDate") || ""; // YYYY-MM-DD format

    // Query with Drizzle joining bookings, bookingRooms, rooms, and hotels
    const dbResults = await db
      .select({
        booking: bookings,
        bookingRoom: bookingRooms,
        room: rooms,
        hotel: hotels,
      })
      .from(bookings)
      .leftJoin(bookingRooms, eq(bookingRooms.bookingId, bookings.id))
      .leftJoin(rooms, eq(rooms.id, bookingRooms.roomId))
      .leftJoin(hotels, eq(hotels.id, rooms.hotelId))
      .where(eq(bookings.userId, session.user.id))
      .orderBy(desc(bookings.createdAt));

    // Group the joined rows by booking ID
    const bookingsMap = new Map<string, any>();

    for (const row of dbResults) {
      const { booking, bookingRoom, room, hotel } = row;
      if (!booking) continue;

      if (!bookingsMap.has(booking.id)) {
        bookingsMap.set(booking.id, {
          ...booking,
          rooms: [],
          hotel: hotel || null,
        });
      }

      const current = bookingsMap.get(booking.id);

      if (bookingRoom && room) {
        current.rooms.push({
          id: room.id,
          roomNumber: room.roomNumber,
          type: room.type,
          pricePerNight: bookingRoom.pricePerNight,
        });
      }
    }

    let finalBookings = Array.from(bookingsMap.values());

    // Apply Filters (in-memory for maximum flexibility and accuracy of joined entities)
    if (search) {
      finalBookings = finalBookings.filter((b) => {
        const hotelName = b.hotel?.name?.toLowerCase() || "";
        const hotelCity = b.hotel?.city?.toLowerCase() || "";
        const fullName = b.fullName?.toLowerCase() || "";
        const email = b.email?.toLowerCase() || "";
        const status = b.status?.toLowerCase() || "";
        const roomNumbers = b.rooms.map((r: any) => r.roomNumber.toLowerCase()).join(" ");
        const roomTypes = b.rooms.map((r: any) => r.type.toLowerCase()).join(" ");

        return (
          hotelName.includes(search) ||
          hotelCity.includes(search) ||
          fullName.includes(search) ||
          email.includes(search) ||
          status.includes(search) ||
          roomNumbers.includes(search) ||
          roomTypes.includes(search)
        );
      });
    }

    if (checkInDateFilter) {
      finalBookings = finalBookings.filter((b) => {
        const bookingCheckIn = new Date(b.checkInDate)
          .toISOString()
          .split("T")[0];
        return bookingCheckIn === checkInDateFilter;
      });
    }

    return NextResponse.json<ApiResponse<any[]>>({
      success: true,
      message: "Bookings fetched successfully",
      data: finalBookings,
    });
  } catch (error: any) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: error.message || "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}
