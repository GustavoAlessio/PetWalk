import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setReminders, markReminderDone, addReminder, removeReminder } from '../store/remindersSlice';
import {
  getReminders,
  createReminder,
  markAsDone,
  canMarkAsDone,
  deactivateReminder,
  getReminderStatus,
} from '../services/reminderService';
import { Reminder, ReminderType, ReminderFrequency } from '../types';

export function useReminders() {
  const dispatch = useDispatch();
  const { reminders, isLoading, error } = useSelector((state: RootState) => state.reminders);
  const { user } = useSelector((state: RootState) => state.auth);

  const loadReminders = useCallback(async () => {
    if (!user) return;
    const fetchedReminders = await getReminders(user.id);
    dispatch(setReminders(fetchedReminders));
  }, [user, dispatch]);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  const handleMarkAsDone = useCallback(
    async (reminderId: string) => {
      const reminder = reminders.find((r) => r.id === reminderId);
      if (!reminder) return false;

      if (!canMarkAsDone(reminder)) {
        return false;
      }

      const timestamp = new Date();
      dispatch(markReminderDone({ id: reminderId, timestamp }));
      await markAsDone(reminderId, timestamp);
      return true;
    },
    [reminders, dispatch]
  );

  const handleCreateReminder = useCallback(
    async (data: {
      type: ReminderType;
      title: string;
      time: string;
      frequency: ReminderFrequency;
      daysOfWeek?: number[];
    }) => {
      if (!user) return null;

      const petId = 'pet-001'; // In real app, get from auth state
      const newReminder = await createReminder(user.id, petId, data);
      dispatch(addReminder(newReminder));
      return newReminder;
    },
    [user, dispatch]
  );

  const handleDeleteReminder = useCallback(
    async (reminderId: string) => {
      const reminder = reminders.find((r) => r.id === reminderId);
      if (!reminder) return;

      dispatch(removeReminder(reminderId));
      await deactivateReminder(reminderId, reminder.notificationId);
    },
    [reminders, dispatch]
  );

  const getStatus = useCallback(
    (reminder: Reminder) => getReminderStatus(reminder),
    []
  );

  const checkCanMarkDone = useCallback(
    (reminder: Reminder) => canMarkAsDone(reminder),
    []
  );

  const walkReminders = reminders.filter((r) => r.type === 'walk' && r.isActive);
  const feedingReminders = reminders.filter((r) => r.type === 'feeding' && r.isActive);

  const completedToday = reminders.filter((r) => r.completedToday).length;
  const totalActive = reminders.filter((r) => r.isActive).length;

  return {
    reminders,
    walkReminders,
    feedingReminders,
    isLoading,
    error,
    completedToday,
    totalActive,
    loadReminders,
    markAsDone: handleMarkAsDone,
    createReminder: handleCreateReminder,
    deleteReminder: handleDeleteReminder,
    getStatus,
    canMarkAsDone: checkCanMarkDone,
  };
}
