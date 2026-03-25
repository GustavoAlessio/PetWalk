import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  doc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  arrayUnion,
  arrayRemove,
  increment,
  serverTimestamp,
  DocumentSnapshot,
} from 'firebase/firestore';
import { firestore } from './firebase';
import { Post, Comment, User, Pet } from '../types';
import { getLevelByKm } from '../utils/levels';
import { LEVELS } from '../utils/constants';

export async function createPost(
  userId: string,
  postData: Omit<Post, 'id' | 'likes' | 'commentCount' | 'createdAt'>
): Promise<Post> {
  const newPost: Omit<Post, 'id'> = {
    ...postData,
    likes: [],
    commentCount: 0,
    createdAt: new Date(),
  };

  try {
    const docRef = await addDoc(collection(firestore, 'posts'), {
      ...newPost,
      createdAt: serverTimestamp(),
    });
    return { ...newPost, id: docRef.id };
  } catch (error) {
    return { ...newPost, id: `local-${Date.now()}` };
  }
}

export async function getPosts(
  filter: 'recent' | 'popular' | 'friends',
  userFollowing: string[],
  lastDoc?: DocumentSnapshot,
  pageSize = 10
): Promise<{ posts: Post[]; lastDoc: DocumentSnapshot | null }> {
  try {
    let q;

    if (filter === 'friends' && userFollowing.length > 0) {
      q = query(
        collection(firestore, 'posts'),
        where('ownerId', 'in', userFollowing.slice(0, 10)), // Firestore limit
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      );
    } else if (filter === 'popular') {
      q = query(
        collection(firestore, 'posts'),
        orderBy('createdAt', 'desc'),
        limit(pageSize * 3)
      );
    } else {
      q = query(
        collection(firestore, 'posts'),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      );
    }

    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }

    const snapshot = await getDocs(q);
    let posts = snapshot.docs.map((d) => mapDocToPost(d));

    if (filter === 'popular') {
      posts = posts.sort((a, b) => b.likes.length - a.likes.length).slice(0, pageSize);
    }

    const newLastDoc = snapshot.docs[snapshot.docs.length - 1] || null;
    return { posts, lastDoc: newLastDoc };
  } catch (error) {
    return { posts: getMockPosts(), lastDoc: null };
  }
}

export async function likePost(postId: string, userId: string, isLiked: boolean): Promise<void> {
  try {
    const postRef = doc(firestore, 'posts', postId);
    await updateDoc(postRef, {
      likes: isLiked ? arrayRemove(userId) : arrayUnion(userId),
    });
  } catch (error) {
    console.warn('Could not update like:', error);
  }
}

export async function addComment(
  postId: string,
  userId: string,
  displayName: string,
  photoURL: string | null,
  petName: string,
  content: string
): Promise<Comment> {
  const comment: Omit<Comment, 'id'> = {
    postId,
    ownerId: userId,
    ownerDisplayName: displayName,
    ownerPhotoURL: photoURL,
    petName,
    content,
    createdAt: new Date(),
  };

  try {
    const docRef = await addDoc(collection(firestore, `posts/${postId}/comments`), {
      ...comment,
      createdAt: serverTimestamp(),
    });

    await updateDoc(doc(firestore, 'posts', postId), {
      commentCount: increment(1),
    });

    return { ...comment, id: docRef.id };
  } catch (error) {
    return { ...comment, id: `local-${Date.now()}` };
  }
}

export async function getComments(postId: string): Promise<Comment[]> {
  try {
    const q = query(
      collection(firestore, `posts/${postId}/comments`),
      orderBy('createdAt', 'asc'),
      limit(50)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        postId: data.postId,
        ownerId: data.ownerId,
        ownerDisplayName: data.ownerDisplayName,
        ownerPhotoURL: data.ownerPhotoURL || null,
        petName: data.petName,
        content: data.content,
        createdAt: data.createdAt?.toDate() || new Date(),
      } as Comment;
    });
  } catch (error) {
    return getMockComments(postId);
  }
}

export async function followUser(
  currentUserId: string,
  targetUserId: string,
  isFollowing: boolean
): Promise<void> {
  try {
    const currentUserRef = doc(firestore, 'users', currentUserId);
    const targetUserRef = doc(firestore, 'users', targetUserId);

    if (isFollowing) {
      await updateDoc(currentUserRef, { following: arrayRemove(targetUserId) });
      await updateDoc(targetUserRef, { followers: arrayRemove(currentUserId) });
    } else {
      await updateDoc(currentUserRef, { following: arrayUnion(targetUserId) });
      await updateDoc(targetUserRef, { followers: arrayUnion(currentUserId) });
    }
  } catch (error) {
    console.warn('Could not update follow status:', error);
  }
}

export async function getUserProfile(userId: string): Promise<{ user: User; pet: Pet | null } | null> {
  try {
    const userRef = doc(firestore, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) return null;

    const userData = userSnap.data();
    const user: User = {
      id: userSnap.id,
      email: userData.email,
      displayName: userData.displayName,
      photoURL: userData.photoURL || null,
      createdAt: userData.createdAt?.toDate() || new Date(),
      updatedAt: userData.updatedAt?.toDate() || new Date(),
      following: userData.following || [],
      followers: userData.followers || [],
      isPremium: userData.isPremium || false,
    };

    const petsQuery = query(
      collection(firestore, 'pets'),
      where('ownerId', '==', userId),
      limit(1)
    );
    const petsSnap = await getDocs(petsQuery);
    const pet = petsSnap.docs.length > 0 ? mapDocToPet(petsSnap.docs[0]) : null;

    return { user, pet };
  } catch (error) {
    return null;
  }
}

