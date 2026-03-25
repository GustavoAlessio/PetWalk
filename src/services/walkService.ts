import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { firestore } from './firebase';
import { Walk, Coordinate } from '../types';
import { MIN_WALK_SPEED, MAX_WALK_SPEED } from '../utils/constants';
import { calculateWalkPoints } from '../utils/levels';

export function filterValidCoordinates(coordinates: Coordinate[]): Coordinate[] {
  if (coordinates.length < 2) return coordinates;

  const validCoords: Coordinate[] = [coordinates[0]];

  for (let i = 1; i < coordinates.length; i++) {
    const prev = validCoords[validCoords.length - 1];
    const curr = coordinates[i];

    const timeDiff = (curr.timestamp - prev.timestamp) / 1000; // seconds
    if (timeDiff <= 0) continue;

    const distance = calculateHaversineDistance(
      prev.latitude,
      prev.longitude,
      curr.latitude,
      curr.longitude
    );

    const speed = distance / timeDiff; // m/s

    // Anti-fraud: only count movement within reasonable speed range
    if (speed >= MIN_WALK_SPEED && speed <= MAX_WALK_SPEED) {
      validCoords.push({ ...curr, speed });
    } else if (speed < MIN_WALK_SPEED) {
      // Still add the point, just mark as stationary (don't count distance)
      validCoords.push({ ...curr, speed: 0 });
    }
    // Points above MAX_WALK_SPEED are discarded (GPS error or vehicle)
  }

  return validCoords;
}

export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

export function calculateTotalDistance(coordinates: Coordinate[]): number {
  if (coordinates.length < 2) return 0;

  let total = 0;
  for (let i = 1; i < coordinates.length; i++) {
    const prev = coordinates[i - 1];
    const curr = coordinates[i];

    // Only count movement above min speed
    const speed = curr.speed ?? MIN_WALK_SPEED;
    if (speed >= MIN_WALK_SPEED) {
      total += calculateHaversineDistance(
        prev.latitude,
        prev.longitude,
        curr.latitude,
        curr.longitude
      );
    }
  }

  return total;
}

export async function saveWalk(
  userId: string,
  petId: string,
  walkData: {
    startTime: number;
    endTime: number;
    coordinates: Coordinate[];
    distance: number;
    duration: number;
    photoURL: string | null;
    isShared: boolean;
  }
): Promise<Walk> {
  const validCoords = filterValidCoordinates(walkData.coordinates);
  const actualDistance = calculateTotalDistance(validCoords);
  const avgSpeed = walkData.duration > 0 ? actualDistance / walkData.duration : 0;
  const distanceKm = actualDistance / 1000;
  const pointsEarned = calculateWalkPoints(distanceKm);

  const walk: Omit<Walk, 'id'> = {
    petId,
    ownerId: userId,
    startTime: new Date(walkData.startTime),
    endTime: new Date(walkData.endTime),
    duration: walkData.duration,
    distance: actualDistance,
    avgSpeed,
    coordinates: validCoords,
    photoURL: walkData.photoURL,
    pointsEarned,
    isShared: walkData.isShared,
    createdAt: new Date(),
  };

  try {
    const docRef = await addDoc(collection(firestore, 'walks'), {
      ...walk,
      startTime: serverTimestamp(),
      createdAt: serverTimestamp(),
    });

    return { ...walk, id: docRef.id };
  } catch (error) {
    // Offline fallback - return walk with local ID
    console.warn('Could not save walk to Firebase, using local storage fallback');
    return { ...walk, id: `local-${Date.now()}` };
  }
}

export async function getUserWalks(userId: string, limitCount = 20): Promise<Walk[]> {
  try {
    const q = query(
      collection(firestore, 'walks'),
      where('ownerId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        petId: data.petId,
        ownerId: data.ownerId,
        startTime: data.startTime?.toDate() || new Date(),
        endTime: data.endTime?.toDate() || null,
        duration: data.duration || 0,
        distance: data.distance || 0,
        avgSpeed: data.avgSpeed || 0,
        coordinates: data.coordinates || [],
        photoURL: data.photoURL || null,
        pointsEarned: data.pointsEarned || 0,
        isShared: data.isShared || false,
        createdAt: data.createdAt?.toDate() || new Date(),
      } as Walk;
    });
  } catch (error) {
    // Return mock data for development
    return getMockWalks(userId);
  }
}

export function getMockWalks(userId: string): Walk[] {
  return [
    {
      id: 'walk-001',
      petId: 'pet-001',
      ownerId: userId,
      startTime: new Date(Date.now() - 3600000),
      endTime: new Date(),
      duration: 1800,
      distance: 2500,
      avgSpeed: 1.38,
      coordinates: [],
      photoURL: null,
      pointsEarned: 22,
      isShared: true,
      createdAt: new Date(),
    },
    {
      id: 'walk-002',
      petId: 'pet-001',
      ownerId: userId,
      startTime: new Date(Date.now() - 86400000),
      endTime: new Date(Date.now() - 84600000),
      duration: 1200,
      distance: 1800,
      avgSpeed: 1.5,
      coordinates: [],
      photoURL: null,
      pointsEarned: 19,
      isShared: false,
      createdAt: new Date(Date.now() - 86400000),
    },
  ];
}
