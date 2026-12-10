import { getFirestore, collection, doc, setDoc, getDocs, deleteDoc, query, orderBy } from 'firebase/firestore';
import { initializeApp, getApps, getApp } from 'firebase/app';
import firebaseConfig from '../firebase-applet-config.json';
import { GeneratedLyric } from '../types';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const saveSongToFirestore = async (userId: string, lyric: GeneratedLyric) => {
  try {
    const songDocRef = doc(db, 'users', userId, 'songs', lyric.id);
    await setDoc(songDocRef, {
      id: lyric.id,
      title: lyric.title,
      stylePrompt: lyric.stylePrompt || '',
      excludeStyles: lyric.excludeStyles || '',
      vocalGender: lyric.vocalGender || '',
      weirdness: lyric.weirdness ?? 50,
      styleInfluence: lyric.styleInfluence ?? 50,
      content: lyric.content,
      songAnalysis: lyric.songAnalysis || '',
      timestamp: lyric.timestamp || Date.now(),
      input: lyric.input
    });
    return true;
  } catch (error) {
    console.error('Error saving song to Firestore:', error);
    throw error;
  }
};

export const fetchUserSongsFromFirestore = async (userId: string): Promise<GeneratedLyric[]> => {
  try {
    const songsCol = collection(db, 'users', userId, 'songs');
    const q = query(songsCol, orderBy('timestamp', 'desc'));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(docSnap => {
      const data = docSnap.data();
      return {
        id: data.id || docSnap.id,
        title: data.title || 'Untitled Song',
        stylePrompt: data.stylePrompt || '',
        excludeStyles: data.excludeStyles || '',
        vocalGender: data.vocalGender || 'Not specified',
        weirdness: data.weirdness ?? 50,
        styleInfluence: data.styleInfluence ?? 50,
        content: data.content || '',
        songAnalysis: data.songAnalysis || '',
        timestamp: data.timestamp || Date.now(),
        input: data.input || {
          title: data.title,
          genre: 'Pop',
          moods: [],
          language: 'Thai Only',
          artist: '',
          theme: '',
          length: '3-4 min',
          keywords: []
        }
      } as GeneratedLyric;
    });
  } catch (error) {
    console.error('Error fetching songs from Firestore:', error);
    return [];
  }
};

export const deleteSongFromFirestore = async (userId: string, songId: string) => {
  try {
    const songDocRef = doc(db, 'users', userId, 'songs', songId);
    await deleteDoc(songDocRef);
    return true;
  } catch (error) {
    console.error('Error deleting song from Firestore:', error);
    throw error;
  }
};
