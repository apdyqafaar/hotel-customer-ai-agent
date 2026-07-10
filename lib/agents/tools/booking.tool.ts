import { tool } from "ai";
import { and, eq, gt, inArray, lt } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { bookingRooms, bookings, rooms, user } from "@/db/schema";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { parseDateTime } from "@/lib/helpers/agent.helper";
import { generateId } from "@/lib/helpers/generate-unique-id";

export const verify_user = tool({
  description:
    "Identifies and verifies the currently authenticated user. Use this tool whenever you need to determine whether a customer is logged in, identify the current user, or confirm they are authorized to perform booking operations. Call this tool before creating, viewing, editing, or canceling bookings, or whenever the authentication state is unknown. Returns the authenticated user (if any) and whether the user is valid and authorized.",
  inputSchema: z.object({
  }),
  execute: async () => {
    console.log("called verify_user....");
    try {
      const sessionUser = await auth.api.getSession({
        headers: await headers(),
      });

      if (!sessionUser) {
        return {
          authenticated: false,
          message: `User has no session`,
        };
      }

      return {
        authenticated: true,
        message: "User has session verified successfully.",
        user: sessionUser.user,
      };
    } catch (error: any) {
         console.log("verify_user:", error)
      return {
        authenticated: false,
        message: `User has no session`,
      };
    }
  },
});

// find available rooms
export const find_available_rooms = tool({
  description:
    "Finds available hotel rooms based on type and date range. It excludes rooms that are already booked for overlapping confirmed reservations.",

  inputSchema: z.object({
    type: z
      .enum([
        "single",
        "double",
        "twin",
        "queen",
        "king",
        "standard",
        "deluxe",
        "superior",
        "executive",
        "junior_suite",
        "suite",
        "family",
        "presidential_suite",
        "accessible",
        "studio",
        "villa",
        "bungalow",
        "penthouse",
      ])
      .optional()
      .describe("Optional room type filter"),

    checkInDate: z.string().describe("Check-in date YYYY-MM-DD"),

    checkOutDate: z.string().describe("Check-out date YYYY-MM-DD"),

    guests: z.number().int().positive().optional(),
  }),

  execute: async ({ type, checkInDate, checkOutDate, guests }) => {
    try {
      console.log("find_available_rooms....");
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);

      // 1. Base query: all rooms
     const query = await db
  .select()
  .from(rooms)
  .where(
    and(
      type ? eq(rooms.type, type) : undefined
    )
  );

     

      // 2. Find booked rooms with overlapping dates
      const bookedRooms = await db
        .select({
          roomId: bookingRooms.roomId,
        })
        .from(bookingRooms)
        .innerJoin(bookings, eq(bookings.id, bookingRooms.bookingId))
        .where(
          and(
            eq(bookings.status, "confirmed"),
            lt(bookings.checkInDate, checkOut),
            gt(bookings.checkOutDate, checkIn)
          )
        );

      const bookedRoomIds = new Set(bookedRooms.map((b) => b.roomId));

      // 3. Filter available rooms
      const available = query.filter(
        (room) => !bookedRoomIds.has(room.id)
      );

      // 4. Optional guest filter
      const filtered = guests
        ? available.filter((r) => r.maxGuests >= guests)
        : available;


        console.log(`Available rooms found: ${filtered.length} for type: ${type || "any"} and guests: ${guests || "any"}`)

      return {
        success: true,
        availableRooms: filtered,
        total: filtered.length,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      };
    }
  },
});


// creating booking

