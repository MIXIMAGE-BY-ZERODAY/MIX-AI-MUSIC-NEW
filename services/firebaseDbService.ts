import {
  get,
  onValue,
  ref,
  remove,
  serverTimestamp,
  set,
  type Unsubscribe,
} from 'firebase/database';
import { logEvent } from 'firebase/analytics';
import type { User } from 'firebase/auth';
import type { GeneratedLyric } from '../types';
import { initFirebaseAnalytics, rtdb } from './firebaseApp';

export { rtdb };

function safeRtdbKey(rawKey: string): string {
  return String(rawKey || Date.now()).replace(/[.#$\[\]/]/g, '_');
}

function sanitizeForRtdb<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => sanitizeForRtdb(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      out[k] = sanitizeForRtdb(v);
    }
    return out as T;
  }
  return value;
}

function mapRecordToLyric(idFallback: string, data: Record<string, any>): GeneratedLyric {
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
  if (code === 'PERMISSION_DENIED' || code === 'permission-denied' || /permission_denied/i.test(message)) {
    return 'ไม่มีสิทธิ์เขียน/อ่าน Realtime Database (ตั้งค่า Rules ใน Firebase > Realtime Database > Rules สำหรับ /users/$uid)';
  }
  if (code === 'NETWORK_ERROR' || code === 'unavailable') {
    return 'เครือข่ายขาดการเชื่อมต่อ ข้อมูลยังเก็บในเครื่องและจะซิงค์เมื่อออนไลน์';
  }
  return message || 'เชื่อมต่อ Firebase Realtime Database ไม่สำเร็จ';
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
    const profileRef = ref(rtdb, `users/${user.uid}/profile`);
    await set(
      profileRef,
      sanitizeForRtdb({
        email: user.email || '',
        displayName: user.displayName || '',
        photoURL: user.photoURL || '',
        lastLoginAt: serverTimestamp(),
      })
    );
  } catch (error) {
    console.warn('Could not update user profile in Realtime Database:', error);
  }
};

export const saveSongToFirestore = async (userId: string, lyric: GeneratedLyric) => {
  const safeId = safeRtdbKey(lyric.id);
  const songRef = ref(rtdb, `users/${userId}/songs/${safeId}`);
  const payload = sanitizeForRtdb({
    id: safeId,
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

  await set(songRef, payload);
  return true;
};

/**
 * Subscribe to user's songs in Firebase Realtime Database via onValue().
 */
export const subscribeToUserSongs = (
  userId: string,
  onSongs: (songs: GeneratedLyric[], meta: { fromCache: boolean; hasPendingWrites: boolean }) => void,
  onError?: (friendlyError: string) => void
): Unsubscribe => {
  const songsRef = ref(rtdb, `users/${userId}/songs`);

  return onValue(
    songsRef,
    (snapshot) => {
      const val = snapshot.val() as Record<string, Record<string, any>> | null;
      const songs: GeneratedLyric[] = val
        ? Object.entries(val)
          .filter(([, item]) => item && typeof item === 'object')
          .map(([key, item]) => mapRecordToLyric(key, item))
          .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
        : [];

      onSongs(songs, {
        fromCache: false,
        hasPendingWrites: false,
      });
    },
    (error) => {
      console.error('Firebase Realtime Database subscription error:', error);
      onError?.(formatFirestoreError(error));
    }
  );
};

export const fetchUserSongsFromFirestore = async (userId: string): Promise<GeneratedLyric[]> => {
  try {
    const snapshot = await get(ref(rtdb, `users/${userId}/songs`));
    const val = snapshot.val() as Record<string, Record<string, any>> | null;
    if (!val) return [];
    return Object.entries(val)
      .filter(([, item]) => item && typeof item === 'object')
      .map(([key, item]) => mapRecordToLyric(key, item))
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  } catch (error) {
    console.error('Error fetching songs from Realtime Database:', error);
    return [];
  }
};

export const deleteSongFromFirestore = async (userId: string, songId: string) => {
  const safeId = safeRtdbKey(songId);
  await remove(ref(rtdb, `users/${userId}/songs/${safeId}`));
  return true;
};

export const clearUserSongsFromFirestore = async (userId: string, _songIds: string[]) => {
  await remove(ref(rtdb, `users/${userId}/songs`));
  return true;
};
