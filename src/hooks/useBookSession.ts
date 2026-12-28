import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createBooking } from '@/services/bookingsApi';
import { BOOKINGS_QUERY_KEY } from './useBookings';

export function useBookSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBooking,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY }),
  });
}