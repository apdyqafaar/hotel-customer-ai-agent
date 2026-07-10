import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { bookingsService, type BookingWithDetails } from "@/lib/services/bookings.service";
import { toast } from "sonner";

/**
 * React Query hook for fetching the user's hotel bookings with optional search and date filters.
 */
export function useBookings(search?: string, checkInDate?: string, enabled = true) {
  const { data, isLoading, isError, error, refetch } = useQuery<BookingWithDetails[]>({
    queryKey: ["bookings", { search, checkInDate }],
    queryFn: () => bookingsService.getBookings(search, checkInDate),
    retry: 1,
    enabled,
  });

  return {
    bookings: data ?? [],
    isLoading,
    isError,
    error,
    refetch,
  };
}

/**
 * React Query hook for cancelling a booking.
 */
export function useCancelBooking() {
  const queryClient = useQueryClient();

  const cancelMutation = useMutation<void, Error, string>({
    mutationFn: (bookingId) => bookingsService.cancelBooking(bookingId),
    onSuccess: () => {
      toast.success("Booking cancelled successfully");
      // Invalidate both general and filtered bookings queries
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to cancel booking");
      console.error("Error cancelling booking:", error);
    },
  });

  return {
    cancelBooking: cancelMutation.mutate,
    isCancelling: cancelMutation.isPending,
    isSuccess: cancelMutation.isSuccess,
    isError: cancelMutation.isError,
    error: cancelMutation.error,
  };
}
