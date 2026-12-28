import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { checkInBooking, deleteBooking, fetchBookings } from '@/services/bookingsApi';

export const BOOKINGS_QUERY_KEY = ['bookings'] as const;

export function useBookings() {
  return useQuery({
    queryKey: BOOKINGS_QUERY_KEY,
    queryFn: fetchBookings,
    staleTime: 1000 * 60 * 2,
  });
}

export function useCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: checkInBooking,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY }),
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteBooking,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY }),
  });
}