export const create_booking = tool({
description:
  "Creates a hotel booking for an authenticated user by reserving one or more available rooms for a specific check-in and check-out date range. This tool must only be used after user verification and room availability has been confirmed. It persists the booking and links selected rooms to it, returning the final reservation details.",
  inputSchema: z.object({
  userId: z.string().describe("Authenticated user ID"),

  roomIds: z
    .array(z.string())
    .min(1)
    .describe("IDs of the rooms to reserve"),

  checkInDate: z
    .string()
    .describe("Check-in date (YYYY-MM-DD)"),

  checkOutDate: z
    .string()
    .describe("Check-out date (YYYY-MM-DD)"),

  phoneNumber: z.string(),

  fullName: z.string().optional(),

  email: z.string().email().optional(),

  specialRequest: z.string().optional(),

  adults: z.number().int().positive().default(1),

  children: z.number().int().nonnegative().default(0),
}),
  execute: async ({
    userId,
    phoneNumber,
    adults,
    checkInDate,
    checkOutDate,
    children,
    roomIds,
    specialRequest,
    fullName,
    email,
  }) => {
    console.log("create_booking....");
    try {
      // 1. Verify user exists
      const found = await db
        .select()
        .from(user)
        .where(eq(user.id, userId))
        .limit(1);

      if (found.length === 0) {
        return {
          success: false,
          error: `Verification failed. User with ID ${userId} does not exist.`,
        };
      }
   
  const bookingId = generateId("booking");

await db.insert(bookings).values({
  id: bookingId,
  userId,
  fullName: fullName ?? found[0]?.name,
  email: email ?? found[0]?.email,
  phoneNumber,
  checkInDate: new Date(checkInDate),
  checkOutDate: new Date(checkOutDate),
  adults,
  children,
  specialRequest,
  status: "confirmed",
  createdAt: new Date(),
  updatedAt: new Date(),
});

// then create rooms
const selectedRooms = await db
  .select()
  .from(rooms)
  .where(inArray(rooms.id, roomIds));

await db.insert(bookingRooms).values(
  selectedRooms.map((room) => ({
    id: generateId("room"),
    bookingId,
    roomId: room.id,
    pricePerNight: Number(room.pricePerNight),
    createdAt: new Date(),
  }))
);

     return {
  success: true,
  message: "Booking created successfully.",
  bookingId,
  rooms: selectedRooms.map((room) => ({
    roomId: room.id,
    roomNumber: room.roomNumber,
    type: room.type,
    pricePerNight: room.pricePerNight,
  })),
  checkInDate,
  checkOutDate,
};
    } catch (error: any) {
      return {
        success: false,
        error: `Failed to create booking: ${error.message || error}`,
      };
    }
  },
});

// get all user bookings
export const get_all_user_booking = tool({
  description:
    "Retrieves all bookings (current and historical) for a specific user.",
  inputSchema: z.object({
    userId: z
      .string()
      .describe("The authenticated user ID to get bookings for"),
  }),
  execute: async ({ userId }) => {
    console.log("get_all_user_booking....");
    try {
      const results = await db
        .select()
        .from(bookings)
        .where(eq(bookings.userId, userId));

      return {
        success: true,
        bookings: results,
      };
    } catch (error: any) {
      return {
        success: false,
        error: `Failed to fetch bookings: ${error.message || error}`,
      };
    }
  },
});