function mapDocToPost(d: DocumentSnapshot): Post {
  const data = d.data()!;
  return {
    id: d.id,
    ownerId: data.ownerId,
    petId: data.petId,
    petName: data.petName,
    petPhotoURL: data.petPhotoURL || null,
    ownerDisplayName: data.ownerDisplayName,
    content: data.content,
    mediaURL: data.mediaURL || null,
    mediaType: data.mediaType || null,
    postType: data.postType,
    walkData: data.walkData || undefined,
    achievementData: data.achievementData || undefined,
    likes: data.likes || [],
    commentCount: data.commentCount || 0,
    createdAt: data.createdAt?.toDate() || new Date(),
    level: data.level || getLevelByKm(0),
  };
}

function mapDocToPet(d: DocumentSnapshot): Pet {
  const data = d.data()!;
  return {
    id: d.id,
    ownerId: data.ownerId,
    name: data.name,
    breed: data.breed,
    age: data.age,
    weight: data.weight,
    photoURL: data.photoURL || null,
    totalKm: data.totalKm || 0,
    totalPoints: data.totalPoints || 0,
    currentStreak: data.currentStreak || 0,
    longestStreak: data.longestStreak || 0,
    createdAt: data.createdAt?.toDate() || new Date(),
  };
}

export function getMockPosts(): Post[] {
  const now = new Date();
  return [
    {
      id: 'post-001',
      ownerId: 'user-002',
      petId: 'pet-002',
      petName: 'Buddy',
      petPhotoURL: null,
      ownerDisplayName: 'Maria Silva',
      content: 'Que passeio incrível hoje de manhã! Buddy adorou o parque novo, ficamos 40 minutos explorando cada cantinho 🐕💨 Ele tá cada dia mais animado!',
      mediaURL: null,
      mediaType: null,
      postType: 'walk',
      walkData: {
        distance: 2800,
        duration: 2400,
        avgSpeed: 1.17,
        mapSnapshotURL: null,
      },
      likes: ['user-001', 'user-003', 'user-004', 'user-005'],
      commentCount: 3,
      createdAt: new Date(now.getTime() - 2 * 3600000),
      level: LEVELS[0],
    },
    {
      id: 'post-002',
      ownerId: 'user-003',
      petId: 'pet-003',
      petName: 'Luna',
      petPhotoURL: null,
      ownerDisplayName: 'João Santos',
      content: 'Luna tomou banho hoje e ficou linda demais! Cheirosa e feliz ✨🛁 Ela ama os cuidados!',
      mediaURL: null,
      mediaType: null,
      postType: 'daily',
      likes: ['user-001', 'user-002'],
      commentCount: 1,
      createdAt: new Date(now.getTime() - 5 * 3600000),
      level: LEVELS[1],
    },
    {
      id: 'post-003',
      ownerId: 'user-004',
      petId: 'pet-004',
      petName: 'Max',
      petPhotoURL: null,
      ownerDisplayName: 'Ana Costa',
      content: '🏆 Max acabou de desbloquear a conquista "10 km Percorridos"! Que orgulho do meu guerreiro!',
      mediaURL: null,
      mediaType: null,
      postType: 'achievement',
      achievementData: {
        achievementId: 'km_10',
        achievementName: '10 km Percorridos',
        achievementEmoji: '📍',
      },
      likes: ['user-001', 'user-002', 'user-003', 'user-005', 'user-006'],
      commentCount: 5,
      createdAt: new Date(now.getTime() - 8 * 3600000),
      level: LEVELS[0],
    },
    {
      id: 'post-004',
      ownerId: 'user-005',
      petId: 'pet-005',
      petName: 'Thor',
      petPhotoURL: null,
      ownerDisplayName: 'Pedro Alves',
      content: 'Passeio noturno com Thor foi mágico! As ruas desertas, a brisa fresca... ele ama demais! 🌙🐾',
      mediaURL: null,
      mediaType: null,
      postType: 'walk',
      walkData: {
        distance: 3200,
        duration: 2700,
        avgSpeed: 1.18,
        mapSnapshotURL: null,
      },
      likes: ['user-001', 'user-002'],
      commentCount: 2,
      createdAt: new Date(now.getTime() - 12 * 3600000),
      level: LEVELS[2],
    },
  ];
}

function getMockComments(postId: string): Comment[] {
  return [
    {
      id: 'comment-001',
      postId,
      ownerId: 'user-002',
      ownerDisplayName: 'Maria Silva',
      ownerPhotoURL: null,
      petName: 'Buddy',
      content: 'Que lindo! 🐾❤️',
      createdAt: new Date(Date.now() - 1800000),
    },
    {
      id: 'comment-002',
      postId,
      ownerId: 'user-003',
      ownerDisplayName: 'João Santos',
      ownerPhotoURL: null,
      petName: 'Luna',
      content: 'Parabéns! Continue assim! 🎉',
      createdAt: new Date(Date.now() - 900000),
    },
  ];
}
