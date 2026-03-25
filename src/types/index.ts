export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  createdAt: Date;
  updatedAt: Date;
  following: string[];
  followers: string[];
  isPremium: boolean;
}

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  breed: string;
  age: number;
  weight: number;
  photoURL: string | null;
  totalKm: number;
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  createdAt: Date;
}

export interface Coordinate {
  latitude: number;
  longitude: number;
  timestamp: number;
  speed?: number;
  accuracy?: number;
}

export interface Walk {
  id: string;
  petId: string;
  ownerId: string;
  startTime: Date;
  endTime: Date | null;
  duration: number; // seconds
  distance: number; // meters
  avgSpeed: number; // m/s
  coordinates: Coordinate[];
  photoURL: string | null;
  pointsEarned: number;
  isShared: boolean;
  createdAt: Date;
}

export interface Post {
  id: string;
  ownerId: string;
  petId: string;
  petName: string;
  petPhotoURL: string | null;
  ownerDisplayName: string;
  content: string;
  mediaURL: string | null;
  mediaType: 'image' | 'video' | null;
  postType: 'walk' | 'feeding' | 'achievement' | 'daily';
  walkData?: {
    distance: number;
    duration: number;
    avgSpeed: number;
    mapSnapshotURL: string | null;
  };
  achievementData?: {
    achievementId: string;
    achievementName: string;
    achievementEmoji: string;
  };
  likes: string[]; // array of user IDs who liked
  commentCount: number;
  createdAt: Date;
  level: Level;
}

export interface Comment {
  id: string;
  postId: string;
  ownerId: string;
  ownerDisplayName: string;
  ownerPhotoURL: string | null;
  petName: string;
  content: string;
  createdAt: Date;
}

export type ReminderType = 'walk' | 'feeding';
export type ReminderFrequency = 'daily' | 'weekdays' | 'weekends' | 'custom';

export interface Reminder {
  id: string;
  userId: string;
  petId: string;
  type: ReminderType;
  title: string;
  time: string; // HH:mm format
  frequency: ReminderFrequency;
  daysOfWeek?: number[]; // 0=Sunday, 6=Saturday
  notificationId: string | null;
  isActive: boolean;
  lastMarkedDone: Date | null;
  completedToday: boolean;
  createdAt: Date;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  condition: string;
  targetValue: number;
  pointsReward: number;
  unlockedAt?: Date;
  isUnlocked: boolean;
}

export interface Level {
  id: number;
  name: string;
  minKm: number;
  maxKm: number;
  color: string;
  emoji: string;
}

export interface UserStats {
  userId: string;
  petId: string;
  totalKm: number;
  totalPoints: number;
  totalWalks: number;
  currentStreak: number;
  longestStreak: number;
  weeklyKm: number;
  weeklyWalks: number;
  monthlyKm: number;
  achievements: Achievement[];
  lastWalkDate: Date | null;
  level: Level;
  progressToNextLevel: number;
}

export interface RankingEntry {
  userId: string;
  petId: string;
  petName: string;
  petPhotoURL: string | null;
  ownerDisplayName: string;
  value: number;
  rank: number;
  level: Level;
  badges: string[];
}

export interface PremiumFeature {
  id: string;
  title: string;
  description: string;
  emoji: string;
  availableInFree: boolean;
}

// Redux RootState
export interface RootState {
  auth: AuthState;
  walk: WalkState;
  feed: FeedState;
  reminders: RemindersState;
}

export interface AuthState {
  user: User | null;
  pet: Pet | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

export interface WalkState {
  isWalking: boolean;
  isPaused: boolean;
  currentWalk: {
    id: string | null;
    startTime: number | null;
    coordinates: Coordinate[];
    distance: number;
    duration: number;
    pausedDuration: number;
    pauseStartTime: number | null;
    currentSpeed: number;
  };
}

export interface FeedState {
  posts: Post[];
  isLoading: boolean;
  hasMore: boolean;
  lastPostId: string | null;
  activeFilter: 'recent' | 'popular' | 'friends';
}

export interface RemindersState {
  reminders: Reminder[];
  isLoading: boolean;
  error: string | null;
}
