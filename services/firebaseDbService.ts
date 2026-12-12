import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { logEvent } from 'firebase/analytics';
import type { User } from 'firebase/auth';
import type { GeneratedLyric } from '../types';
import { db, initFirebaseAnalytics } from './firebaseApp';

export { db };

function sanitizeForFirestore<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => sanitizeForFirestore(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      out[k] = sanitizeForFirestore(v);
    }
    return out as T;
  }
  return value;
}

function mapDocToLyric(idFallback: string, data: Record<string, any>): GeneratedLyric {
  const normalizedContent = typeof data.systemContent === 'string' && data.systemContent.length > 0
    ? data.systemContent
    : (typeof data.content === 'string' ? data.content : '');

  return {
    id: data.id || idFallback,
    title: data.title || 'Untitled Song',
    stylePrompt: data.stylePrompt || '',
    excludeStyles: data.excludeStyles || '',
    vocalGender: data.vocalGender || 'Not specified',
    weirdness: typeof data.weirdness === 'number' ? data.weirdness : 30,
    styleInfluence: typeof data.styleInfluence === 'number' ? data.styleInfluence : 70,
    content: normalizedContent,
    publishContent: typeof data.publishContent === 'string' ? data.publishContent : normalizedContent,
    systemContent: normalizedContent,
    songAnalysis: typeof data.songAnalysis === 'string' ? data.songAnalysis : '',
    intentCard: data.intentCard || undefined,
    energyPlan: Array.isArray(data.energyPlan) ? data.energyPlan : undefined,
    identityAnchorSuggestion: typeof data.identityAnchorSuggestion === 'string' ? data.identityAnchorSuggestion : undefined,
    iterationTip: typeof data.iterationTip === 'string' ? data.iterationTip : undefined,
    soulGate: data.soulGate || undefined,
    validationReport: data.validationReport || undefined,
    recommendedBpm: typeof data.recommendedBpm === 'number' ? data.recommendedBpm : undefined,
    recommendedModel: data.recommendedModel || undefined,
    recommendedMaxMode: typeof data.recommendedMaxMode === 'boolean' ? data.recommendedMaxMode : undefined,
    recommendedVariety: typeof data.recommendedVariety === 'number' ? data.recommendedVariety : undefined,
    recommendedDuration: typeof data.recommendedDuration === 'string' ? data.recommendedDuration : undefined,
    modelUsed: typeof data.modelUsed === 'string' ? data.modelUsed : undefined,
    timestamp: typeof data.timestamp === 'number' ? data.timestamp : Date.now(),
    input: data.input || {
      title: data.title || '',
      genre: 'Pop',
      moods: [],
      language: 'Thai Only',
      artist: '',
      theme: '',
      length: '3-4 min',
      keywords: [],
    },
  };
}

export function formatFirestoreError(error: unknown): string {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code?: unknown }).code) : '';
  const message = error instanceof Error ? error.message : String(error || '');
  if (code === 'permission-denied' || /PERMISSION_DENIED/i.test(message)) {
    return 'ไม่มีสิทธิ์เข้าถึง Cloud Firestore (ตรวจสอบว่าเปิด Firestore Database และเผยแพร่ firestore.rules แล้ว)';
  }
  if (code === 'unavailable') {
    return 'เครือข่ายขาดการเชื่อมต่อ ชิ้นงานถูกแคชในเครื่องและจะซิงค์อัตโนมัติเมื่อออนไลน์';
  }
  return message || 'เชื่อมต่อ Cloud Firestore ไม่สำเร็จ';
}

export async function logStudioAnalyticsEvent(eventName: string, params?: Record<string, string | number | boolean>): Promise<void> {
  try {
    const analytics = await initFirebaseAnalytics();
    if (analytics) {
      logEvent(analytics, eventName, params);
    }
  } catch {
    // Analytics must never interrupt songwriting workflows.
  }
}

export const saveUserProfileToFirestore = async (user: User): Promise<void> => {
  try {
    const userRef = doc(db, 'users', user.uid);
    await setDoc(
      userRef,
      sanitizeForFirestore({
        email: user.email || '',
        displayName: user.displayName || '',
        photoURL: user.photoURL || '',
        lastLoginAt: serverTimestamp(),
      }),
      { merge: true }
    );
  } catch (error) {
    console.warn('Could not update user profile in Firestore:', error);
  }
};

export const saveSongToFirestore = async (userId: string, lyric: GeneratedLyric) => {
  const songDocRef = doc(db, 'users', userId, 'songs', lyric.id);
  const payload = sanitizeForFirestore({
    id: lyric.id,
    title: lyric.title,
    stylePrompt: lyric.stylePrompt || '',
    excludeStyles: lyric.excludeStyles || '',
    vocalGender: lyric.vocalGender || '',
    weirdness: lyric.weirdness ?? 30,
    styleInfluence: lyric.styleInfluence ?? 70,
    content: lyric.systemContent || lyric.content,
    publishContent: lyric.publishContent || lyric.content,
    systemContent: lyric.systemContent || lyric.content,
    songAnalysis: lyric.songAnalysis || '',
    intentCard: lyric.intentCard,
    energyPlan: lyric.energyPlan,
    identityAnchorSuggestion: lyric.identityAnchorSuggestion,
    iterationTip: lyric.iterationTip,
    soulGate: lyric.soulGate,
    validationReport: lyric.validationReport,
    recommendedBpm: lyric.recommendedBpm,
    recommendedModel: lyric.recommendedModel,
    recommendedMaxMode: lyric.recommendedMaxMode,
    recommendedVariety: lyric.recommendedVariety,
    recommendedDuration: lyric.recommendedDuration,
    modelUsed: lyric.modelUsed,
    timestamp: lyric.timestamp || Date.now(),
    updatedAt: serverTimestamp(),
    input: lyric.input,
  });

  await setDoc(songDocRef, payload, { merge: true });
  return true;
};

/**
 * Subscribe to user's songs collection in real time using Firestore onSnapshot.
 */
export const subscribeToUserSongs = (
  userId: string,
  onSongs: (songs: GeneratedLyric[], meta: { fromCache: boolean; hasPendingWrites: boolean }) => void,
  onError?: (friendlyError: string) => void
): Unsubscribe => {
  const songsCol = collection(db, 'users', userId, 'songs');
  const q = query(songsCol, orderBy('timestamp', 'desc'));

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snapshot) => {
      const songs = snapshot.docs.map((docSnap) =>
        mapDocToLyric(docSnap.id, docSnap.data() as Record<string, any>)
      );
      onSongs(songs, {
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
      });
    },
    (error) => {
      console.error('Firestore real-time subscription error:', error);
      onError?.(formatFirestoreError(error));
    }
  );
};

export const fetchUserSongsFromFirestore = async (userId: string): Promise<GeneratedLyric[]> => {
  try {
    const songsCol = collection(db, 'users', userId, 'songs');
    const q = query(songsCol, orderBy('timestamp', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => mapDocToLyric(docSnap.id, docSnap.data() as Record<string, any>));
  } catch (error) {
    console.error('Error fetching songs from Firestore:', error);
    return [];
  }
};

export const deleteSongFromFirestore = async (userId: string, songId: string) => {
  const songDocRef = doc(db, 'users', userId, 'songs', songId);
  await deleteDoc(songDocRef);
  return true;
};

export const clearUserSongsFromFirestore = async (userId: string, songIds: string[]) => {
  if (songIds.length === 0) return true;
  const batch = writeBatch(db);
  for (const id of songIds) {
    batch.delete(doc(db, 'users', userId, 'songs', id));
  }
  await batch.commit();
  return true;
};
