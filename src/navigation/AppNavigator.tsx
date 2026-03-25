import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { auth, firestore } from '../services/firebase';
import { setUser, setPet, setLoading } from '../store/authSlice';
import { RootState } from '../store';
import { getMockUser } from '../services/authService';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';
import PetSetupScreen from '../screens/auth/PetSetupScreen';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors } from '../theme';
import { Pet } from '../types';

export default function AppNavigator() {
  const dispatch = useDispatch();
  const { isAuthenticated, isLoading, user, pet } = useSelector(
    (state: RootState) => state.auth
  );

  useEffect(() => {
    dispatch(setLoading(true));

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const mappedUser = {
          id: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || 'Usuário',
          photoURL: firebaseUser.photoURL,
          createdAt: new Date(),
          updatedAt: new Date(),
          following: [],
          followers: [],
          isPremium: false,
        };
        dispatch(setUser(mappedUser));

        // Fetch pet for this user
        try {
          const petsQuery = query(
            collection(firestore, 'pets'),
            where('ownerId', '==', firebaseUser.uid),
            limit(1)
          );
          const petsSnap = await getDocs(petsQuery);
          if (!petsSnap.empty) {
            const petData = petsSnap.docs[0].data();
            const fetchedPet: Pet = {
              id: petsSnap.docs[0].id,
              ownerId: petData.ownerId,
              name: petData.name,
              breed: petData.breed,
              age: petData.age,
              weight: petData.weight,
              photoURL: petData.photoURL || null,
              totalKm: petData.totalKm || 0,
              totalPoints: petData.totalPoints || 0,
              currentStreak: petData.currentStreak || 0,
              longestStreak: petData.longestStreak || 0,
              createdAt: petData.createdAt?.toDate() || new Date(),
            };
            dispatch(setPet(fetchedPet));
          }
        } catch (error) {
          console.warn('Could not fetch pet from Firebase, using demo mode');
        }
      } else {
        // For development: auto-login with mock user
        // Remove this in production and handle the null case with AuthNavigator
        if (__DEV__) {
          const mockUser = getMockUser();
          dispatch(setUser(mockUser));
          dispatch(
            setPet({
              id: 'pet-001',
              ownerId: mockUser.id,
              name: 'Buddy',
              breed: 'Labrador Retriever',
              age: 3,
              weight: 28.5,
              photoURL: null,
              totalKm: 45.7,
              totalPoints: 387,
              currentStreak: 5,
              longestStreak: 12,
              createdAt: new Date(),
            })
          );
        } else {
          dispatch(setUser(null));
          dispatch(setPet(null));
        }
      }
      dispatch(setLoading(false));
    });

    return () => unsubscribe();
  }, [dispatch]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <AuthNavigator />;
  }

  if (!pet) {
    return <PetSetupScreen />;
  }

  return <MainTabNavigator />;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
});
