import { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { Booking, Tutor } from '../types';
import { useBookings } from '../hooks/useBookings';
import { supabase } from '../services/supabase';
import { scheduleSessionReminder } from '../services/notificationService';

type Props = {
  tutor: Tutor;
  onBack: () => void;
  onBooked: () => void;
};

export default function TutorDetailsScreen({
  tutor,
  onBack,
  onBooked,
}: Props) {
  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [isBooking, setIsBooking] = useState(false);

  const bookingLock = useRef(false);
  const { createBooking } = useBookings();

  const bookSession = (): void => {
    if (bookingLock.current) return;

    const cleanStudentId = studentId.trim();
    const cleanTopic = topic.trim();
    const cleanDate = date.trim();
    const cleanTime = time.trim().toUpperCase();

    if (!cleanStudentId || !cleanTopic || !cleanDate || !cleanTime) {
      Alert.alert('Missing Information', 'Please complete all fields.');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      Alert.alert('Invalid Date', 'Use YYYY-MM-DD format.');
      return;
    }

    const match = cleanTime.match(
      /^(0?[1-9]|1[0-2]):([0-5]\d)\s?(AM|PM)$/
    );

    if (!match) {
      Alert.alert('Invalid Time', 'Use this format: 2:00 PM');
      return;
    }

    const hour =
      Number(match[1]) % 12 +
      (match[3] === 'PM' ? 12 : 0);

    const minute = Number(match[2]);
    const bookingDate = new Date(`${cleanDate}T00:00:00`);

    if (
      Number.isNaN(bookingDate.getTime()) ||
      bookingDate.getFullYear() !== Number(cleanDate.slice(0, 4)) ||
      bookingDate.getMonth() + 1 !== Number(cleanDate.slice(5, 7)) ||
      bookingDate.getDate() !== Number(cleanDate.slice(8, 10))
    ) {
      Alert.alert('Invalid Date', 'Please enter a valid date.');
      return;
    }

    bookingDate.setHours(hour, minute, 0, 0);

    if (bookingDate <= new Date()) {
      Alert.alert(
        'Invalid Schedule',
        'Choose a future date and time.'
      );
      return;
    }

    const formattedTime =
      `${String(hour).padStart(2, '0')}:` +
      `${String(minute).padStart(2, '0')}`;

    Alert.alert(
      'Confirm Your Booking',
      `Tutor: ${tutor.name}\n` +
      `Subject: ${tutor.subject}\n` +
      `Topic: ${cleanTopic}\n` +
      `School ID: ${cleanStudentId}\n` +
      `Date: ${cleanDate}\n` +
      `Time: ${cleanTime}\n` +
      `Total: ₱${Number(tutor.price).toFixed(2)}\n\n` +
      'Do you want to book this session?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Confirm Booking',
          onPress: () => {
            void saveConfirmedBooking(
              cleanStudentId,
              cleanTopic,
              cleanDate,
              formattedTime
            );
          },
        },
      ]
    );
  };

  const saveConfirmedBooking = async (
    schoolId: string,
    sessionTopic: string,
    sessionDate: string,
    sessionTime: string
  ): Promise<void> => {
    if (bookingLock.current) return;

    bookingLock.current = true;
    setIsBooking(true);

    try {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        Alert.alert('Error', 'Please log in again.');
        return;
      }

      const booking: Booking = {
        id: Date.now().toString(),
        studentId: data.user.id,
        schoolStudentId: schoolId,
        topic: sessionTopic,
        tutor,
        date: sessionDate,
        time: sessionTime,
        status: 'booked',
      };

      await createBooking(booking);

      const reminderScheduled =
        await scheduleSessionReminder(
          booking.id,
          tutor.name,
          sessionDate,
          sessionTime
        );

      Alert.alert(
        'Booking Successful',
        reminderScheduled
          ? 'Your session has been successfully booked. You will receive a reminder 15 minutes before your session.'
          : 'Your session has been successfully booked. No reminder was scheduled because notifications are unavailable or the session starts within 15 minutes.',
        [
          {
            text: 'OK',
            onPress: onBooked,
          },
        ]
      );
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === '23505'
      ) {
        Alert.alert(
          'Schedule Unavailable',
          'This tutor is already booked at that date and time.'
        );
        return;
      }

      Alert.alert(
        'Error',
        'Could not save booking. Please try again.'
      );
    } finally {
      bookingLock.current = false;
      setIsBooking(false);
    }
  };

  return (
    <LinearGradient
      colors={['#DACAF4', '#C6AEEF', '#D5C0F4']}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <Text style={styles.name}>{tutor.name}</Text>

          <Text style={styles.subject}>
            {tutor.subject}
          </Text>

          <Text style={styles.label}>
            ⭐ {tutor.rating}
          </Text>

          <Text style={styles.price}>
            ₱{Number(tutor.price).toFixed(2)} / session
          </Text>
        </View>

        <Text style={styles.heading}>
          Book a Session
        </Text>

        <Text style={styles.label}>
          School Student ID
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your school ID"
          value={studentId}
          onChangeText={setStudentId}
          editable={!isBooking}
        />

        <Text style={styles.label}>
          Session Topic
        </Text>

        <TextInput
          style={styles.input}
          placeholder={`Example: ${tutor.subject}`}
          value={topic}
          onChangeText={setTopic}
          editable={!isBooking}
        />

        <Text style={styles.label}>
          Preferred Date
        </Text>

        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD"
          value={date}
          onChangeText={setDate}
          editable={!isBooking}
        />

        <Text style={styles.label}>
          Preferred Time
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Example: 2:00 PM"
          value={time}
          onChangeText={setTime}
          editable={!isBooking}
        />

        <Text style={styles.price}>
          Total: ₱{Number(tutor.price).toFixed(2)}
        </Text>

        <TouchableOpacity
          style={[
            styles.button,
            isBooking && styles.disabled,
          ]}
          onPress={bookSession}
          disabled={isBooking}
        >
          <Text style={styles.buttonText}>
            {isBooking ? 'Booking...' : 'Book Session'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  back: {
    color: '#6F469E',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#F8F4FF',
    padding: 24,
    borderRadius: 24,
    marginBottom: 25,
    alignItems: 'center',
  },
  name: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#5B3785',
  },
  subject: {
    fontSize: 18,
    color: '#674A85',
    marginVertical: 8,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#5B3785',
    marginBottom: 15,
  },
  label: {
    color: '#674A85',
    fontWeight: 'bold',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F8F4FF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 15,
    color: '#38244D',
  },
  price: {
    color: '#16A34A',
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical: 12,
  },
  button: {
    backgroundColor: '#8156B5',
    padding: 17,
    borderRadius: 15,
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
});