export type Tutor = {
  id: string;
  name: string;
  subject: string;
  category: string;
  price: number;
  rating: number;
};

export type Session = {
  id: string;
  tutorId: string;
  studentId: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
};

export type User = {
  id: string;
  name: string;
  email: string;
  photo?: string;
};

export type Booking = {
  id: string;
  studentId: string;
  schoolStudentId: string;
  topic: string;
  tutor: Tutor;
  date: string;
  time: string;
  status: 'booked' | 'cancelled';
  checkedInAt?: string | null;
};