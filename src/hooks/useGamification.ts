import { useState, useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { updatePetProfile } from '../store/authSlice';
import { UserStats, Achievement, Level } from '../types';
import {
  getUserStats,
  addPoints,
  updateStreak,
  checkAchievements,
  getMockStats,
} from '../services/gamificationService';
import { getLevelByKm, getProgressToNextLevel, isNewLevel } from '../utils/levels';
import { scheduleAchievementNotification, scheduleLevelUpNotification } from '../services/notificationService';

export function useGamification() {
  const dispatch = useDispatch();
  const { user, pet } = useSelector((state: RootState) => state.auth);

  const [stats, setStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [recentUnlocked, setRecentUnlocked] = useState<Achievement[]>([]);

  const loadStats = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const fetchedStats = await getUserStats(user.id);
      setStats(fetchedStats);
    } catch (error) {
      // Use mock data as fallback
      setStats(getMockStats(user.id));
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const currentLevel: Level = stats?.level || getLevelByKm(pet?.totalKm || 0);
  const progressToNextLevel: number = stats?.progressToNextLevel || getProgressToNextLevel(pet?.totalKm || 0);
  const currentStreak: number = stats?.currentStreak || pet?.currentStreak || 0;
  const totalPoints: number = stats?.totalPoints || pet?.totalPoints || 0;
  const totalKm: number = stats?.totalKm || pet?.totalKm || 0;

  const checkLevelUp = useCallback(
    async (previousKm: number, newKm: number): Promise<boolean> => {
      const didLevelUp = isNewLevel(previousKm, newKm);
      if (didLevelUp) {
        const newLevel = getLevelByKm(newKm);
        await scheduleLevelUpNotification(newLevel.name, newLevel.emoji);
      }
      return didLevelUp;
    },
    []
  );

  const awardPoints = useCallback(
    async (points: number, reason: string) => {
      if (!user) return;
      await addPoints(user.id, points, reason);
      setStats((prev) =>
        prev ? { ...prev, totalPoints: prev.totalPoints + points } : null
      );
    },
    [user]
  );

  const handleWalkCompleted = useCallback(
    async (distanceKm: number) => {
      if (!user || !pet) return;

      const previousKm = pet.totalKm;
      const newKm = previousKm + distanceKm;

      // Check for level up
      await checkLevelUp(previousKm, newKm);

      // Update streak
      const newStreak = await updateStreak(user.id);

      // Check achievements
      const newAchievements = await checkAchievements(user.id);
      if (newAchievements.length > 0) {
        setRecentUnlocked(newAchievements);
        for (const achievement of newAchievements) {
          await scheduleAchievementNotification(achievement.name, achievement.emoji);
        }
      }

      // Update local stats
      dispatch(
        updatePetProfile({
          totalKm: newKm,
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, pet.longestStreak),
        })
      );

      await loadStats();
    },
    [user, pet, checkLevelUp, dispatch, loadStats]
  );

  const clearRecentUnlocked = useCallback(() => {
    setRecentUnlocked([]);
  }, []);

  return {
    stats,
    isLoading,
    currentLevel,
    progressToNextLevel,
    currentStreak,
    totalPoints,
    totalKm,
    recentUnlocked,
    loadStats,
    awardPoints,
    handleWalkCompleted,
    checkLevelUp,
    clearRecentUnlocked,
  };
}
