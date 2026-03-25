import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithCredential,
  OAuthProvider,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, firestore } from './firebase';
import { User } from '../types';

const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle(): Promise<User> {
  try {
    // In a real app, use @react-native-google-signin/google-signin to get the token
    // Then sign in with credential
    // const { idToken } = await GoogleSignin.signIn();
    // const credential = GoogleAuthProvider.credential(idToken);
    // const result = await signInWithCredential(auth, credential);

    // Mock implementation for development
    throw new Error('Google Sign-In requires native setup. Use email/password for testing.');
  } catch (error) {
    throw error;
  }
}

export async function signInWithApple(): Promise<User> {
  try {
    // In a real app, use expo-apple-authentication
    // const credential = await AppleAuthentication.signInAsync({...})
    // const oAuthCredential = new OAuthProvider('apple.com').credential({...})
    // const result = await signInWithCredential(auth, oAuthCredential)

    throw new Error('Apple Sign-In requires native setup. Use email/password for testing.');
  } catch (error) {
    throw error;
  }
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email, password);
  const user = await getUserFromFirestore(result.user.uid);
  if (!user) {
    throw new Error('Usuário não encontrado');
  }
  return user;
}

export async function signUp(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email, password);

  await updateProfile(result.user, { displayName });

  const newUser: User = {
    id: result.user.uid,
    email: result.user.email || email,
    displayName,
    photoURL: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    following: [],
    followers: [],
    isPremium: false,
  };

  await setDoc(doc(firestore, 'users', result.user.uid), {
    ...newUser,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return newUser;
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

export async function getUserFromFirestore(userId: string): Promise<User | null> {
  const docRef = doc(firestore, 'users', userId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  const data = docSnap.data();
  return {
    id: docSnap.id,
    email: data.email,
    displayName: data.displayName,
    photoURL: data.photoURL || null,
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
    following: data.following || [],
    followers: data.followers || [],
    isPremium: data.isPremium || false,
  };
}

// Mock user for development/testing
export function getMockUser(): User {
  return {
    id: 'mock-user-001',
    email: 'demo@petwalk.com',
    displayName: 'Demo User',
    photoURL: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    following: ['mock-user-002'],
    followers: ['mock-user-002', 'mock-user-003'],
    isPremium: false,
  };
}
