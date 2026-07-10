import { api } from "@/lib/api/client";

export interface BookingRoomDetails {
  id: string;
  roomNumber: string;
  type: "single" | "double" | "suite" | "deluxe" | "family" | "bungalow" | "penthouse";
  pricePerNight: number;
}

export interface BookingHotelDetails {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string | null;
  country: string;
}

export interface BookingWithDetails {
  id: string;
  userId: string;
  fullName: string | null;
  email: string | null;
  phoneNumber: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  specialRequest: string | null;
  status: "pending" | "confirmed" | "cancelled";
  createdAt: string;
  updatedAt: string;
  rooms: BookingRoomDetails[];
  hotel: BookingHotelDetails | null;
}

export const bookingsService = {
  /**
   * Fetch all bookings for the authenticated user, with optional search and date filtering.
   */
  getBookings: (search?: string, checkInDate?: string): Promise<BookingWithDetails[]> => {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (checkInDate) params.append("checkInDate", checkInDate);

    const queryString = params.toString();
    const endpoint = `bookings${queryString ? `?${queryString}` : ""}`;

    return api.get<BookingWithDetails[]>(endpoint);
  },

  /**
   * Cancel a specific booking.
   */
  cancelBooking: (bookingId: string): Promise<void> => {
    return api.post<void>("bookings/cancel", { bookingId });
  },
};
