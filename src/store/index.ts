import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import walkReducer from './walkSlice';
import feedReducer from './feedSlice';
import remindersReducer from './remindersSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    walk: walkReducer,
    feed: feedReducer,
    reminders: remindersReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore Date objects in these paths
        ignoredActions: [
          'auth/setUser',
          'auth/setPet',
          'feed/setPosts',
          'feed/appendPosts',
          'feed/addPost',
          'feed/updatePost',
          'reminders/setReminders',
          'reminders/addReminder',
          'reminders/updateReminder',
          'reminders/markReminderDone',
        ],
        ignoredPaths: [
          'auth.user.createdAt',
          'auth.user.updatedAt',
          'auth.pet.createdAt',
          'feed.posts',
          'reminders.reminders',
        ],
      },
    }),
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
