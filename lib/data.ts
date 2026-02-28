import { db } from './firebase-admin';
import { Game, User } from './definitions';

// These now pull from Firestore collections "games" and "users"

export async function getGames(): Promise<Game[]> {
  try {
    const snapshot = await db.collection('games').orderBy('createdAt', 'desc').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Game));
  } catch (error) {
    console.error('Error fetching games from Firestore:', error);
    return [];
  }
}

export async function getUsers(): Promise<User[]> {
  try {
    const snapshot = await db.collection('users').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
  } catch (error) {
    console.error('Error fetching users from Firestore:', error);
    return [];
  }
}