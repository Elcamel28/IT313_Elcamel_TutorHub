import type { Booking } from '../types';
import { supabase } from './supabase';

type BookingRow = {
  id: string | number;
  student_id: string | null;
  school_student_id: string | null;
  topic: string | null;
  date: string;
  time: string;
  status: 'booked' | 'cancelled';
  checked_in_at: string | null;
  tutor: {
    id: string | number;
    name: string;
    subject: string;
    price: number;
    rating: number;
  };
};

export async function getBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      id,
      student_id,
      school_student_id,
      topic,
      date,
      time,
      status,
      checked_in_at,
      tutor:tutors (
        id,
        name,
        subject,
        price,
        rating
      )
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;

  const rows = (data ?? []) as unknown as BookingRow[];

  return rows.map((item) => ({
    id: String(item.id),
    studentId: item.student_id ?? '',
    schoolStudentId: item.school_student_id ?? '',
    topic: item.topic ?? '',
    date: item.date,
    time: item.time,
    status: item.status,
    checkedInAt: item.checked_in_at,
    tutor: {
      id: String(item.tutor.id),
      name: item.tutor.name,
      subject: item.tutor.subject,
      category: item.tutor.subject,
      price: Number(item.tutor.price),
      rating: Number(item.tutor.rating),
    },
  }));
}

export async function saveBooking(
  booking: Booking
): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .insert({
      id: booking.id,
      student_id: booking.studentId,
      school_student_id: booking.schoolStudentId,
      topic: booking.topic,
      tutor_id: Number(booking.tutor.id),
      date: booking.date,
      time: booking.time,
      status: booking.status,
    });

  if (error) throw error;
}

export async function cancelBooking(
  id: string
): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .update({ status: 'cancelled' })
    .eq('id', id);

  if (error) throw error;
}

export async function checkInBooking(
  id: string
): Promise<void> {
  const { data, error } = await supabase
    .from('bookings')
    .update({
      checked_in_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('status', 'booked')
    .is('checked_in_at', null)
    .select('id');

  if (error) throw error;

  if (!data || data.length === 0) {
    throw new Error(
      'Session is already checked in or unavailable.'
    );
  }
}