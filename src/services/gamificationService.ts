import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  increment,
  serverTimestamp,
  collection,
  addDoc,
} from 'firebase/firestore';
import { firestore } from './firebase';
import { UserStats, Achievement } from '../types';
import { ACHIEVEMENTS, SCORING } from '../utils/constants';
import { getLevelByKm, getProgressToNextLevel } from '../utils/levels';

export async function getUserStats(userId: string): Promise<UserStats> {
  try {
    const docRef = doc(firestore, 'userStats', userId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return getDefaultStats(userId);
    }

    const data = docSnap.data();
    const totalKm = data.totalKm || 0;
    const level = getLevelByKm(totalKm);
    const progressToNextLevel = getProgressToNextLevel(totalKm);

    return {
      userId,
      petId: data.petId || '',
      totalKm,
      totalPoints: data.totalPoints || 0,
      totalWalks: data.totalWalks || 0,
      currentStreak: data.currentStreak || 0,
      longestStreak: data.longestStreak || 0,
      weeklyKm: data.weeklyKm || 0,
      weeklyWalks: data.weeklyWalks || 0,
      monthlyKm: data.monthlyKm || 0,
      achievements: data.achievements || [],
      lastWalkDate: data.lastWalkDate?.toDate() || null,
      level,
      progressToNextLevel,
    };
  } catch (error) {
    return getMockStats(userId);
  }
}

export async function addPoints(
  userId: string,
  points: number,
  reason: string
): Promise<void> {
  try {
    const docRef = doc(firestore, 'userStats', userId);
    await updateDoc(docRef, {
      totalPoints: increment(points),
      updatedAt: serverTimestamp(),
    });

    // Log the transaction
    await addDoc(collection(firestore, 'pointTransactions'), {
      userId,
      points,
      reason,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Could not add points:', error);
  }
}

export async function updateStreak(userId: string): Promise<number> {
  try {
    const statsRef = doc(firestore, 'userStats', userId);
    const statsSnap = await getDoc(statsRef);

    if (!statsSnap.exists()) {
      await setDoc(statsRef, {
        currentStreak: 1,
        longestStreak: 1,
        lastWalkDate: serverTimestamp(),
      }, { merge: true });
      return 1;
    }

    const data = statsSnap.data();
    const lastWalkDate: Date | null = data.lastWalkDate?.toDate() || null;
    const today = new Date();

    let newStreak = 1;

    if (lastWalkDate) {
      const diffMs = today.getTime() - lastWalkDate.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        // Same day, keep current streak
        newStreak = data.currentStreak || 1;
      } else if (diffDays === 1) {
        // Consecutive day, increment streak
        newStreak = (data.currentStreak || 0) + 1;
      } else {
        // Streak broken
        newStreak = 1;
      }
    }

    const longestStreak = Math.max(newStreak, data.longestStreak || 0);

    await updateDoc(statsRef, {
      currentStreak: newStreak,
      longestStreak,
      lastWalkDate: serverTimestamp(),
    });

    // Award streak points
    if (newStreak > 1) {
      await addPoints(userId, SCORING.POINTS_PER_STREAK_DAY, `streak_day_${newStreak}`);
    }

    return newStreak;
  } catch (error) {
    console.warn('Could not update streak:', error);
    return 1;
  }
}

export async function checkAchievements(userId: string): Promise<Achievement[]> {
  try {
    const stats = await getUserStats(userId);
    const unlockedAchievements: Achievement[] = [];

    for (const achievement of ACHIEVEMENTS) {
      if (achievement.isUnlocked) continue;

      let currentValue = 0;

      switch (achievement.condition) {
        case 'walks':
          currentValue = stats.totalWalks;
          break;
        case 'totalKm':
          currentValue = stats.totalKm;
          break;
        case 'streak':
          currentValue = stats.currentStreak;
          break;
        default:
          continue;
      }

      if (currentValue >= achievement.targetValue) {
        const unlocked: Achievement = {
          ...achievement,
          isUnlocked: true,
          unlockedAt: new Date(),
        };
        unlockedAchievements.push(unlocked);

        // Award achievement points
        await addPoints(userId, achievement.pointsReward, `achievement_${achievement.id}`);
      }
    }

    if (unlockedAchievements.length > 0) {
      // Save unlocked achievements to Firestore
      const statsRef = doc(firestore, 'userStats', userId);
      await updateDoc(statsRef, {
        achievements: [...(stats.achievements || []), ...unlockedAchievements],
      });
    }

    return unlockedAchievements;
  } catch (error) {
    console.warn('Could not check achievements:', error);
    return [];
  }
}

export async function updateWalkStats(
  userId: string,
  distanceKm: number,
  duration: number
): Promise<void> {
  try {
    const statsRef = doc(firestore, 'userStats', userId);
    await updateDoc(statsRef, {
      totalKm: increment(distanceKm),
      totalWalks: increment(1),
      weeklyKm: increment(distanceKm),
      weeklyWalks: increment(1),
      monthlyKm: increment(distanceKm),
      lastWalkDate: serverTimestamp(),
    });
  } catch (error) {
    // If doc doesn't exist, create it
    const statsRef = doc(firestore, 'userStats', userId);
    await setDoc(statsRef, {
      userId,
      totalKm: distanceKm,
      totalPoints: 0,
      totalWalks: 1,
      currentStreak: 1,
      longestStreak: 1,
      weeklyKm: distanceKm,
      weeklyWalks: 1,
      monthlyKm: distanceKm,
      lastWalkDate: serverTimestamp(),
      achievements: [],
    }, { merge: true });
  }
}

function getDefaultStats(userId: string): UserStats {
  return {
    userId,
    petId: '',
    totalKm: 0,
    totalPoints: 0,
    totalWalks: 0,
    currentStreak: 0,
    longestStreak: 0,
    weeklyKm: 0,
    weeklyWalks: 0,
    monthlyKm: 0,
    achievements: [],
    lastWalkDate: null,
    level: getLevelByKm(0),
    progressToNextLevel: 0,
  };
}

export function getMockStats(userId: string): UserStats {
  const totalKm = 45.7;
  return {
    userId,
    petId: 'pet-001',
    totalKm,
    totalPoints: 387,
    totalWalks: 23,
    currentStreak: 5,
    longestStreak: 12,
    weeklyKm: 8.3,
    weeklyWalks: 4,
    monthlyKm: 22.1,
    achievements: [
      { ...ACHIEVEMENTS[0], isUnlocked: true, unlockedAt: new Date(Date.now() - 86400000 * 20) },
      { ...ACHIEVEMENTS[3], isUnlocked: true, unlockedAt: new Date(Date.now() - 86400000 * 10) },
    ],
    lastWalkDate: new Date(Date.now() - 3600000),
    level: getLevelByKm(totalKm),
    progressToNextLevel: getProgressToNextLevel(totalKm),
  };
}
