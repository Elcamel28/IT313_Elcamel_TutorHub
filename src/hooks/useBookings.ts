import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import type { Booking } from '../types';
import {
  getBookings,
  saveBooking,
  cancelBooking,
  checkInBooking,
} from '../services/bookingService';
import { supabase } from '../services/supabase';

export function useBookings() {
  const queryClient = useQueryClient();

  const [userId, setUserId] =
    useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let authChanged = false;

    supabase.auth.getSession().then(({ data }) => {
      if (active && !authChanged) {
        setUserId(data.session?.user.id ?? null);
      }
    });

    const { data } =
      supabase.auth.onAuthStateChange(
        (_event, session) => {
          authChanged = true;

          if (active) {
            setUserId(session?.user.id ?? null);
          }
        }
      );

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const queryKey = ['bookings', userId];

  const bookingsQuery = useQuery({
    queryKey,
    enabled: !!userId,

    queryFn: async () => {
      const bookings = await getBookings();

      return bookings.filter(
        (booking) =>
          booking.studentId === userId
      );
    },
  });

  const createMutation = useMutation({
    mutationFn: (booking: Booking) =>
      saveBooking(booking),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings', userId],
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) =>
      cancelBooking(id),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings', userId],
      });
    },
  });

  const checkInMutation = useMutation({
    mutationFn: (id: string) =>
      checkInBooking(id),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings', userId],
      });
    },
  });

  const { refetch } = bookingsQuery;

  const fetchBookings = useCallback(
    async (): Promise<void> => {
      if (!userId) return;

      const result = await refetch();

      if (result.error) {
        throw result.error;
      }
    },
    [refetch, userId]
  );

  return {
    bookings: bookingsQuery.data ?? [],
    loading: bookingsQuery.isFetching,
    fetchBookings,
    createBooking: createMutation.mutateAsync,
    removeBooking: cancelMutation.mutateAsync,
    checkIn: checkInMutation.mutateAsync,
    checkingIn: checkInMutation.isPending,
    error: bookingsQuery.error,
  };
}