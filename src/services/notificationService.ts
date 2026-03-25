import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { ReminderFrequency } from '../types';

export async function registerForNotifications(): Promise<string | null> {
  if (!Device.isDevice) {
    console.warn('Push notifications only work on physical devices');
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('Permission not granted for notifications');
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Lembretes',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6C63FF',
      sound: 'default',
    });

    await Notifications.setNotificationChannelAsync('achievements', {
      name: 'Conquistas',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF9800',
    });
  }

  try {
    const token = await Notifications.getExpoPushTokenAsync({
      projectId: 'your-eas-project-id',
    });
    return token.data;
  } catch (error) {
    console.warn('Could not get push token:', error);
    return null;
  }
}

export async function scheduleReminderNotification(options: {
  title: string;
  body: string;
  time: string;
  frequency: ReminderFrequency;
  daysOfWeek?: number[];
}): Promise<string | null> {
  try {
    const [hours, minutes] = options.time.split(':').map(Number);

    let trigger: Notifications.NotificationTriggerInput;

    if (options.frequency === 'daily') {
      trigger = {
        hour: hours,
        minute: minutes,
        repeats: true,
      } as Notifications.DailyTriggerInput;
    } else if (options.frequency === 'weekdays') {
      // Schedule for each weekday (Mon-Fri)
      // We'll schedule for daily and handle weekday logic in the app
      trigger = {
        hour: hours,
        minute: minutes,
        repeats: true,
      } as Notifications.DailyTriggerInput;
    } else if (options.frequency === 'weekends') {
      trigger = {
        hour: hours,
        minute: minutes,
        repeats: true,
      } as Notifications.DailyTriggerInput;
    } else if (options.frequency === 'custom' && options.daysOfWeek && options.daysOfWeek.length > 0) {
      // For custom, schedule for the first day and handle in app
      trigger = {
        weekday: (options.daysOfWeek[0] % 7) + 1, // Expo uses 1-7 (Sun=1)
        hour: hours,
        minute: minutes,
        repeats: true,
      } as Notifications.WeeklyTriggerInput;
    } else {
      trigger = {
        hour: hours,
        minute: minutes,
        repeats: true,
      } as Notifications.DailyTriggerInput;
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: options.title,
        body: options.body,
        sound: 'default',
        priority: Notifications.AndroidNotificationPriority.HIGH,
        color: '#6C63FF',
        categoryIdentifier: 'reminder',
      },
      trigger,
    });

    return notificationId;
  } catch (error) {
    console.warn('Could not schedule notification:', error);
    return null;
  }
}

export async function cancelNotification(notificationId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.warn('Could not cancel notification:', error);
  }
}

export async function cancelAllNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.warn('Could not cancel all notifications:', error);
  }
}

export async function sendLocalNotification(
  title: string,
  body: string,
  channelId = 'achievements'
): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: 'default',
        priority: Notifications.AndroidNotificationPriority.DEFAULT,
        color: '#FF9800',
      },
      trigger: null, // Send immediately
    });
  } catch (error) {
    console.warn('Could not send local notification:', error);
  }
}

export async function scheduleAchievementNotification(
  achievementName: string,
  achievementEmoji: string
): Promise<void> {
  await sendLocalNotification(
    `${achievementEmoji} Nova Conquista!`,
    `Você desbloqueou: ${achievementName}! Parabéns! 🎉`
  );
}

export async function scheduleLevelUpNotification(levelName: string, levelEmoji: string): Promise<void> {
  await sendLocalNotification(
    `${levelEmoji} Subiu de Nível!`,
    `Parabéns! Você chegou ao nível ${levelName}! Continue assim! 🚀`
  );
}
