import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useBookings } from '../hooks/useBookings';

type Props = {
  onBack: () => void;
};

function getSessionDate(
  date: string,
  time: string
): Date | null {
  const match = time.trim().match(
    /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i
  );

  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3] ?? 0);
  const period = match[4]?.toUpperCase();

  if (minutes > 59 || seconds > 59) {
    return null;
  }

  if (period) {
    if (hours < 1 || hours > 12) {
      return null;
    }

    hours %= 12;

    if (period === 'PM') {
      hours += 12;
    }
  } else if (hours > 23) {
    return null;
  }

  const sessionDate = new Date(
    `${date}T00:00:00`
  );

  if (Number.isNaN(sessionDate.getTime())) {
    return null;
  }

  sessionDate.setHours(
    hours,
    minutes,
    seconds,
    0
  );

  return sessionDate;
}

export default function BookingsScreen({
  onBack,
}: Props) {
  const {
    bookings,
    loading,
    fetchBookings,
    removeBooking,
    checkIn,
  } = useBookings();

  const [refreshing, setRefreshing] =
    useState(false);

  const [initialLoading, setInitialLoading] =
    useState(true);

  const [cancellingId, setCancellingId] =
    useState<string | null>(null);

  const [checkingId, setCheckingId] =
    useState<string | null>(null);

  const [now, setNow] = useState(Date.now());

  const summary = useMemo(() => {
    return bookings.reduce(
      (counts, booking) => {
        const sessionDate = getSessionDate(
          booking.date,
          booking.time
        );

        if (booking.status === 'cancelled') {
          counts.cancelled++;
        } else if (booking.checkedInAt) {
          counts.checkedIn++;
        } else if (
          sessionDate &&
          sessionDate.getTime() > now
        ) {
          counts.upcoming++;
        }

        return counts;
      },
      {
        total: bookings.length,
        upcoming: 0,
        checkedIn: 0,
        cancelled: 0,
      }
    );
  }, [bookings, now]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const loadBookings = useCallback(
    async (): Promise<void> => {
      try {
        await fetchBookings();
      } catch {
        Alert.alert(
          'Error',
          'Unable to load bookings.'
        );
      } finally {
        setInitialLoading(false);
        setRefreshing(false);
      }
    },
    [fetchBookings]
  );

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleRefresh = (): void => {
    if (loading) return;

    setRefreshing(true);
    void loadBookings();
  };

  const handleCancel = (
    bookingId: string
  ): void => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            void cancelConfirmedBooking(
              bookingId
            );
          },
        },
      ]
    );
  };

  const cancelConfirmedBooking = async (
    bookingId: string
  ): Promise<void> => {
    try {
      setCancellingId(bookingId);

      await removeBooking(bookingId);

      Alert.alert(
        'Cancelled',
        'Your booking has been cancelled.'
      );
    } catch {
      Alert.alert(
        'Error',
        'Unable to cancel booking.'
      );
    } finally {
      setCancellingId(null);
    }
  };

  const handleCheckIn = async (
    bookingId: string
  ): Promise<void> => {
    if (checkingId || cancellingId) {
      return;
    }

    try {
      setCheckingId(bookingId);

      await checkIn(bookingId);

      Alert.alert(
        'Check-in successful',
        'You have checked in to your tutoring session.'
      );
    } catch {
      Alert.alert(
        'Check-in failed',
        'Unable to check in. Please refresh and try again.'
      );
    } finally {
      setCheckingId(null);
    }
  };

  return (
    <LinearGradient
      colors={[
        '#DACAF4',
        '#C6AEEF',
        '#D5C0F4',
      ]}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
        >
          <Text style={styles.backText}>
            ‹
          </Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          My Bookings
        </Text>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={handleRefresh}
          disabled={loading}
        >
          <Text style={styles.refreshText}>
            ↻
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subtitle}>
        Manage your tutoring sessions
      </Text>

      {initialLoading ? (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color="#8156B5"
          />

          <Text style={styles.loadingText}>
            Loading your bookings...
          </Text>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.summaryContainer}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryNumber}>
                  {summary.total}
                </Text>
                <Text style={styles.summaryLabel}>
                  Total
                </Text>
              </View>

              <View style={styles.summaryCard}>
                <Text style={styles.summaryNumber}>
                  {summary.upcoming}
                </Text>
                <Text style={styles.summaryLabel}>
                  Upcoming
                </Text>
              </View>

              <View style={styles.summaryCard}>
                <Text style={styles.summaryNumber}>
                  {summary.checkedIn}
                </Text>
                <Text style={styles.summaryLabel}>
                  Checked In
                </Text>
              </View>

              <View style={styles.summaryCard}>
                <Text style={styles.summaryNumber}>
                  {summary.cancelled}
                </Text>
                <Text style={styles.summaryLabel}>
                  Cancelled
                </Text>
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>
                📅
              </Text>

              <Text style={styles.emptyTitle}>
                No bookings yet
              </Text>

              <Text style={styles.emptyText}>
                Book a tutor to get started!
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const cancelled =
              item.status === 'cancelled';

            const checkedIn =
              Boolean(item.checkedInAt);

            const sessionDate = getSessionDate(
              item.date,
              item.time
            );

            const canCheckIn =
              !cancelled &&
              !checkedIn &&
              sessionDate !== null &&
              now >= sessionDate.getTime();

            const busy =
              checkingId !== null ||
              cancellingId !== null;

            return (
              <View
                style={[
                  styles.card,
                  cancelled &&
                    styles.cancelledCard,
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {item.tutor.name
                        .charAt(0)
                        .toUpperCase()}
                    </Text>
                  </View>

                  <View style={styles.tutorInfo}>
                    <Text style={styles.tutorName}>
                      {item.tutor.name}
                    </Text>

                    <Text style={styles.subject}>
                      {item.tutor.subject}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      cancelled
                        ? styles.cancelledBadge
                        : styles.bookedBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        cancelled
                          ? styles.cancelledText
                          : styles.bookedText,
                      ]}
                    >
                      {cancelled
                        ? 'Cancelled'
                        : checkedIn
                          ? 'Checked In'
                          : 'Booked'}
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    Topic
                  </Text>

                  <Text style={styles.detailValue}>
                    {item.topic || 'Not specified'}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    School ID
                  </Text>

                  <Text style={styles.detailValue}>
                    {item.schoolStudentId ||
                      'Not specified'}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    Date
                  </Text>

                  <Text style={styles.detailValue}>
                    {item.date}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    Time
                  </Text>

                  <Text style={styles.detailValue}>
                    {item.time}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    Price
                  </Text>

                  <Text style={styles.price}>
                    ₱
                    {Number(
                      item.tutor.price
                    ).toFixed(2)}
                  </Text>
                </View>

                {checkedIn &&
                  item.checkedInAt && (
                    <Text style={styles.checkedText}>
                      ✓ Checked in at{' '}
                      {new Date(
                        item.checkedInAt
                      ).toLocaleString()}
                    </Text>
                  )}

                {!cancelled && !checkedIn && (
                  <>
                    <TouchableOpacity
                      style={[
                        styles.checkInButton,
                        (!canCheckIn || busy) &&
                          styles.disabledButton,
                      ]}
                      disabled={
                        !canCheckIn || busy
                      }
                      onPress={() => {
                        void handleCheckIn(
                          item.id
                        );
                      }}
                    >
                      {checkingId ===
                      item.id ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text
                          style={
                            styles.checkInButtonText
                          }
                        >
                          Check In
                        </Text>
                      )}
                    </TouchableOpacity>

                    {!canCheckIn && (
                      <Text style={styles.hintText}>
                        Check-in becomes
                        available when your
                        session starts.
                      </Text>
                    )}

                    <TouchableOpacity
                      style={[
                        styles.cancelButton,
                        busy &&
                          styles.disabledButton,
                      ]}
                      disabled={busy}
                      onPress={() =>
                        handleCancel(item.id)
                      }
                    >
                      {cancellingId ===
                      item.id ? (
                        <ActivityIndicator color="#DC2626" />
                      ) : (
                        <Text
                          style={
                            styles.cancelButtonText
                          }
                        >
                          Cancel Booking
                        </Text>
                      )}
                    </TouchableOpacity>
                  </>
                )}
              </View>
            );
          }}
        />
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#5B3785',
  },
  backButton: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: '#F8F4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 32,
    color: '#674A85',
    marginTop: -4,
  },
  refreshButton: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: '#F8F4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshText: {
    fontSize: 27,
    color: '#674A85',
  },
  subtitle: {
    color: '#674A85',
    fontSize: 14,
    marginTop: 12,
    marginBottom: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#674A85',
  },
  list: {
    paddingBottom: 35,
    flexGrow: 1,
  },
  summaryContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#F8F4FF',
    paddingVertical: 15,
    paddingHorizontal: 4,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2D0FA',
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8156B5',
  },
  summaryLabel: {
    fontSize: 11,
    color: '#674A85',
    marginTop: 5,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#F8F4FF',
    padding: 18,
    borderRadius: 22,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E2D0FA',
  },
  cancelledCard: {
    opacity: 0.75,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 18,
    backgroundColor: '#E2D0FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#8156B5',
  },
  tutorInfo: {
    flex: 1,
  },
  tutorName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#5B3785',
  },
  subject: {
    fontSize: 13,
    color: '#674A85',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  bookedBadge: {
    backgroundColor: '#DCFCE7',
  },
  cancelledBadge: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  bookedText: {
    color: '#16A34A',
  },
  cancelledText: {
    color: '#DC2626',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2D0FA',
    marginVertical: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 10,
  },
  detailLabel: {
    color: '#674A85',
    fontSize: 14,
  },
  detailValue: {
    color: '#5B3785',
    fontSize: 14,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },
  price: {
    color: '#16A34A',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkInButton: {
    backgroundColor: '#8156B5',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  checkInButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.5,
  },
  hintText: {
    color: '#674A85',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  checkedText: {
    color: '#16A34A',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
  },
  cancelButton: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    color: '#DC2626',
    fontWeight: 'bold',
  },
  emptyCard: {
    backgroundColor: '#F8F4FF',
    borderRadius: 22,
    padding: 30,
    alignItems: 'center',
    marginTop: 40,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#5B3785',
  },
  emptyText: {
    color: '#674A85',
    marginTop: 8,
  },
});