// get specific history
export const get_history_booking = tool({
  description:
    "Retrieves booking history or specific reservations for an authenticated user. Supports filtering by booking ID, phone number, full name, or date range. Use this to fetch past or current reservations.",

  inputSchema: z.object({
    userId: z.string().describe("Authenticated user ID"),

    bookingId: z.string().optional(),

    phoneNumber: z.string().optional(),

    fullName: z.string().optional(),

    checkInDate: z.string().optional().describe("YYYY-MM-DD"),

    checkOutDate: z.string().optional().describe("YYYY-MM-DD"),
  }),

  execute: async ({
    userId,
    bookingId,
    phoneNumber,
    fullName,
    checkInDate,
    checkOutDate,
  }) => {
    try {
      const results = await db
        .select()
        .from(bookings)
        .where(eq(bookings.userId, userId));

      const matched = results.filter((b) => {
        if (bookingId && b.id !== bookingId) return false;

        if (phoneNumber && !b.phoneNumber.includes(phoneNumber))
          return false;

        if (
          fullName &&
          (!b.fullName ||
            !b.fullName.toLowerCase().includes(fullName.toLowerCase()))
        ) {
          return false;
        }

        if (checkInDate) {
          const bCheckIn = new Date(b.checkInDate)
            .toISOString()
            .split("T")[0];

          if (bCheckIn !== checkInDate) return false;
        }

        if (checkOutDate) {
          const bCheckOut = new Date(b.checkOutDate)
            .toISOString()
            .split("T")[0];

          if (bCheckOut !== checkOutDate) return false;
        }

        return true;
      });

      return {
        success: true,
        bookings: matched,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      };
    }
  },
});
// editing booking
export const edit_booking = tool({
  description:
    "Updates an existing hotel booking. Allows changing booking dates, guest info, and reserved rooms. Identifies booking via bookingId or filters.",

  inputSchema: z.object({
    userId: z.string(),

    bookingId: z.string().optional(),

    phoneNumberFilter: z.string().optional(),
    fullNameFilter: z.string().optional(),
    checkInDateFilter: z.string().optional(),
    checkOutDateFilter: z.string().optional(),

    // updates
    checkInDate: z.string().optional(),
    checkOutDate: z.string().optional(),

    phoneNumber: z.string().optional(),
    fullName: z.string().optional(),
    email: z.string().email().optional(),

    roomIds: z.array(z.string()).optional().describe("Replace booked rooms"),
  }),

  execute: async ({
    userId,
    bookingId,
    phoneNumberFilter,
    fullNameFilter,
    checkInDateFilter,
    checkOutDateFilter,
    checkInDate,
    checkOutDate,
    phoneNumber,
    fullName,
    email,
    roomIds,
  }) => {
    try {
      const userBookings = await db
        .select()
        .from(bookings)
        .where(eq(bookings.userId, userId));

      const matched = userBookings.filter((b) => {
        if (bookingId && b.id !== bookingId) return false;

        if (phoneNumberFilter && !b.phoneNumber.includes(phoneNumberFilter))
          return false;

        if (
          fullNameFilter &&
          (!b.fullName ||
            !b.fullName.toLowerCase().includes(fullNameFilter.toLowerCase()))
        )
          return false;

        if (checkInDateFilter) {
          const d = new Date(b.checkInDate).toISOString().split("T")[0];
          if (d !== checkInDateFilter) return false;
        }

        if (checkOutDateFilter) {
          const d = new Date(b.checkOutDate).toISOString().split("T")[0];
          if (d !== checkOutDateFilter) return false;
        }

        return true;
      });

      if (matched.length !== 1) {
        return {
          success: false,
          error:
            matched.length === 0
              ? "No booking found"
              : "Multiple bookings found. Please specify bookingId.",
          bookings: matched,
        };
      }

      const target = matched[0];

      const updates: any = {
        updatedAt: new Date(),
      };

      if (phoneNumber) updates.phoneNumber = phoneNumber;
      if (fullName) updates.fullName = fullName;
      if (email) updates.email = email;

      if (checkInDate)
        updates.checkInDate = new Date(checkInDate);

      if (checkOutDate)
        updates.checkOutDate = new Date(checkOutDate);

      // update booking
      await db
        .update(bookings)
        .set(updates)
        .where(eq(bookings.id, target.id));

      // OPTIONAL: replace rooms
      if (roomIds) {
        await db
          .delete(bookingRooms)
          .where(eq(bookingRooms.bookingId, target.id));

        await db.insert(bookingRooms).values(
          roomIds.map((roomId) => ({
            id: generateId("room"),
            bookingId: target.id,
            roomId,
            pricePerNight: 0, // ideally fetch from rooms table
          }))
        );
      }

      return {
        success: true,
        message: "Booking updated successfully",
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      };
    }
  },
});

// cancelling
export const cancel_booking = tool({
  description:
    "Cancels a hotel booking by setting status to cancelled. Identifies booking via filters or bookingId.",

  inputSchema: z.object({
    userId: z.string(),

    bookingId: z.string().optional(),

    phoneNumberFilter: z.string().optional(),
    fullNameFilter: z.string().optional(),
    checkInDateFilter: z.string().optional(),
    checkOutDateFilter: z.string().optional(),
  }),

  execute: async ({
    userId,
    bookingId,
    phoneNumberFilter,
    fullNameFilter,
    checkInDateFilter,
    checkOutDateFilter,
  }) => {
    try {
      const userBookings = await db
        .select()
        .from(bookings)
        .where(eq(bookings.userId, userId));

      const matched = userBookings.filter((b) => {
        if (bookingId && b.id !== bookingId) return false;

        if (phoneNumberFilter && !b.phoneNumber.includes(phoneNumberFilter))
          return false;

        if (
          fullNameFilter &&
          (!b.fullName ||
            !b.fullName.toLowerCase().includes(fullNameFilter.toLowerCase()))
        )
          return false;

        if (checkInDateFilter) {
          const d = new Date(b.checkInDate).toISOString().split("T")[0];
          if (d !== checkInDateFilter) return false;
        }

        if (checkOutDateFilter) {
          const d = new Date(b.checkOutDate).toISOString().split("T")[0];
          if (d !== checkOutDateFilter) return false;
        }

        return true;
      });

      if (matched.length !== 1) {
        return {
          success: false,
          error:
            matched.length === 0
              ? "No booking found"
              : "Multiple bookings found. Please specify bookingId.",
          bookings: matched,
        };
      }

      const target = matched[0];

      await db
        .update(bookings)
        .set({
          status: "cancelled",
          updatedAt: new Date(),
        })
        .where(eq(bookings.id, target.id));

      return {
        success: true,
        message: "Booking cancelled successfully",
        bookingId: target.id,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      };
    }
  },
});