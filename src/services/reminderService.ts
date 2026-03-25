import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  query,
  where,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { firestore } from './firebase';
import { Reminder, ReminderType, ReminderFrequency } from '../types';
import { REMINDER_GRACE_PERIOD } from '../utils/constants';
import { scheduleReminderNotification, cancelNotification } from './notificationService';

export function canMarkAsDone(reminder: Reminder): boolean {
  if (!reminder.isActive) return false;

  const now = new Date();
  const [hours, minutes] = reminder.time.split(':').map(Number);

  const scheduledTime = new Date();
  scheduledTime.setHours(hours, minutes, 0, 0);

  const graceMs = REMINDER_GRACE_PERIOD * 60 * 1000;
  const windowStart = new Date(scheduledTime.getTime() - graceMs);
  const windowEnd = new Date(scheduledTime.getTime() + graceMs);

  // Check if we're within the grace period window
  return now >= windowStart && now <= windowEnd;
}

export function isReminderPastDue(reminder: Reminder): boolean {
  const now = new Date();
  const [hours, minutes] = reminder.time.split(':').map(Number);

  const scheduledTime = new Date();
  scheduledTime.setHours(hours, minutes, 0, 0);

  const graceMs = REMINDER_GRACE_PERIOD * 60 * 1000;
  const windowEnd = new Date(scheduledTime.getTime() + graceMs);

  return now > windowEnd;
}

export function getReminderStatus(reminder: Reminder): 'pending' | 'active' | 'completed' | 'missed' {
  if (reminder.completedToday) return 'completed';

  const now = new Date();
  const [hours, minutes] = reminder.time.split(':').map(Number);

  const scheduledTime = new Date();
  scheduledTime.setHours(hours, minutes, 0, 0);

  const graceMs = REMINDER_GRACE_PERIOD * 60 * 1000;
  const windowStart = new Date(scheduledTime.getTime() - graceMs);
  const windowEnd = new Date(scheduledTime.getTime() + graceMs);

  if (now < windowStart) return 'pending';
  if (now >= windowStart && now <= windowEnd) return 'active';
  return 'missed';
}

export async function createReminder(
  userId: string,
  petId: string,
  data: {
    type: ReminderType;
    title: string;
    time: string;
    frequency: ReminderFrequency;
    daysOfWeek?: number[];
  }
): Promise<Reminder> {
  const notificationId = await scheduleReminderNotification({
    title: data.type === 'walk' ? '🐾 Hora do Passeio!' : '🍽️ Hora da Ração!',
    body: `${data.title} está esperando por você!`,
    time: data.time,
    frequency: data.frequency,
    daysOfWeek: data.daysOfWeek,
  });

  const reminder: Omit<Reminder, 'id'> = {
    userId,
    petId,
    type: data.type,
    title: data.title,
    time: data.time,
    frequency: data.frequency,
    daysOfWeek: data.daysOfWeek,
    notificationId,
    isActive: true,
    lastMarkedDone: null,
    completedToday: false,
    createdAt: new Date(),
  };

  try {
    const docRef = await addDoc(collection(firestore, 'reminders'), {
      ...reminder,
      createdAt: serverTimestamp(),
    });
    return { ...reminder, id: docRef.id };
  } catch (error) {
    return { ...reminder, id: `local-${Date.now()}` };
  }
}

export async function getReminders(userId: string): Promise<Reminder[]> {
  try {
    const q = query(
      collection(firestore, 'reminders'),
      where('userId', '==', userId),
      where('isActive', '==', true)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        userId: data.userId,
        petId: data.petId,
        type: data.type,
        title: data.title,
        time: data.time,
        frequency: data.frequency,
        daysOfWeek: data.daysOfWeek,
        notificationId: data.notificationId || null,
        isActive: data.isActive,
        lastMarkedDone: data.lastMarkedDone instanceof Timestamp
          ? data.lastMarkedDone.toDate()
          : data.lastMarkedDone
          ? new Date(data.lastMarkedDone)
          : null,
        completedToday: data.completedToday || false,
        createdAt: data.createdAt?.toDate() || new Date(),
      } as Reminder;
    });
  } catch (error) {
    return getMockReminders(userId);
  }
}

export async function markAsDone(reminderId: string, timestamp: Date): Promise<void> {
  try {
    const docRef = doc(firestore, 'reminders', reminderId);
    await updateDoc(docRef, {
      lastMarkedDone: Timestamp.fromDate(timestamp),
      completedToday: true,
    });
  } catch (error) {
    console.warn('Could not update reminder in Firebase:', error);
  }
}

export async function deactivateReminder(reminderId: string, notificationId: string | null): Promise<void> {
  if (notificationId) {
    await cancelNotification(notificationId);
  }

  try {
    const docRef = doc(firestore, 'reminders', reminderId);
    await updateDoc(docRef, { isActive: false });
  } catch (error) {
    console.warn('Could not deactivate reminder in Firebase:', error);
  }
}

// Reset completedToday for all reminders (call at midnight)
export async function resetDailyReminders(userId: string): Promise<void> {
  try {
    const reminders = await getReminders(userId);
    const updates = reminders
      .filter((r) => r.completedToday)
      .map((r) =>
        updateDoc(doc(firestore, 'reminders', r.id), { completedToday: false })
      );
    await Promise.all(updates);
  } catch (error) {
    console.warn('Could not reset daily reminders:', error);
  }
}

export function getMockReminders(userId: string): Reminder[] {
  const now = new Date();
  const walkTime = new Date(now.getTime() + 30 * 60000); // 30 min from now
  const feedingTime = new Date(now.getTime() + 2 * 3600000); // 2 hours from now

  return [
    {
      id: 'reminder-001',
      userId,
      petId: 'pet-001',
      type: 'walk',
      title: 'Passeio da Manhã',
      time: `${walkTime.getHours().toString().padStart(2, '0')}:${walkTime.getMinutes().toString().padStart(2, '0')}`,
      frequency: 'daily',
      notificationId: null,
      isActive: true,
      lastMarkedDone: null,
      completedToday: false,
      createdAt: new Date(),
    },
    {
      id: 'reminder-002',
      userId,
      petId: 'pet-001',
      type: 'feeding',
      title: 'Ração da Tarde',
      time: `${feedingTime.getHours().toString().padStart(2, '0')}:${feedingTime.getMinutes().toString().padStart(2, '0')}`,
      frequency: 'daily',
      notificationId: null,
      isActive: true,
      lastMarkedDone: null,
      completedToday: false,
      createdAt: new Date(),
    },
    {
      id: 'reminder-003',
      userId,
      petId: 'pet-001',
      type: 'feeding',
      title: 'Ração da Manhã',
      time: '07:30',
      frequency: 'daily',
      notificationId: null,
      isActive: true,
      lastMarkedDone: new Date(Date.now() - 3600000),
      completedToday: true,
      createdAt: new Date(),
    },
  ];
}
