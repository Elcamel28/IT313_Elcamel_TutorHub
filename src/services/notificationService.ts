import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function scheduleSessionReminder(
  bookingId: string,
  tutorName: string,
  sessionDate: string,
  sessionTime: string
): Promise<boolean> {
  try {
    const { status } =
      await Notifications.requestPermissionsAsync();

    if (status !== 'granted') {
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(
        'sessions',
        {
          name: 'Session reminders',
          importance:
            Notifications.AndroidImportance.HIGH,
        }
      );
    }

    const start = new Date(
      `${sessionDate}T${sessionTime}:00`
    );

    const reminderTime = new Date(
      start.getTime() - 15 * 60 * 1000
    );

    if (
      Number.isNaN(reminderTime.getTime()) ||
      reminderTime.getTime() <= Date.now()
    ) {
      return false;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Upcoming TutorHub Session',
        body:
          `Your session with ${tutorName} ` +
          `starts at ${sessionTime}.`,
        data: { bookingId },
      },
      trigger: {
        type:
          Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderTime,
        ...(Platform.OS === 'android'
          ? { channelId: 'sessions' }
          : {}),
      },
    });

    return true;
  } catch {
    return false;
  }
}

export async function cancelSessionReminder(
  bookingId: string
): Promise<void> {
  const scheduled =
    await Notifications.getAllScheduledNotificationsAsync();

  const matches = scheduled.filter(
    (item) =>
      item.content.data?.bookingId === bookingId
  );

  await Promise.all(
    matches.map((item) =>
      Notifications.cancelScheduledNotificationAsync(
        item.identifier
      )
    )
  );
}