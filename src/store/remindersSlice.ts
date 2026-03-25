import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RemindersState, Reminder } from '../types';

const initialState: RemindersState = {
  reminders: [],
  isLoading: false,
  error: null,
};

const remindersSlice = createSlice({
  name: 'reminders',
  initialState,
  reducers: {
    setReminders(state, action: PayloadAction<Reminder[]>) {
      state.reminders = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    addReminder(state, action: PayloadAction<Reminder>) {
      state.reminders.push(action.payload);
    },
    updateReminder(state, action: PayloadAction<Partial<Reminder> & { id: string }>) {
      const index = state.reminders.findIndex((r) => r.id === action.payload.id);
      if (index !== -1) {
        state.reminders[index] = { ...state.reminders[index], ...action.payload };
      }
    },
    removeReminder(state, action: PayloadAction<string>) {
      state.reminders = state.reminders.filter((r) => r.id !== action.payload);
    },
    markReminderDone(state, action: PayloadAction<{ id: string; timestamp: Date }>) {
      const reminder = state.reminders.find((r) => r.id === action.payload.id);
      if (reminder) {
        reminder.completedToday = true;
        reminder.lastMarkedDone = action.payload.timestamp;
      }
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
      state.isLoading = false;
    },
    resetDailyStatus(state) {
      state.reminders.forEach((reminder) => {
        reminder.completedToday = false;
      });
    },
  },
});

export const {
  setReminders,
  addReminder,
  updateReminder,
  removeReminder,
  markReminderDone,
  setLoading,
  setError,
  resetDailyStatus,
} = remindersSlice.actions;

export default remindersSlice.reducer;
