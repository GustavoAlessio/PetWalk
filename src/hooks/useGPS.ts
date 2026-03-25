import { useState, useEffect, useRef, useCallback } from 'react';
import * as Location from 'expo-location';
import { useDispatch, useSelector } from 'react-redux';
import { addCoordinate, pauseWalk, resumeWalk, updateDuration } from '../store/walkSlice';
import { RootState } from '../store';
import { Coordinate } from '../types';
import { calculateHaversineDistance } from '../services/walkService';
import { MIN_WALK_SPEED, MAX_WALK_SPEED } from '../utils/constants';

interface GPSState {
  hasPermission: boolean | null;
  isTracking: boolean;
  currentLocation: Location.LocationObject | null;
  error: string | null;
  requestPermission: () => Promise<boolean>;
  startTracking: () => Promise<void>;
  stopTracking: () => void;
}

export function useGPS(): GPSState {
  const dispatch = useDispatch();
  const { isWalking, isPaused, currentWalk } = useSelector((state: RootState) => state.walk);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<Location.LocationObject | null>(null);
  const [error, setError] = useState<string | null>(null);

  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);
  const durationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastLocationRef = useRef<Coordinate | null>(null);
  const totalDistanceRef = useRef(0);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    checkPermission();
    return () => {
      stopTracking();
    };
  }, []);

  // Duration timer
  useEffect(() => {
    if (isWalking && !isPaused && currentWalk.startTime) {
      durationIntervalRef.current = setInterval(() => {
        const now = Date.now();
        const elapsed = Math.floor((now - currentWalk.startTime!) / 1000);
        const activeDuration = elapsed - currentWalk.pausedDuration;
        dispatch(updateDuration(Math.max(0, activeDuration)));
      }, 1000);
    } else {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }
    }

    return () => {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    };
  }, [isWalking, isPaused, currentWalk.startTime, currentWalk.pausedDuration, dispatch]);

  const checkPermission = async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  const requestPermission = async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      const granted = status === 'granted';
      setHasPermission(granted);

      if (granted) {
        // Also request background permission
        await Location.requestBackgroundPermissionsAsync();
      }

      return granted;
    } catch (err) {
      setError('Não foi possível solicitar permissão de localização');
      return false;
    }
  };

  const startTracking = useCallback(async () => {
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) {
        setError('Permissão de localização negada. Por favor, habilite nas configurações.');
        return;
      }
    }

    try {
      setError(null);
      lastLocationRef.current = null;
      totalDistanceRef.current = currentWalk.distance;

      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 2000,
          distanceInterval: 5,
        },
        (location) => {
          setCurrentLocation(location);
          handleNewLocation(location);
        }
      );

      subscriptionRef.current = subscription;
      setIsTracking(true);
    } catch (err) {
      setError('Erro ao iniciar rastreamento GPS');
      console.error('GPS tracking error:', err);
    }
  }, [hasPermission, currentWalk.distance]);

  const handleNewLocation = useCallback(
    (location: Location.LocationObject) => {
      if (!isWalking) return;

      const newCoord: Coordinate = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: location.timestamp,
        speed: location.coords.speed ?? 0,
        accuracy: location.coords.accuracy ?? 0,
      };

      // GPS accuracy filter - skip inaccurate readings
      if (location.coords.accuracy && location.coords.accuracy > 30) {
        return;
      }

      if (lastLocationRef.current) {
        const timeDiff = (newCoord.timestamp - lastLocationRef.current.timestamp) / 1000;
        if (timeDiff <= 0) return;

        const distance = calculateHaversineDistance(
          lastLocationRef.current.latitude,
          lastLocationRef.current.longitude,
          newCoord.latitude,
          newCoord.longitude
        );

        const speed = distance / timeDiff; // m/s

        // Anti-fraud: validate speed
        if (speed > MAX_WALK_SPEED) {
          // GPS jump or vehicle - skip this point
          return;
        }

        if (speed >= MIN_WALK_SPEED) {
          // Valid movement
          totalDistanceRef.current += distance;

          // Clear auto-stop timer since we're moving
          if (autoStopTimerRef.current) {
            clearTimeout(autoStopTimerRef.current);
            autoStopTimerRef.current = null;
          }

          // Resume if was auto-paused
          if (isPaused) {
            dispatch(resumeWalk(Date.now()));
          }

          dispatch(
            addCoordinate({
              coordinate: { ...newCoord, speed },
              distance: totalDistanceRef.current,
              speed,
            })
          );
        } else {
          // Movement below threshold - auto-pause after 30 seconds stationary
          if (!isPaused && !autoStopTimerRef.current) {
            autoStopTimerRef.current = setTimeout(() => {
              dispatch(pauseWalk(Date.now()));
              autoStopTimerRef.current = null;
            }, 30000);
          }
        }
      } else {
        // First point
        dispatch(
          addCoordinate({
            coordinate: newCoord,
            distance: 0,
            speed: 0,
          })
        );
      }

      lastLocationRef.current = newCoord;
    },
    [isWalking, isPaused, dispatch]
  );

  const stopTracking = useCallback(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    setIsTracking(false);
  }, []);

  return {
    hasPermission,
    isTracking,
    currentLocation,
    error,
    requestPermission,
    startTracking,
    stopTracking,
  };
}
