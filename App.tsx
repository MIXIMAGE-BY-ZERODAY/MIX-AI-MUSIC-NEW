import React, { useState, useEffect, useRef } from 'react';
import { SongInput, GeneratedLyric, AppState, normalizeSunoModel } from './types';
import LyricForm from './components/LyricForm';
import SongwritingWorkbench from './components/SongwritingWorkbench';
import LyricDisplay from './components/LyricDisplay';
import { SongStyleModal } from './components/SongStyleModal';
import { InspirationModal } from './components/InspirationModal';
import { SongStylePreset, InspirationPreset } from './data/presetData';
import { clearDeepSeekApiKey, generateThaiLyrics, getSavedDeepSeekApiKey } from './services/deepseekService';
import { clearStudioPinSession, hasStudioPinSession } from './services/accessService';
import PinGate from './components/PinGate';
import { SettingsPanel } from './components/SettingsPanel';
import { ArchitectureModal } from './components/ArchitectureModal';
import { SongwritingLogicModal } from './components/SongwritingLogicModal';
import { 
  Music, Sparkles, History, Crown, HelpCircle, Bell, ChevronRight, 
  LogOut, Play, Pause, MoreVertical, Folder, Sliders, Wand2, PenTool, 
  Users, ShieldCheck, Clock, Check, Star, Headphones, Volume2, ArrowRight,
  X, Dices, Info, Zap, Download, FileText, Trash2, Youtube, Facebook, ExternalLink,
  Layers, BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from 'firebase/auth';
import { googleSignIn, initAuth, logout } from './services/googleAuthService';
import {
  clearUserSongsFromFirestore,
  deleteSongFromFirestore,
  formatFirestoreError,
  logStudioAnalyticsEvent,
  saveSongToFirestore,
  saveUserProfileToFirestore,
  subscribeToUserSongs,
} from './services/firebaseDbService';
import { initFirebaseAnalytics } from './services/firebaseApp';
import { normalizeSunoLyrics } from './services/sunoFormatting';

const SAMPLE_RECENT_SONGS: Array<{
  id: string;
  title: string;
  genre: string;
  duration: string;
  rawItem: GeneratedLyric;
}> = [
  { 
    id: '1', 
    title: 'ก้าวไปไม่หยุดฝัน', 
    genre: 'Pop, Hip-hop', 
    duration: '03:28',
    rawItem: {
      id: '1',
      title: 'ก้าวไปไม่หยุดฝัน',
      stylePrompt: 'Modern Thai T-Pop mixed with Hip-hop, 128 BPM, punchy 808 bass, energetic acoustic guitar, bright synth leads, catchy melodic chorus, crystal clear male vocal',
      excludeStyles: 'screaming, metal distortion, slow ballad, low quality',
      vocalGender: 'Male',
      weirdness: 50,
      styleInfluence: 50,
      timestamp: Date.now() - 3600000,
      input: {
        title: 'ก้าวไปไม่หยุดฝัน',
        artist: 'Modern Thai Pop',
        genre: 'Pop, Hip-hop' as any,
        moods: ['สดใส (Bright)', 'มีความหวัง (Hopeful)'],
        length: '3-4 min' as any,
        theme: 'ความรักตัวเอง, ก้าวผ่านอุปสรรค, ความฝัน',
        language: 'Thai Only' as any,
        keywords: ['ความฝัน', 'แสงสว่าง'],
        mode: 'create'
      },
      content: `[Intro - 0:00 to 0:15]
(เสียงกีตาร์โปร่งใส กังวาน ล่องลอย พร้อมเสียงสังเคราะห์ละมุน)
(เสียงฮัมร้องเบาๆ สไตล์โมเดิร์นป็อป)
(ดา... ดา... ดา... ฮู...)

[Verse 1 - 0:15 to 0:42]
(กลองบีทนุ่มนวล เบสเดินชัดเจน เสียงร้องถ่ายทอดอารมณ์ลึกซึ้ง)
มองดูเงาตัวเองในกระจกเงา
กี่คืนวันที่เคยเหน็บหนาวและเดียวดาย
เก็บความเจ็บปวดซ่อนไว้ในรอยยิ้มเรื่อยไป
ไม่เคยมีใครรู้ข้างในใจ... ล้าเพียงใด

[Pre-Chorus - 0:42 to 0:58]
(เสียงคีย์บอร์ดเร่งจังหวะ เสียงกวาดซินธ์ไต่ระดับสร้างพลัง)
แต่เสียงในหัวใจบอกว่าอย่ายอมแพ้
บทเรียนที่แปรเปลี่ยนเป็นแรงผลักดัน
วันที่มืดมิดที่สุด กำลังจะพ้นผ่าน
รุ่งอรุณกำลังส่องแสงมาทักทาย!

[Chorus - 0:58 to 1:30]
(จังหวะดร็อปเต็มพลัง! ท่อนฮุคติดหู เสียงประสานแน่น เร้าอารมณ์)
ก้าวไปไม่หยุดฝัน ส่องประกายให้ก้องฟ้า!
ข้ามผ่านคืนมืดมิด ด้วยสองมือและหัวใจ
จุดประกายพลังใจ สู้ไปด้วยศรัทธา!
ไม่มีกำแพงใดขวางกั้นความฝันเรา
ตราบใดที่ดวงใจดวงนี้ ยังเต้นอยู่เพื่อวันพรุ่งนี้!

[Verse 2 - 1:30 to 1:55]
(จังหวะสแน็ปนิ้วและริฟฟ์กีตาร์สำเนียงไทยร่วมสมัย)
คำสบประมาทที่เคยได้ยินในอดีต
เป็นแค่สายลมที่พัดผ่านไปไม่หวนคืน
ก้าวเดินบนทางที่เราเลือกยืน
สร้างตำนานบทใหม่ด้วยความภูมิใจ

[Bridge - 1:55 to 2:20]
(ดนตรีลดรูปเหลือเพียงเปียโนนุ่มละมุน เสียงร้องเดี่ยวโชว์เรนจ์เสียง)
(Vocal Runs / Ad-libs โชว์พลัง)
แม้ต้องล้มลงอีกกี่หน... ฉันจะไม่ยอมหันหลังกลับ
มองตรงไปข้างหน้า... ปลายทางนั้นคือฝันของเรา!
(เสียงกลองระรัวส่งเข้าฮุคสุดท้าย!)

[Chorus - 2:20 to 2:55]
(ดนตรีโหมเต็มสเกล พลังเสียงร้องสูงสุด ประสานเสียงกังวาน)
ก้าวไปไม่หยุดฝัน ส่องประกายให้ก้องฟ้า!
ข้ามผ่านคืนมืดมิด ด้วยสองมือและหัวใจ
จุดประกายพลังใจ สู้ไปด้วยศรัทธา!
ไม่มีกำแพงใดขวางกั้นความฝันเรา
ตราบใดที่ดวงใจดวงนี้ ยังเต้นอยู่เพื่อวันพรุ่งนี้!

[Outro - 2:55 to 3:28]
(เสียงดนตรีค่อยๆ ผ่อนลง กีตาร์โปร่งคอร์ดสุดท้ายพร้อมเสียงสะท้อนนุ่มนวล)
เพื่อวันพรุ่งนี้... ของเรา
(Shining bright forever...)
(ดนตรีค่อยๆ เฟดเบาลงอย่างนุ่มนวล)`
    }
  },
  { 
    id: '2', 
    title: 'Time Slip Love', 
    genre: 'R&B, Pop', 
    duration: '03:41',
    rawItem: {
      id: '2',
      title: 'Time Slip Love',
      stylePrompt: 'Thai R&B Soul, 95 BPM, smooth neo-soul Fender Rhodes chords, finger snaps, warm sub-bass, emotional vocal runs, late night city vibes',
      excludeStyles: 'screaming, harsh rock, EDM drop',
      vocalGender: 'Female',
      weirdness: 50,
      styleInfluence: 50,
      timestamp: Date.now() - 7200000,
      input: {
        title: 'Time Slip Love',
        artist: 'Silk R&B Vocal',
        genre: 'R&B' as any,
        moods: ['โรแมนติก (Romantic)', 'ชวนฝัน (Ethereal)'],
        length: '3-4 min' as any,
        theme: 'ความรักที่ข้ามกาลเวลา',
        language: 'Thai-English Mix' as any,
        keywords: ['นาฬิกา', 'ดวงดาว'],
        mode: 'create'
      },
      content: `[Intro - 0:00 to 0:16]
(Smooth Rhodes electric piano, vinyl crackle, subtle synth bass)
(Yeah... Time slipping away... but you stay with me)

[Verse 1 - 0:16 to 0:45]
(Silky breathy vocals, laid-back groove, finger snapping)
เหมือนเวลาหยุดหมุนในตอนสบตา
ท่ามกลางผู้คนนับล้านที่เดินผ่านมา
มีเพียงเธอคนเดียวที่ใจใฝ่หา
Like a sweet melody in the midnight rain

[Pre-Chorus - 0:45 to 1:02]
(Rising synth pad, 808 kick softly enters)
นาฬิกาจะเดินต่อไปข้างหน้า
แต่ความทรงจำยังชัดเจนไม่ลบเลือน
Every single second reminds me of you

[Chorus - 1:02 to 1:35]
(Smooth R&B groove drops, rich harmonies, catchy hook)
Time Slip Love ข้ามผ่านกาลเวลา
ต่อให้โลกเปลี่ยนไป ใจฉันยังศรัทธา
Every heartbeat calling out your name
ในความเงียบงัน... มีเพียงรักเราที่ไม่เปลี่ยนไป

[Verse 2 - 1:35 to 2:00]
(Gentle hi-hat rolls, smooth vocal runs)
กี่ฤดูกาลที่พัดผ่านหัวใจ
ไม่เคยมีใครแทนที่เธอได้เลย
คำสัญญาที่กระซิบในสายลม
ยังก้องในใจ... ตลอดกาล

[Bridge - 2:00 to 2:25]
(Stripped down piano and vocal, soaring falsetto)
ต่อให้ห่างไกลหมื่นแสนไมล์...
หัวใจยังอยู่ที่เดิมเคียงข้างเธอ
(Smooth beat returns!)

[Chorus - 2:25 to 3:05]
(Full emotion, lush vocal harmonies, warm 808 bass)
Time Slip Love ข้ามผ่านกาลเวลา
ต่อให้โลกเปลี่ยนไป ใจฉันยังศรัทธา
Every heartbeat calling out your name
ในความเงียบงัน... มีเพียงรักเราที่ไม่เปลี่ยนไป

[Outro - 3:05 to 3:41]
(Rhodes chords ringing out, soft vocal ad-libs)
Never let you go...
(Fade out with sweet echo)`
    }
  },
  { 
    id: '3', 
    title: 'แค่รอยยิ้ม โลกก็สดใส', 
    genre: 'Pop', 
    duration: '03:14',
    rawItem: {
      id: '3',
      title: 'แค่รอยยิ้ม โลกก็สดใส',
      stylePrompt: 'Upbeat Acoustic Pop, 115 BPM, bright ukulele strumming, cheerful whistling, handclaps, wholesome positive energy',
      excludeStyles: 'heavy metal, melancholic sad, autotune distortion',
      vocalGender: 'Female',
      weirdness: 50,
      styleInfluence: 50,
      timestamp: Date.now() - 14400000,
      input: {
        title: 'แค่รอยยิ้ม โลกก็สดใส',
        artist: 'Bright Cheerful Vocal',
        genre: 'Pop' as any,
        moods: ['สดใส (Bright)', 'ร่าเริง (Cheerful)'],
        length: '3-4 min' as any,
        theme: 'รอยยิ้มและความสดใสในทุกวัน',
        language: 'Thai Only' as any,
        keywords: ['รอยยิ้ม', 'แดดเช้า'],
        mode: 'create'
      },
      content: `[Intro - 0:00 to 0:14]
(เสียงผิวปากใสๆ พร้อมคอร์ดอูคูเลเล่เริงร่า เสียงปรบมือตามจังหวะ)

[Verse 1 - 0:14 to 0:40]
(ดนตรีโปร่งเบาสบาย เสียงร้องสดใสเหมือนแดดยามเช้า)
ตื่นขึ้นมารับแสงตะวันอุ่นๆ
เปิดหน้าต่างรับลมเย็นที่พัดมา
ทักทายดอกไม้ที่ริมรั้วริมทาง
วันนี้ต้องเป็นวันที่ดีแน่นอน!

[Chorus - 0:40 to 1:12]
(จังหวะสนุกสนาน ชวนเต้นตาม ฮุคติดหู ร้องตามง่าย)
แค่เพียงรอยยิ้ม โลกก็สดใสขึ้นทันตา
ลืมความเหนื่อยล้า แล้วหัวเราะให้ดังๆ
ส่งต่อความสุขให้ใครต่อใครรอบตัว
เพราะความสดใส... เริ่มต้นที่ใจเราเอง!`
    }
  },
  { 
    id: '4', 
    title: 'Broken but Strong', 
    genre: 'Hip-hop', 
    duration: '03:36',
    rawItem: {
      id: '4',
      title: 'Broken but Strong',
      stylePrompt: 'Thai Hip-hop Trap, 132 BPM, rolling 808 bass, fast hi-hats, minor piano loop, aggressive yet inspiring flow',
      excludeStyles: 'cheerful kids pop, country guitar',
      vocalGender: 'Male',
      weirdness: 50,
      styleInfluence: 50,
      timestamp: Date.now() - 28800000,
      input: {
        title: 'Broken but Strong',
        artist: 'T-Hop Rapper',
        genre: 'Hip-hop' as any,
        moods: ['เข้มแข็ง (Strong)', 'ทรงพลัง (Powerful)'],
        length: '3-4 min' as any,
        theme: 'การลุกขึ้นใหม่จากความล้มเหลว',
        language: 'Thai-English Mix' as any,
        keywords: ['แผลเป็น', 'ชัยชนะ'],
        mode: 'create'
      },
      content: `[Intro - 0:00 to 0:15]
(Heavy 808 sub bass drop, dark melodic piano riff)
(Yeah... You thought I was done? Watch this.)

[Verse 1 - 0:15 to 0:45]
(Fast confident flow, crisp snare hits)
ล้มลงบนพื้น รอยแผลเต็มตัว
แต่ไม่มีสักคำที่หัวใจจะยอมกลัว
บทเรียนชีวิตแลกมาด้วยหยาดเหงื่อ
ทุกคำสบประมาทกลายเป็นเชื้อเพลิงในอก!

[Chorus - 0:45 to 1:15]
(Explosive trap chorus, booming bassline)
Broken but Strong! เราไม่มีวันถอย
มองไปข้างหน้า ความหวังยังลอย
จุดไฟในใจให้ลุกโชนอีกครั้ง
นี่คือเส้นทาง... ของผู้ชนะ!`
    }
  },
  { 
    id: '5', 
    title: 'Dreams in Tokyo', 
    genre: 'Lofi, Chill', 
    duration: '02:54',
    rawItem: {
      id: '5',
      title: 'Dreams in Tokyo',
      stylePrompt: 'Lofi Hip-Hop, 82 BPM, dusty vinyl crackle, mellow electric piano, tape saturation, ambient rain sounds, chill nocturnal mood',
      excludeStyles: 'screaming, fast metal, loud club EDM',
      vocalGender: 'Female',
      weirdness: 50,
      styleInfluence: 50,
      timestamp: Date.now() - 57600000,
      input: {
        title: 'Dreams in Tokyo',
        artist: 'Lofi Chill Vocal',
        genre: 'Lo-fi' as any,
        moods: ['สบายๆ (Chill)', 'ชวนฝัน (Ethereal)'],
        length: '3-4 min' as any,
        theme: 'ค่ำคืนในโตเกียว เสียงฝนและกาแฟ',
        language: 'Thai Only' as any,
        keywords: ['กาแฟ', 'ฝนพรำ'],
        mode: 'create'
      },
      content: `[Intro - 0:00 to 0:20]
(เสียงฝนพรำเบาๆ เสียงแผ่นเสียงเปาะแปะ คอร์ดเปียโนโลไฟอุ่นๆ)

[Verse 1 - 0:20 to 0:50]
(เสียงร้องกระซิบเบาๆ จังหวะชิลล์ สบาย ผ่อนคลาย)
จิบกาแฟอุ่นในคืนฝนพรำ
แสงไฟนีออนสะท้อนบนพื้นถนน
คิดถึงรอยยิ้มของใครบางคน
ที่ลอยมาในความทรงจำแสนไกล...`
    }
  },
];

const SAMPLE_LYRICS = [
  "ในคืนที่แสงดาวส่องลงมา ใจฉันยังคงคิดถึงเธอเสมอ ทุกความทรงจำยังชัดเจน ไม่เคยจางหายไปจากใจ",
  "ฉันจะก้าวต่อไป แม้จะเหนื่อยแค่ไหน ปล่อยอดีตไว้ข้างหลัง ไม่มองย้อนกลับ อนาคตที่ดี รอฉันอยู่ข้างหน้า เชื่อในตัวเอง แล้วไปให้ถึงฝัน",
  "เสียงหัวใจบอกฉัน ว่าเธอคือคำตอบ ทุกสิ่งที่ตามหา เจอในวันที่กอดเธอ ไม่ต้องการอะไร นอกจากมีเธอข้างกัน แค่เพียงเท่านี้ ก็พอแล้วสำหรับฉัน",
  "ฝนตกลงมาบดบังน้ำตาที่ไหล ไม่มีใครรู้ว่าข้างในเจ็บแค่ไหน ยิ้มให้ทุกคน แต่ข้างในแหลกสลาย รอคอยแสงสว่างเข้ามาแทนที่ความมืดมน",
  "กาแฟแก้วเดิม ที่โต๊ะริมต่างหน้า ความทรงจำของสองเรายังคงลอยวน ลมหนาวพัดมา ตอกย้ำว่าเธอไม่อยู่ตรงนี้อีกแล้ว"
];

const FORMATTED_SAMPLE_RECENT_SONGS = SAMPLE_RECENT_SONGS.map((song) => ({
  ...song,
  rawItem: { ...song.rawItem, content: normalizeSunoLyrics(song.rawItem.content) },
}));

const safeLyricInput = (raw: any, fallbackTitle = ''): SongInput => ({
  title: typeof raw?.title === 'string' ? raw.title : fallbackTitle,
  artist: typeof raw?.artist === 'string' ? raw.artist : '',
  genre: typeof raw?.genre === 'string' && raw.genre.trim() ? raw.genre : 'Pop',
  moods: Array.isArray(raw?.moods) ? raw.moods.filter((m: unknown) => typeof m === 'string') : [],
  length: (typeof raw?.length === 'string' ? raw.length : '3-4 min') as SongInput['length'],
  theme: typeof raw?.theme === 'string' ? raw.theme : '',
  language: (typeof raw?.language === 'string' ? raw.language : 'Thai Only') as SongInput['language'],
  keywords: Array.isArray(raw?.keywords) ? raw.keywords.filter((k: unknown) => typeof k === 'string') : [],
  mode: raw?.mode,
  sunoSettings: raw?.sunoSettings,
});

const sanitizeStoredLyric = (raw: any): GeneratedLyric | null => {
  if (!raw || typeof raw !== 'object') return null;
  const rawText = typeof raw.systemContent === 'string' && raw.systemContent
    ? raw.systemContent
    : (typeof raw.content === 'string' ? raw.content : '');
  const content = normalizeSunoLyrics(rawText);
  const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'เพลงที่บันทึกไว้';
  return {
    ...raw,
    id: typeof raw.id === 'string' && raw.id ? raw.id : String(raw.timestamp || Date.now()),
    title,
    stylePrompt: typeof raw.stylePrompt === 'string' ? raw.stylePrompt : '',
    excludeStyles: typeof raw.excludeStyles === 'string' ? raw.excludeStyles : '',
    vocalGender: typeof raw.vocalGender === 'string' ? raw.vocalGender : 'Not specified',
    weirdness: typeof raw.weirdness === 'number' && Number.isFinite(raw.weirdness) ? raw.weirdness : 30,
    styleInfluence: typeof raw.styleInfluence === 'number' && Number.isFinite(raw.styleInfluence) ? raw.styleInfluence : 70,
    content,
    systemContent: content,
    publishContent: typeof raw.publishContent === 'string' ? raw.publishContent : content,
    timestamp: typeof raw.timestamp === 'number' && Number.isFinite(raw.timestamp) ? raw.timestamp : Date.now(),
    input: safeLyricInput(raw.input, title),
  };
};

const App: React.FC = () => {
  const [pinAccess, setPinAccess] = useState<'checking' | 'locked' | 'unlocked'>('checking');
  const [user, setUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [hasDeepSeekKey, setHasDeepSeekKey] = useState(() => Boolean(getSavedDeepSeekApiKey()));
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'local' | 'connecting' | 'synced' | 'offline-cache' | 'error'>('local');
  const [cloudSyncNote, setCloudSyncNote] = useState<string>('บันทึกในเบราว์เซอร์ (เข้าสู่ระบบเพื่อซิงค์คลาวด์)');
  const mergedInitialCloudUidRef = useRef<string | null>(null);
  const historyRef = useRef<GeneratedLyric[]>([]);

  const [activeThemeInput, setActiveThemeInput] = useState<string>('');
  const [activeLyricsInput, setActiveLyricsInput] = useState<string>('');
  const [activeMode, setActiveMode] = useState<'create' | 'tune' | 'complete'>('create');
  const [genreTrigger, setGenreTrigger] = useState<string>('');

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isLyricModalOpen, setIsLyricModalOpen] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isArchitectureOpen, setIsArchitectureOpen] = useState(false);
  const [isSongwritingPdfOpen, setIsSongwritingPdfOpen] = useState(false);
  const [isIdeasOpen, setIsIdeasOpen] = useState(false);
  const [isStyleModalOpen, setIsStyleModalOpen] = useState(false);

  const handleApplyStyle = (preset: SongStylePreset) => {
    setGenreTrigger(preset.genre);
    setActiveThemeInput(preset.description || preset.title);
    setActiveMode('create');
    const el = document.getElementById('lyrics-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleApplyInspiration = (preset: InspirationPreset) => {
    setActiveThemeInput(`${preset.title}: ${preset.story}`);
    setActiveMode('create');
    if (preset.recommendedGenre) {
      setGenreTrigger(preset.recommendedGenre);
    }
    const el = document.getElementById('lyrics-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleReTuneInStudio = (lyric: GeneratedLyric) => {
    setActiveLyricsInput(lyric.content);
    setActiveMode('tune');
    if (lyric.input.genre) {
      setGenreTrigger(lyric.input.genre);
    }
    setIsLyricModalOpen(false);
    const el = document.getElementById('lyrics-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const [state, setState] = useState<AppState>(() => {
    const saved = typeof window !== 'undefined' ? (() => {
      try { return localStorage.getItem('lyrics_history'); } catch { return null; }
    })() : null;
    let history: GeneratedLyric[] = [];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        history = Array.isArray(parsed)
          ? parsed.map(sanitizeStoredLyric).filter((item): item is GeneratedLyric => item !== null)
          : [];
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
    return {
      currentLyric: null,
      history,
      isGenerating: false,
      error: null,
    };
  });

  useEffect(() => {
    setPinAccess(hasStudioPinSession() ? 'unlocked' : 'locked');
  }, []);

  useEffect(() => {
    void initFirebaseAnalytics();
  }, []);

  useEffect(() => {
    historyRef.current = state.history;
  }, [state.history]);

  // Keep Firebase Auth state active across reloads
  useEffect(() => {
    if (pinAccess !== 'unlocked') return;
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAuthToken(token);
      },
      () => {
        setUser(null);
        setAuthToken(null);
        mergedInitialCloudUidRef.current = null;
        setCloudSyncStatus('local');
        setCloudSyncNote('บันทึกในเบราว์เซอร์ (เข้าสู่ระบบเพื่อซิงค์คลาวด์)');
      }
    );
    return () => unsubscribe();
  }, [pinAccess]);

  // Real-time Cloud Firestore subscription when signed in
  useEffect(() => {
    if (pinAccess !== 'unlocked' || !user) return;

    setCloudSyncStatus('connecting');
    setCloudSyncNote('กำลังเชื่อม Firebase Realtime DB…');
    void saveUserProfileToFirestore(user);

    const unsubscribe = subscribeToUserSongs(
      user.uid,
      (cloudSongs, meta) => {
        if (mergedInitialCloudUidRef.current !== user.uid) {
          mergedInitialCloudUidRef.current = user.uid;
          const localOnly = historyRef.current.filter(
            (localItem) => !cloudSongs.some((cloudItem) => cloudItem.id === localItem.id)
          );
          if (localOnly.length > 0) {
            for (const item of localOnly) {
              void saveSongToFirestore(user.uid, item).catch((err) => {
                console.warn('Initial local->cloud song sync failed:', err);
              });
            }
          }
          const combined = [...cloudSongs, ...localOnly]
            .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
            .slice(0, 50);
          setState((prev) => ({ ...prev, history: combined }));
        } else {
          setState((prev) => {
            const nextHistory = cloudSongs.slice(0, 50);
            const updatedCurrent = prev.currentLyric
              ? nextHistory.find((item) => item.id === prev.currentLyric?.id) ?? prev.currentLyric
              : null;
            return {
              ...prev,
              history: nextHistory,
              currentLyric: updatedCurrent,
            };
          });
        }

        if (meta.fromCache) {
          setCloudSyncStatus('offline-cache');
          setCloudSyncNote(meta.hasPendingWrites ? 'กำลังรอส่งขึ้น Firestore…' : 'อ่านจากแคชออฟไลน์ (Firestore)');
        } else {
          setCloudSyncStatus('synced');
          setCloudSyncNote(meta.hasPendingWrites ? 'กำลังบันทึกขึ้นคลาวด์…' : `ซิงค์เรียลไทม์ (${cloudSongs.length} เพลง)`);
        }
      },
      (friendlyError) => {
        setCloudSyncStatus('error');
        setCloudSyncNote(friendlyError);
      }
    );

    return () => unsubscribe();
  }, [pinAccess, user]);

  const handleLogin = async () => {
    setState((prev) => ({ ...prev, error: null }));
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setAuthToken(result.accessToken);
      void logStudioAnalyticsEvent('login', { method: 'google' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'เข้าสู่ระบบ Google ไม่สำเร็จ';
      setCloudSyncStatus('error');
      setCloudSyncNote(msg);
      setState((prev) => ({ ...prev, error: msg }));
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setAuthToken(null);
      mergedInitialCloudUidRef.current = null;
      setCloudSyncStatus('local');
      setCloudSyncNote('บันทึกในเบราว์เซอร์ (เข้าสู่ระบบเพื่อซิงค์คลาวด์)');
    } catch (err) {
      console.warn('Google logout failed:', err);
    }
  };

  const handlePinLock = () => {
    clearStudioPinSession();
    clearDeepSeekApiKey();
    setHasDeepSeekKey(false);
    setPinAccess('locked');
  };

  // Save history to localStorage safely (auto-trim on QuotaExceededError so React never crashes)
  useEffect(() => {
    try {
      localStorage.setItem('lyrics_history', JSON.stringify(state.history));
    } catch {
      try {
        const compacted = state.history.slice(0, 15).map((item) => ({
          ...item,
          input: { ...item.input, originalLyrics: undefined },
        }));
        localStorage.setItem('lyrics_history', JSON.stringify(compacted));
      } catch (err) {
        console.warn('Could not persist lyrics_history to localStorage:', err);
      }
    }
  }, [state.history]);

  const downloadTxtFile = (lyric: GeneratedLyric) => {
    const element = document.createElement("a");
    const sunoSection = lyric.systemContent || lyric.content;
    const publishSection = lyric.publishContent && lyric.publishContent !== sunoSection
      ? `\n\n========================================\nPUBLISH LYRICS (เนื้อเพลงเผยแพร่สะกดถูกต้อง)\n========================================\n${lyric.publishContent}`
      : '';
    const analysisSection = lyric.songAnalysis
      ? `\n\n========================================\nSONG ANALYSIS & SUNO V6 NOTES\n========================================\n${lyric.songAnalysis}`
      : '';
    const file = new Blob([
      `Title: ${lyric.title}\n` +
      `Model Used: ${lyric.modelUsed || 'deepseek-flash'}\n` +
      `Suno v6.1 Model: ${normalizeSunoModel(lyric.recommendedModel || lyric.input?.sunoSettings?.model, 'v6.1')} | BPM: ${lyric.recommendedBpm || 'Auto'} | Variety: 0% (Off) | Max Mode: ${lyric.recommendedMaxMode ? 'ON' : 'OFF'}\n` +
      `Styles: ${lyric.stylePrompt}\n` +
      `Exclude Styles: ${lyric.excludeStyles}\n` +
      `Vocal Gender: ${lyric.vocalGender}\n` +
      `Weirdness: ${lyric.weirdness}%\n` +
      `Style Influence: ${lyric.styleInfluence}%\n\n` +
      `=== SUNO V6 PERFORMANCE LYRICS ===\n${sunoSection}` +
      publishSection +
      analysisSection
    ], {type: 'text/plain;charset=utf-8'});
    element.href = URL.createObjectURL(file);
    element.download = `${lyric.title || 'song_lyrics'}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleGenerate = async (input: SongInput) => {
    setState(prev => ({ ...prev, isGenerating: true, error: null }));
    try {
      const generated = await generateThaiLyrics(input);
      const normalizedSystemContent = normalizeSunoLyrics(generated.systemContent || generated.content);
      
      const title = input.title && input.title.trim().length > 0 
        ? input.title.trim() 
        : generated.title;

      const newLyric: GeneratedLyric = {
        id: Date.now().toString(),
        title,
        stylePrompt: generated.stylePrompt,
        excludeStyles: generated.excludeStyles,
        vocalGender: generated.vocalGender || input.sunoSettings?.vocalGender || 'Not specified',
        weirdness: generated.weirdness,
        styleInfluence: generated.styleInfluence,
        content: normalizedSystemContent,
        systemContent: normalizedSystemContent,
        publishContent: generated.publishContent || normalizedSystemContent,
        songAnalysis: generated.songAnalysis,
        intentCard: generated.intentCard,
        energyPlan: generated.energyPlan,
        identityAnchorSuggestion: generated.identityAnchorSuggestion,
        iterationTip: generated.iterationTip,
        soulGate: generated.soulGate,
        validationReport: generated.validationReport,
        recommendedBpm: generated.recommendedBpm,
        recommendedModel: generated.recommendedModel,
        recommendedMaxMode: generated.recommendedMaxMode,
        recommendedVariety: generated.recommendedVariety ?? 0,
        recommendedDuration: generated.recommendedDuration,
        modelUsed: generated.modelUsed,
        timestamp: Date.now(),
        input,
      };

      setState(prev => ({
        ...prev,
        currentLyric: newLyric,
        history: [newLyric, ...prev.history].slice(0, 50),
        isGenerating: false,
        error: null
      }));

      // If user is signed in, persist to Firestore (real-time snapshot also updates automatically)
      if (user) {
        saveSongToFirestore(user.uid, newLyric).catch(err => {
          console.warn("Auto-save to Firestore failed:", err);
          setCloudSyncStatus('error');
          setCloudSyncNote(formatFirestoreError(err));
        });
      }

      void logStudioAnalyticsEvent('song_generated', {
        genre: input.genre,
        mode: input.mode || 'create',
        model: generated.modelUsed || 'deepseek-flash',
      });

      setIsLyricModalOpen(false);

    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error || 'ไม่สามารถสร้างเนื้อเพลงได้ ลองใหม่อีกครั้ง');
      setState(prev => ({ ...prev, isGenerating: false, error: msg }));
    }
  };

  const updateCurrentLyric = (updated: GeneratedLyric) => {
    const normalized = { ...updated, content: normalizeSunoLyrics(updated.content) };
    setState(prev => ({
      ...prev,
      currentLyric: normalized,
      history: prev.history.map(l => l.id === normalized.id ? normalized : l)
    }));

    if (user) {
      saveSongToFirestore(user.uid, normalized).catch(err => {
        console.warn("Update to Firestore failed:", err);
      });
    }
  };

  const deleteFromHistory = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setState(prev => ({
      ...prev,
      history: prev.history.filter(item => item.id !== id),
      currentLyric: prev.currentLyric?.id === id ? null : prev.currentLyric
    }));

    if (user) {
      deleteSongFromFirestore(user.uid, id).catch(err => {
        console.warn("Delete from Firestore failed:", err);
      });
    }
  };

  const applySampleLyric = (snippet: string) => {
    setActiveThemeInput(snippet);
  };

  if (pinAccess !== 'unlocked') {
    return <PinGate checking={pinAccess === 'checking'} onAuthorized={() => setPinAccess('unlocked')} />;
  }

  return (
        <div className="workbench-shell">
      <SongwritingWorkbench
        state={state}
        user={user}
        hasDeepSeekKey={hasDeepSeekKey}
        cloudSyncStatus={cloudSyncStatus}
        cloudSyncNote={cloudSyncNote}
        exampleLyric={FORMATTED_SAMPLE_RECENT_SONGS[0].rawItem}
        externalTheme={activeThemeInput}
        externalLyrics={activeLyricsInput}
        externalMode={activeMode}
        selectedGenreTrigger={genreTrigger}
        onGenerate={handleGenerate}
        onNewSong={() => {
          setActiveThemeInput('');
          setActiveLyricsInput('');
          setActiveMode('create');
          setIsLyricModalOpen(false);
          setState(prev => ({ ...prev, currentLyric: null, error: null }));
        }}
        onSelectLyric={(lyric) => {
          setState(prev => ({ ...prev, currentLyric: lyric }));
          setIsLyricModalOpen(false);
        }}
        onOpenLyric={(lyric) => { if (lyric && !state.currentLyric) setState(prev => ({ ...prev, currentLyric: lyric })); setIsLyricModalOpen(true); }}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onRefineLyric={(lyric) => {
          setActiveLyricsInput(lyric.publishContent || lyric.content);
          setActiveMode('tune');
          setIsLyricModalOpen(false);
        }}
        onDownload={downloadTxtFile}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenStyles={() => setIsStyleModalOpen(true)}
        onOpenIdeas={() => setIsIdeasOpen(true)}
        onOpenGuide={() => setIsSongwritingPdfOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onLock={handlePinLock}
      />

      {/* SONG LYRICS OUTPUT MODAL */}
      <AnimatePresence>
        {isLyricModalOpen && state.currentLyric && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-hidden">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="metal-modal bg-[#0e231b] border border-[#235241] rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl relative"
            >
              {/* Modal Header */}
              <div className="px-6 py-4 bg-[#0a1a14] border-b border-[#1f4a3a] flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Sparkles size={16} className="text-[#e5c382]" />
                    <span>{state.currentLyric.title || 'เนื้อเพลงที่สร้างเสร็จแล้ว'}</span>
                  </h3>
                  <p className="text-[11px] text-[#80a897]">
                    สไตล์: {state.currentLyric.stylePrompt || 'Suno AI Music Prompt'}
                  </p>
                </div>

                <button 
                  onClick={() => setIsLyricModalOpen(false)}
                  aria-label="ปิดเนื้อเพลงฉบับเต็ม"
                  title="ปิดเนื้อเพลงฉบับเต็ม"
                  className="p-1.5 rounded-full hover:bg-[#1a3d30] text-[#80a897] hover:text-white transition cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Content Area */}
              <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
                <LyricDisplay 
                  lyric={state.currentLyric} 
                  onRegenerate={() => handleGenerate(state.currentLyric!.input)}
                  onReTune={handleReTuneInStudio}
                  isGenerating={state.isGenerating}
                  onUpdate={updateCurrentLyric}
                  onDownload={() => downloadTxtFile(state.currentLyric!)}
                  user={user}
                  token={authToken}
                  onLogin={handleLogin}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: IDEAS & SAMPLE LYRICS */}
      <AnimatePresence>
        {isIdeasOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="metal-modal bg-[#0e231b] border border-[#235241] rounded-2xl w-full max-w-2xl p-6 space-y-4 shadow-2xl"
            >
              <div className="flex justify-between items-center border-b border-[#1f4a3a] pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles size={16} className="text-[#e5c382]" />
                  <span>ไอเดียเนื้อร้องตัวอย่างทั้งหมด</span>
                </h3>
                <button 
                  onClick={() => setIsIdeasOpen(false)}
                  className="p-1 text-[#80a897] hover:text-white transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar pr-1">
                {SAMPLE_LYRICS.map((snippet, idx) => (
                  <div key={idx} className="bg-[#132d23] border border-[#204a3b] p-3 rounded-xl space-y-2">
                    <p className="text-xs text-white italic leading-relaxed">
                      "{snippet}"
                    </p>
                    <div className="flex justify-end">
                      <button 
                        onClick={() => {
                          applySampleLyric(snippet);
                          setIsIdeasOpen(false);
                        }}
                        className="px-3 py-1 bg-gradient-to-r from-[#eed49c] to-[#c2934b] text-[#0c1e17] font-bold text-xs rounded-lg transition flex items-center gap-1 cursor-pointer"
                      >
                        <span>🍃 ใช้ไอเดียนี้</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: HELP & GUIDE */}
      <AnimatePresence>
        {isHelpOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="metal-modal bg-[#0e231b] border border-[#235241] rounded-2xl w-full max-w-xl p-6 space-y-4 shadow-2xl"
            >
              <div className="flex justify-between items-center border-b border-[#1f4a3a] pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <HelpCircle size={18} className="text-[#e5c382]" />
                  <span>วิธีใช้งาน ZERODAY AI MUSIC DISIND</span>
                </h3>
                <button 
                  onClick={() => setIsHelpOpen(false)}
                  aria-label="ปิดวิธีใช้งาน"
                  title="ปิดวิธีใช้งาน"
                  className="p-1 text-[#80a897] hover:text-white transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3 text-xs text-[#9ec4b5] leading-relaxed max-h-96 overflow-y-auto custom-scrollbar">
                <div className="bg-[#132d23] p-3 rounded-xl border border-[#204a3b]">
                  <strong className="text-white block mb-1">1. เลือกแนวเพลงและอารมณ์</strong>
                  <p>สามารถเลือกแนวเพลง (เช่น Pop, Hip-hop, R&B) และอารมณ์เพลงได้มากกว่า 1 อย่างเพื่อผสมผสานมิติเพลง</p>
                </div>

                <div className="bg-[#132d23] p-3 rounded-xl border border-[#204a3b]">
                  <strong className="text-white block mb-1">2. ระบุหัวข้อเพลงหรืออัปโหลดเนื้อร้อง</strong>
                  <p>สามารถพิมพ์ธีมสั้นๆ ให้ AI ช่วยสร้างเนื้อร้อง หรือพิมพ์เนื้อร้องด้วยตัวเอง หรืออัปโหลดไฟล์ (.txt) เข้ามาปรับแต่ง</p>
                </div>

                <div className="bg-[#132d23] p-3 rounded-xl border border-[#204a3b]">
                  <strong className="text-white block mb-1">3. คัดลอก พรอมต์ สไตล์ดนตรีไปใช้ใน Suno AI</strong>
                  <p>เมื่อ AI สร้างเสร็จแล้ว จะได้รับ Suno AI Music Style Prompt นำไปวางใน Suno AI เพื่อสร้างเพลงฉบับสมบูรณ์ได้ทันที!</p>
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-[#1f4a3a]">
                <button 
                  onClick={() => setIsHelpOpen(false)}
                  className="px-4 py-2 bg-[#1a3d30] text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  เข้าใจแล้ว
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: UPGRADE / PREMIUM PLAN */}
      <AnimatePresence>
        {isUpgradeOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="metal-modal bg-[#0e231b] border border-[#235241] rounded-3xl w-full max-w-2xl p-6 space-y-5 shadow-2xl text-center"
            >
              <div className="flex justify-between items-center border-b border-[#1f4a3a] pb-3 text-left">
                <div className="flex items-center gap-2 text-[#e5c382]">
                  <Crown size={20} />
                  <span className="text-base font-bold text-white">ZERODAY AI MUSIC DISIND Premium</span>
                </div>
                <button 
                  onClick={() => setIsUpgradeOpen(false)}
                  className="p-1 text-[#80a897] hover:text-white transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-extrabold text-white">ปลดล็อกพลัง AI ไร้ขีดจำกัด</h3>
                <p className="text-xs text-[#80a897]">สร้างสรรค์ผลงานเพลงระดับมืออาชีพ พร้อมสิทธิ์การใช้งานเชิงพาณิชย์</p>
              </div>

              {/* Pricing Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#122920] border border-[#204a3b] p-4 rounded-2xl text-left space-y-3">
                  <span className="text-xs font-bold text-[#80a897]">แพ็กเกจ ฟรี</span>
                  <div className="text-2xl font-black text-white">฿0 <span className="text-xs font-normal text-[#80a897]">/เดือน</span></div>
                  <ul className="space-y-1.5 text-[11px] text-[#9ec4b5]">
                    <li className="flex items-center gap-2"><Check size={12} className="text-[#80a897]" /> แต่งเนื้อร้อง 10 เพลง/วัน</li>
                    <li className="flex items-center gap-2"><Check size={12} className="text-[#80a897]" /> Suno AI Prompts</li>
                    <li className="flex items-center gap-2"><Check size={12} className="text-[#80a897]" /> ดาวน์โหลดเป็นไฟล์ .txt</li>
                  </ul>
                  <button className="w-full py-2 bg-[#1a3d30] text-white font-bold text-xs rounded-xl cursor-default opacity-80">
                    ใช้งานอยู่ปัจจุบัน
                  </button>
                </div>

                <div className="bg-gradient-to-b from-[#183d2e] to-[#0e281e] border-2 border-[#e5c382] p-4 rounded-2xl text-left space-y-3 relative shadow-xl">
                  <span className="bg-[#e5c382] text-[#0c1e17] text-[9px] font-black uppercase px-2 py-0.5 rounded-full absolute top-3 right-3">แนะนำ</span>
                  <span className="text-xs font-bold text-[#e5c382]">แพ็กเกจ Pro VIP</span>
                  <div className="text-2xl font-black text-white">฿199 <span className="text-xs font-normal text-[#80a897]">/เดือน</span></div>
                  <ul className="space-y-1.5 text-[11px] text-[#f0f7f4]">
                    <li className="flex items-center gap-2"><Check size={12} className="text-[#e5c382]" /> แต่งเนื้อร้อง ไม่จำกัด</li>
                    <li className="flex items-center gap-2"><Check size={12} className="text-[#e5c382]" /> ส่งออกไฟล์ดนตรี WAV/STEMS</li>
                    <li className="flex items-center gap-2"><Check size={12} className="text-[#e5c382]" /> สิทธิ์การขายเชิงพาณิชย์ 100%</li>
                  </ul>
                  <button 
                    onClick={() => {
                      alert("ระบบลงทะเบียน Pro VIP ได้รับการบันทึกแล้ว! ขอบคุณสำหรับการสนับสนุน");
                      setIsUpgradeOpen(false);
                    }}
                    className="w-full py-2 bg-gradient-to-r from-[#eed49c] via-[#e5c382] to-[#c2934b] text-[#0c1e17] font-bold text-xs rounded-xl shadow hover:brightness-105 transition cursor-pointer"
                  >
                    สมัครสมาชิก Pro VIP
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* History Sidebar */}
      <AnimatePresence>
        {isHistoryOpen && (
          <motion.div 
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            className="metal-modal fixed right-0 top-0 h-full w-80 bg-[#0a1a14]/95 backdrop-blur-xl border-l border-[#204a3b] z-[60] p-6 overflow-y-auto custom-scrollbar shadow-2xl flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1f4a3a]">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <History size={16} className="text-[#e5c382]" />
                  โปรเจกต์ของฉัน ({state.history.length})
                </h3>
                <button 
                  onClick={() => setIsHistoryOpen(false)}
                  aria-label="ปิดประวัติเพลง"
                  title="ปิดประวัติเพลง"
                  className="p-1 hover:bg-[#1a3d30] rounded-lg text-[#80a897] transition cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="space-y-2.5 max-h-[75vh] overflow-y-auto custom-scrollbar pr-1">
                {state.history.length === 0 && (
                  <p className="text-[#80a897] text-center py-10 text-xs">ยังไม่มีประวัติการสร้าง</p>
                )}
                {state.history.map((l) => (
                  <div 
                    key={l.id}
                    className="p-3 rounded-xl border border-[#204a3b] bg-[#122920] hover:border-[#d8ad63] transition cursor-pointer space-y-1 relative group"
                    onClick={() => {
                      setState(prev => ({ ...prev, currentLyric: l }));
                      setIsLyricModalOpen(false);
                      setIsHistoryOpen(false);
                    }}
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-bold text-white truncate max-w-[85%]">{l.title}</h4>
                      <button 
                        onClick={(e) => deleteFromHistory(l.id, e)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-[#80a897] hover:text-red-400 transition cursor-pointer"
                        title="ลบออก"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <p className="text-[10px] text-[#80a897]">{l.input?.genre || 'Pop'} • {Number.isFinite(l.timestamp) ? new Date(l.timestamp).toLocaleDateString() : ''}</p>
                  </div>
                ))}
              </div>
            </div>

            {state.history.length > 0 && (
              <button 
                onClick={() => {
                  if (confirm("คุณต้องการลบประวัติทั้งหมดใช่หรือไม่?")) {
                    const idsToDelete = state.history.map((item) => item.id);
                    setState(prev => ({ ...prev, history: [], currentLyric: null }));
                    if (user && idsToDelete.length > 0) {
                      clearUserSongsFromFirestore(user.uid, idsToDelete).catch((err) => {
                        console.warn('Clear Firestore history failed:', err);
                      });
                    }
                  }
                }}
                className="w-full py-2 bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/40 rounded-xl text-xs font-bold transition cursor-pointer mt-4"
              >
                ล้างประวัติทั้งหมด
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <SongStyleModal
        isOpen={isStyleModalOpen}
        onClose={() => setIsStyleModalOpen(false)}
        onApplyStyle={handleApplyStyle}
      />

      <InspirationModal
        isOpen={isIdeasOpen}
        onClose={() => setIsIdeasOpen(false)}
        onApplyInspiration={handleApplyInspiration}
      />

      <ArchitectureModal
        isOpen={isArchitectureOpen}
        onClose={() => setIsArchitectureOpen(false)}
      />

      <SongwritingLogicModal
        isOpen={isSongwritingPdfOpen}
        onClose={() => setIsSongwritingPdfOpen(false)}
      />

      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onKeySaved={() => setHasDeepSeekKey(true)}
        onKeyCleared={() => setHasDeepSeekKey(false)}
      />
    </div>
  );
};

export default App;
