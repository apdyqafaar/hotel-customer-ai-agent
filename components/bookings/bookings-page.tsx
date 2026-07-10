"use client";

import { useState } from "react";
import { useBookings, useCancelBooking } from "@/lib/hooks/use-bookings";
import type { BookingWithDetails } from "@/lib/services/bookings.service";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CalendarRange, Search, Calendar, X, 
  Trash2, Hotel, Users, Eye, ArrowRight, Compass, CheckCircle2, Clock
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

interface BookingsPageProps {
  userId: string;
}

export default function BookingsPageClient({ userId }: BookingsPageProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [checkInDate, setCheckInDate] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<BookingWithDetails | null>(null);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState<string | null>(null);

  // React Query fetch
  const { bookings, isLoading } = useBookings(searchTerm, checkInDate, !!userId);
  const { cancelBooking, isCancelling } = useCancelBooking();

  const handleCancelClick = (bookingId: string) => {
    setBookingToCancel(bookingId);
    setIsCancelConfirmOpen(true);
  };

  const confirmCancel = () => {
    if (bookingToCancel) {
      cancelBooking(bookingToCancel, {
        onSuccess: () => {
          setIsCancelConfirmOpen(false);
          setBookingToCancel(null);
          // If the detail modal is open for the cancelled booking, update its state
          if (selectedBooking && selectedBooking.id === bookingToCancel) {
            setSelectedBooking({
              ...selectedBooking,
              status: "cancelled",
            });
          }
        }
      });
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getNights = (checkIn: string, checkOut: string) => {
    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);
    const diffTime = Math.abs(outDate.getTime() - inDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays || 1;
  };

  const calculateTotal = (booking: BookingWithDetails) => {
    const nights = getNights(booking.checkInDate, booking.checkOutDate);
    const roomsTotal = booking.rooms.reduce((acc, r) => acc + r.pricePerNight, 0);
    return roomsTotal * nights;
  };

  const getStatusBadge = (status: "confirmed" | "pending" | "cancelled") => {
    switch (status) {
      case "confirmed":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="size-3" />
            Confirmed
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="size-3" />
            Pending
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <X className="size-3" />
            Cancelled
          </span>
        );
    }
  };

  // Stats derived from all fetched bookings
  const stats = {
    total: bookings.length,
    active: bookings.filter(b => b.status === "confirmed").length,
    cancelled: bookings.filter(b => b.status === "cancelled").length,
  };

  if (isLoading && bookings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh]">
        <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground mt-4 font-medium">Loading bookings details...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-8 py-6 max-w-7xl relative z-10">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent">
            Hotel Reservations
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage, search, and track your active and historical stays.
          </p>
        </div>
        <Link href="/chat">
          <Button variant="outline" className="h-10 hover:bg-primary/10 hover:text-primary transition-all duration-300">
            Book New Stay <ArrowRight className="ml-2 size-4" />
          </Button>
        </Link>
      </div>

      {/* Stats Summary Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card className="border border-border/40 bg-card/30 backdrop-blur-md hover:border-primary/20 transition-all duration-300">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Bookings</p>
              <h3 className="text-2xl font-bold mt-1 text-foreground">{stats.total}</h3>
            </div>
            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
              <CalendarRange className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/40 bg-card/30 backdrop-blur-md hover:border-emerald-500/20 transition-all duration-300">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Confirmed Stays</p>
              <h3 className="text-2xl font-bold mt-1 text-emerald-400">{stats.active}</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
              <CheckCircle2 className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/40 bg-card/30 backdrop-blur-md hover:border-rose-500/20 transition-all duration-300">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Cancelled Stays</p>
              <h3 className="text-2xl font-bold mt-1 text-rose-400">{stats.cancelled}</h3>
            </div>
            <div className="p-3 bg-rose-500/10 rounded-xl text-rose-400">
              <X className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Actions Panel */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search hotel name, room number, or guest..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-11 border border-border/60 bg-card/20 backdrop-blur-sm focus-visible:ring-1 focus-visible:ring-primary"
          />
        </div>
        <div className="relative min-w-[200px]">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            type="date"
            value={checkInDate}
            onChange={(e) => setCheckInDate(e.target.value)}
            className="pl-9 h-11 border border-border/60 bg-card/20 backdrop-blur-sm focus-visible:ring-1 focus-visible:ring-primary"
          />
          {checkInDate && (
            <button
              onClick={() => setCheckInDate("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      {/* Bookings Table / Container */}
      <AnimatePresence mode="wait">
        {bookings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col items-center justify-center py-16 border border-dashed border-border/60 rounded-3xl bg-card/5 backdrop-blur-sm"
          >
            <Compass className="size-12 text-muted-foreground mb-4 animate-bounce" />
            <h3 className="text-lg font-bold text-foreground">No bookings found</h3>
            <p className="text-sm text-muted-foreground mt-2 max-w-sm text-center">
              {searchTerm || checkInDate
                ? "Try adjusting your search criteria or resetting filters to find matching bookings."
                : "It looks like you haven't made any reservations yet. Talk to the assistant to find your perfect stay."}
            </p>
            {(searchTerm || checkInDate) && (
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setSearchTerm("");
                  setCheckInDate("");
                }}
              >
                Clear Filters
              </Button>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="border border-border/60 rounded-3xl overflow-hidden bg-card/10 backdrop-blur-md shadow-lg"
          >
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-card/45">
                  <TableRow className="hover:bg-transparent border-b border-border/40">
                    <TableHead className="py-4 pl-6">Hotel Details</TableHead>
                    <TableHead className="py-4">Stay Interval</TableHead>
                    <TableHead className="py-4">Rooms Included</TableHead>
                    <TableHead className="py-4">Guest Info</TableHead>
                    <TableHead className="py-4">Status</TableHead>
                    <TableHead className="py-4 pr-6 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map((booking) => (
                    <TableRow 
                      key={booking.id}
                      className="border-b border-border/40 hover:bg-card/30 transition-colors duration-200 cursor-pointer"
                      onClick={() => setSelectedBooking(booking)}
                    >
                      {/* Hotel */}
                      <TableCell className="py-4 pl-6 font-medium">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-primary/10 rounded-xl text-primary">
                            <Hotel className="size-4" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-foreground">{booking.hotel?.name || "Dollo Hotel"}</div>
                            <div className="text-xs text-muted-foreground">{booking.hotel?.city || "Luxury Stay"}</div>
                          </div>
                        </div>
                      </TableCell>

                      {/* Interval */}
                      <TableCell className="py-4">
                        <div className="text-sm font-medium text-foreground">
                          {formatDate(booking.checkInDate)} - {formatDate(booking.checkOutDate)}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {getNights(booking.checkInDate, booking.checkOutDate)} Nights
                        </div>
                      </TableCell>

                      {/* Rooms */}
                      <TableCell className="py-4">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {booking.rooms.map((room) => (
                            <span 
                              key={room.id} 
                              className="inline-flex px-2 py-0.5 rounded bg-muted text-[10px] font-semibold text-muted-foreground border border-border/30 capitalize"
                            >
                              Room {room.roomNumber} ({room.type})
                            </span>
                          ))}
                        </div>
                      </TableCell>

                      {/* Guest Info */}
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1 text-sm font-medium text-foreground">
                          <Users className="size-3.5 text-muted-foreground" />
                          <span>{booking.adults + booking.children} Guests</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {booking.fullName || "Unspecified Guest"}
                        </div>
                      </TableCell>

                      {/* Status */}
                      <TableCell className="py-4">
                        {getStatusBadge(booking.status)}
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="py-4 pr-6 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="size-9 rounded-xl hover:bg-primary/15 hover:text-primary transition-all duration-300"
                            onClick={() => setSelectedBooking(booking)}
                            title="View reservation details"
                          >
                            <Eye className="size-4" />
                          </Button>
                          {booking.status !== "cancelled" && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="size-9 rounded-xl hover:bg-rose-500/15 hover:text-rose-400 transition-all duration-300"
                              onClick={() => handleCancelClick(booking.id)}
                              title="Cancel reservation"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Booking Details Modal */}
      <Dialog open={!!selectedBooking} onOpenChange={(open) => !open && setSelectedBooking(null)}>
        {selectedBooking && (
          <DialogContent className="max-w-md border border-border/50 bg-background/90 backdrop-blur-lg rounded-[2.5rem] shadow-2xl relative overflow-hidden p-0 animate-in fade-in-0 zoom-in-95">
            {/* Design Signature: Top color bars based on status */}
            <div className={`h-2 w-full ${
              selectedBooking.status === "confirmed" ? "bg-emerald-500" :
              selectedBooking.status === "pending" ? "bg-amber-500" : "bg-rose-500"
            }`} />

            <div className="p-6">
              <DialogHeader className="mb-4">
                <div className="flex items-center justify-between">
                  <DialogTitle className="text-xl font-bold flex items-center gap-2">
                    Reservation Summary
                  </DialogTitle>
                  {getStatusBadge(selectedBooking.status)}
                </div>
                <DialogDescription className="text-xs font-mono text-muted-foreground mt-1">
                  ID: {selectedBooking.id}
                </DialogDescription>
              </DialogHeader>

              {/* Receipt Body */}
              <div className="space-y-4 text-sm mt-4">
                {/* Hotel details */}
                <div className="bg-card/40 p-4 rounded-2xl border border-border/40">
                  <div className="font-bold text-foreground flex items-center gap-2 text-base">
                    <Hotel className="size-4 text-primary" />
                    {selectedBooking.hotel?.name || "Dollo Hotel"}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 pl-6">
                    {selectedBooking.hotel?.address}, {selectedBooking.hotel?.city}
                  </div>
                </div>

                {/* Stays & Dates */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-card/20 p-3 rounded-xl border border-border/20 text-center">
                    <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Check-in</div>
                    <div className="font-bold text-foreground mt-1">{formatDate(selectedBooking.checkInDate)}</div>
                  </div>
                  <div className="bg-card/20 p-3 rounded-xl border border-border/20 text-center">
                    <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Check-out</div>
                    <div className="font-bold text-foreground mt-1">{formatDate(selectedBooking.checkOutDate)}</div>
                  </div>
                </div>

                {/* Rooms and Price Breakdown */}
                <div className="border border-border/30 rounded-2xl overflow-hidden bg-card/20">
                  <div className="px-4 py-2 border-b border-border/30 bg-card/40 text-xs font-bold text-foreground flex justify-between">
                    <span>Rooms Details ({getNights(selectedBooking.checkInDate, selectedBooking.checkOutDate)} Nights)</span>
                    <span>Rate</span>
                  </div>
                  <div className="divide-y divide-border/20">
                    {selectedBooking.rooms.map((room) => (
                      <div key={room.id} className="px-4 py-3 flex justify-between items-center text-xs">
                        <div>
                          <div className="font-bold text-foreground">Room {room.roomNumber}</div>
                          <div className="text-[10px] text-muted-foreground capitalize mt-0.5">{room.type} Room</div>
                        </div>
                        <div className="font-mono text-foreground font-semibold">
                          ${room.pricePerNight} <span className="text-[10px] text-muted-foreground">/ night</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 py-3 border-t border-border/30 bg-card/50 flex justify-between items-center">
                    <span className="font-bold text-foreground text-sm">Estimated Total</span>
                    <span className="font-mono font-bold text-primary text-base">
                      ${calculateTotal(selectedBooking)}
                    </span>
                  </div>
                </div>

                {/* Guest Details */}
                <div className="space-y-2.5">
                  <div className="text-xs font-bold text-foreground uppercase tracking-wider">Guest & Contact Information</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <div className="text-muted-foreground">Full Name</div>
                      <div className="font-semibold text-foreground mt-0.5">{selectedBooking.fullName || "Not Specified"}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Phone Number</div>
                      <div className="font-semibold text-foreground mt-0.5">{selectedBooking.phoneNumber}</div>
                    </div>
                    <div className="col-span-2 mt-1">
                      <div className="text-muted-foreground">Email Address</div>
                      <div className="font-semibold text-foreground mt-0.5">{selectedBooking.email || "Not Specified"}</div>
                    </div>
                  </div>
                </div>

                {/* Special Requests */}
                {selectedBooking.specialRequest && (
                  <div className="p-3 bg-primary/5 rounded-xl border border-primary/10 text-xs">
                    <div className="font-bold text-primary">Special Requests:</div>
                    <div className="text-muted-foreground mt-1 leading-relaxed italic">
                      "{selectedBooking.specialRequest}"
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-border/30">
                <Button 
                  variant="outline"
                  onClick={() => setSelectedBooking(null)}
                  className="rounded-xl"
                >
                  Close
                </Button>
                {selectedBooking.status !== "cancelled" && (
                  <Button 
                    variant="destructive"
                    onClick={() => {
                      setSelectedBooking(null);
                      handleCancelClick(selectedBooking.id);
                    }}
                    className="rounded-xl"
                  >
                    Cancel Booking
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* Cancellation Confirmation Dialog */}
      <Dialog open={isCancelConfirmOpen} onOpenChange={setIsCancelConfirmOpen}>
        <DialogContent className="max-w-sm border border-border/50 bg-background/95 backdrop-blur-lg rounded-[2rem] shadow-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-rose-500 flex items-center gap-2">
              Cancel Reservation?
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground mt-2">
              Are you sure you want to cancel this booking? This operation is permanent and cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-6 flex gap-3 justify-end">
            <Button 
              variant="outline" 
              onClick={() => setIsCancelConfirmOpen(false)}
              className="rounded-xl"
              disabled={isCancelling}
            >
              No, Keep
            </Button>
            <Button 
              variant="destructive" 
              onClick={confirmCancel}
              className="rounded-xl"
              disabled={isCancelling}
            >
              {isCancelling ? "Cancelling..." : "Yes, Cancel"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
