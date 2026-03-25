import { Level } from '../types';
import { LEVELS, SCORING } from './constants';

export function getLevelByKm(km: number): Level {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (km >= LEVELS[i].minKm) {
      return LEVELS[i];
    }
  }
  return LEVELS[0];
}

export function getNextLevel(currentLevel: Level): Level | null {
  const nextLevelIndex = LEVELS.findIndex((l) => l.id === currentLevel.id) + 1;
  if (nextLevelIndex >= LEVELS.length) {
    return null; // Max level
  }
  return LEVELS[nextLevelIndex];
}

export function getProgressToNextLevel(km: number): number {
  const currentLevel = getLevelByKm(km);
  const nextLevel = getNextLevel(currentLevel);

  if (!nextLevel) {
    return 1; // Already at max level
  }

  const kmInCurrentLevel = km - currentLevel.minKm;
  const kmNeededForNextLevel = nextLevel.minKm - currentLevel.minKm;

  return Math.min(kmInCurrentLevel / kmNeededForNextLevel, 1);
}

export function getKmToNextLevel(km: number): number {
  const currentLevel = getLevelByKm(km);
  const nextLevel = getNextLevel(currentLevel);

  if (!nextLevel) {
    return 0;
  }

  return Math.max(nextLevel.minKm - km, 0);
}

export function getPointsForAction(action: string): number {
  switch (action) {
    case 'walk':
      return SCORING.POINTS_PER_WALK;
    case 'km':
      return SCORING.POINTS_PER_KM;
    case 'like_received':
      return SCORING.POINTS_PER_LIKE_RECEIVED;
    case 'post':
      return SCORING.POINTS_PER_POST;
    case 'streak_day':
      return SCORING.POINTS_PER_STREAK_DAY;
    case 'comment':
      return SCORING.POINTS_PER_COMMENT;
    case 'follow':
      return SCORING.POINTS_PER_FOLLOW;
    default:
      return 0;
  }
}

export function calculateWalkPoints(distanceKm: number): number {
  const basePoints = SCORING.POINTS_PER_WALK;
  const kmPoints = Math.floor(distanceKm) * SCORING.POINTS_PER_KM;
  return basePoints + kmPoints;
}

export function isNewLevel(previousKm: number, newKm: number): boolean {
  const previousLevel = getLevelByKm(previousKm);
  const newLevel = getLevelByKm(newKm);
  return previousLevel.id !== newLevel.id;
}

export function formatLevelProgress(km: number): string {
  const progress = getProgressToNextLevel(km);
  const percentage = Math.round(progress * 100);
  return `${percentage}%`;
}
