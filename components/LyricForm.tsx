import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { SongInput, Genre, SongLength, LanguageMode, SunoGenerationSettings, SunoModel, SongIntentCard } from '../types';
import { GENRES, MOODS, THEME_SUGGESTIONS } from '../constants';
import { getSavedDeepSeekModel } from '../services/deepseekService';
import { recommendSunoControls } from '../services/sunoV6Knowledge';
import { Sparkles, Dices, Upload, Sliders, Check, Plus, X, Music, Lightbulb, Wand2, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LyricFormProps {
  onGenerate: (input: SongInput) => void;
  onCreateSong: () => Promise<boolean>;
  canCreateSong: boolean;
  isGenerating: boolean;
  externalTheme?: string;
  externalLyrics?: string;
  externalMode?: 'create' | 'tune' | 'complete';
  selectedGenreTrigger?: string;
  onOpenStyleModal?: () => void;
  onOpenInspirationModal?: () => void;
  compact?: boolean;
}

const TUNE_PRESETS = [
  { id: 'chorus_only', label: '🎯 ปรับเฉพาะท่อน Chorus (ท่อนอื่นคงเดิม 100%)', prompt: 'ปรับแก้เฉพาะท่อน Chorus ให้ติดหูและทรงพลังขึ้น โดยวางประโยคฮุกหลักไว้บรรทัดที่ 1 และคงเนื้อร้องท่อนอื่นๆ (Verse, Bridge, Outro) ไว้ 100% เหมือนเดิมเป๊ะ' },
  { id: 'verse1_only', label: '🎯 ปรับเฉพาะท่อน Verse 1 (ท่อนอื่นคงเดิม 100%)', prompt: 'ปรับแก้เฉพาะท่อน Verse 1 ให้เห็นฉากจริงและรายละเอียดจับต้องได้ โดยคงท่อนอื่นๆ ไว้ 100% เหมือนเดิม' },
  { id: 'verse2_only', label: '🎯 ปรับเฉพาะท่อน Verse 2 (ท่อนอื่นคงเดิม 100%)', prompt: 'ปรับแก้เฉพาะท่อน Verse 2 ให้มีมิติความรู้สึกลึกซึ้งขึ้น โดยคงท่อนอื่นๆ ไว้ 100% เหมือนเดิม' },
  { id: 'bridge_only', label: '🎯 ปรับเฉพาะท่อน Bridge (ท่อนอื่นคงเดิม 100%)', prompt: 'ปรับแก้เฉพาะท่อน Bridge ให้เปลี่ยนมุมมองและโชว์พลังอารมณ์ส่งเข้าฮุคสุดท้าย โดยคงท่อนอื่นๆ ไว้ 100% เหมือนเดิม' },
  { id: 'r06_approved_v6', label: '🎙️ จัดแท็กการแสดง Suno v6 + จุดหายใจ (คงคำสะกด R-06)', prompt: 'คงคำสะกดและสำเนียงเดิม 100% ตามกฎ R-06 (ห้ามแปลงคำเป็นคาราโอเกะหรือแทรกขีดแบ่งพยางค์) เพิ่มเฉพาะแท็กไดนามิก [...] จุดหายใจ (, ; ...) ให้เหมาะกับความเร็วเพลง และปิดด้วย [End]' },
  { id: 'no_echo', label: '🚫 ลบคำสปอยล์ฮุกท้าย Verse (No Echo)', prompt: 'ตรวจ 2 บรรทัดท้ายของ Verse และ Pre-Chorus ไม่ให้ซ้ำคำหรือภาพหลักของ Chorus เพื่อให้ฮุกพุ่งเต็มที่เมื่อเข้าท่อนแรก' },
  { id: 'meter_flow', label: '📐 เกลี่ยพยางค์ 5-8 คำเฉพาะท่อนที่สะดุด', prompt: 'เกลาจำนวนพยางค์เฉพาะจุดที่สะดุดหรือร้องยากให้ลง 5-8 พยางค์/บรรทัด (ไม่เกิน 9 พยางค์) โดยรักษาเนื้อร้องเดิมส่วนใหญ่ไว้' },
  { id: 'rhyme', label: '🎵 ขัดเกลาคำสัมผัส & วรรณยุกต์ (คงเนื้อหาเดิม)', prompt: 'ขัดเกลาคำสัมผัสและเลี่ยงวรรณยุกต์ไม้โทบนโน้ตสูงลากยาว เน้นสระเปิดเสียงยาวในท่อนฮุก โดยรักษาเนื้อหาเดิมไว้' },
  { id: 'tpop_mix', label: '✨ เปลี่ยนเฉพาะฮุคเป็นไทย-อังกฤษ T-Pop', prompt: 'ปรับแก้เฉพาะท่อนฮุคให้มีท่อนภาษาอังกฤษสไตล์ T-Pop/R&B โดยคงท่อนภาษาไทยอื่นๆ ไว้ตามเดิม' }
];

const SUNO_MODEL_OPTIONS: Array<{ value: SunoModel; label: string }> = [
  { value: 'v6-pro', label: 'v6 Pro' },
  { value: 'v6-wild', label: 'v6-wild' },
  { value: 'v6-mini', label: 'v6-mini' },
];

const SUNO_SETTINGS_STORAGE_KEY = 'miximage-suno-generation-settings-v2';
const DEFAULT_SUNO_SETTINGS: SunoGenerationSettings = {
  model: 'v6-pro',
  vocalGender: 'Male',
  durationMode: 'auto',
  durationSeconds: 210,
  maxMode: true,
  weirdness: 28,
  styleInfluence: 70,
  audioInfluence: 25,
  variety: 0,
  personalize: false,
};

const clampSetting = (value: unknown, minimum: number, maximum: number, fallback: number) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(maximum, Math.max(minimum, Math.round(value)));
};

function readSavedSunoSettings(): SunoGenerationSettings {
  if (typeof window === 'undefined') return DEFAULT_SUNO_SETTINGS;
  try {
    const saved = JSON.parse(window.localStorage.getItem(SUNO_SETTINGS_STORAGE_KEY) || 'null') as Partial<SunoGenerationSettings> | null;
    if (!saved || typeof saved !== 'object') return DEFAULT_SUNO_SETTINGS;
    const model = SUNO_MODEL_OPTIONS.some(option => option.value === saved.model)
      ? saved.model as SunoModel
      : DEFAULT_SUNO_SETTINGS.model;
    const vocalGender = ['Male', 'Female', 'Duet'].includes(saved.vocalGender || '')
      ? saved.vocalGender as SunoGenerationSettings['vocalGender']
      : DEFAULT_SUNO_SETTINGS.vocalGender;
    return {
      model,
      vocalGender,
      durationMode: saved.durationMode === 'custom' ? 'custom' : 'auto',
      durationSeconds: clampSetting(saved.durationSeconds, 30, 360, DEFAULT_SUNO_SETTINGS.durationSeconds),
      maxMode: typeof saved.maxMode === 'boolean' ? saved.maxMode : DEFAULT_SUNO_SETTINGS.maxMode,
      weirdness: clampSetting(saved.weirdness, 0, 100, DEFAULT_SUNO_SETTINGS.weirdness),
      styleInfluence: clampSetting(saved.styleInfluence, 0, 100, DEFAULT_SUNO_SETTINGS.styleInfluence),
      audioInfluence: clampSetting(saved.audioInfluence, 0, 100, DEFAULT_SUNO_SETTINGS.audioInfluence),
      variety: clampSetting(saved.variety, 0, 100, DEFAULT_SUNO_SETTINGS.variety),
      personalize: typeof saved.personalize === 'boolean' ? saved.personalize : DEFAULT_SUNO_SETTINGS.personalize,
    };
  } catch {
    return DEFAULT_SUNO_SETTINGS;
  }
}

// High-fidelity SVG Flag Emblems (Cross-platform, perfectly rendered on Windows/Mac/iOS/Android)
const ThaiFlagIcon: React.FC<{ className?: string }> = ({ className = "w-7 h-5" }) => (
  <svg viewBox="0 0 30 20" className={`${className} rounded shadow-sm shrink-0 border border-black/30`} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="30" height="20" fill="#ED1C24" />
    <rect y="3.333" width="30" height="13.334" fill="#FFFFFF" />
    <rect y="6.667" width="30" height="6.666" fill="#241D4F" />
  </svg>
);

const ThaiUkFlagIcon: React.FC<{ className?: string }> = ({ className = "w-8 h-5" }) => (
  <div className={`flex items-center -space-x-1.5 shrink-0 ${className}`}>
    <svg viewBox="0 0 24 16" className="w-5 h-4 rounded shadow border border-black/40 z-10" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="16" fill="#ED1C24" />
      <rect y="2.66" width="24" height="10.66" fill="#FFFFFF" />
      <rect y="5.33" width="24" height="5.33" fill="#241D4F" />
    </svg>
    <svg viewBox="0 0 24 16" className="w-5 h-4 rounded shadow border border-black/40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="2.5" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.5" />
      <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.5" />
      <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.8" />
    </svg>
  </div>
);

const UkUsFlagIcon: React.FC<{ className?: string }> = ({ className = "w-8 h-5" }) => (
  <div className={`flex items-center -space-x-1.5 shrink-0 ${className}`}>
    <svg viewBox="0 0 24 16" className="w-5 h-4 rounded shadow border border-black/40 z-10" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="2.5" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.5" />
      <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.5" />
      <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.8" />
    </svg>
    <svg viewBox="0 0 24 16" className="w-5 h-4 rounded shadow border border-black/40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="16" fill="#B22234" />
      <path d="M0 2.46H24M0 4.92H24M0 7.38H24M0 9.84H24M0 12.3H24M0 14.76H24" stroke="#FFFFFF" strokeWidth="1.23" />
      <rect width="10" height="8.6" fill="#3C3B6E" />
    </svg>
  </div>
);

export const LyricForm: React.FC<LyricFormProps> = ({ 
  onGenerate, 
  onCreateSong,
  canCreateSong,
  isGenerating, 
  externalTheme,
  externalLyrics,
  externalMode,
  selectedGenreTrigger,
  onOpenStyleModal,
  onOpenInspirationModal, compact = false }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showIntentCard, setShowIntentCard] = useState(false);
  const [showSunoAdvanced, setShowSunoAdvanced] = useState(false);
  const [sunoSettings, setSunoSettings] = useState<SunoGenerationSettings>(readSavedSunoSettings);
  const [showAllGenresModal, setShowAllGenresModal] = useState(false);
  const [showAllMoodsModal, setShowAllMoodsModal] = useState(false);
  const [sunoHandoffComplete, setSunoHandoffComplete] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(SUNO_SETTINGS_STORAGE_KEY, JSON.stringify(sunoSettings));
    } catch {
      // Settings remain active for this form if browser storage is unavailable.
    }
  }, [sunoSettings]);

  useEffect(() => {
    if (!showSunoAdvanced) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowSunoAdvanced(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [showSunoAdvanced]);

  const [input, setInput] = useState<SongInput>({
    title: '',
    artist: 'Modern Pop Vocalist',
    genre: 'Pop, Hip-hop' as Genre,
    moods: ['สดใส (Bright)', 'มีความหวัง (Hopeful)'],
    length: '3-4 min' as SongLength,
    theme: externalTheme || '',
    language: 'Thai Only' as LanguageMode,
    keywords: [],
    vocalGender: 'Not specified',
    weirdness: 28,
    styleInfluence: 70,
    excludeStyles: '',
    mode: externalMode || 'create',
    originalLyrics: externalLyrics || '',
    instructions: '',
    intentCard: {},
  });

  const genreRecommendation = recommendSunoControls(input);
  const activeDeepSeekModel = getSavedDeepSeekModel();

  const updateIntentField = (field: keyof SongIntentCard, value: string) => {
    setInput(prev => ({
      ...prev,
      intentCard: {
        ...(prev.intentCard || {}),
        [field]: value,
      },
    }));
  };

  const applyRecommendedSunoSettings = () => {
    const rec = recommendSunoControls(input);
    setSunoSettings(prev => ({
      ...prev,
      model: rec.model,
      weirdness: rec.weirdness,
      styleInfluence: rec.styleInfluence,
      variety: 0,
      maxMode: rec.maxMode,
      durationMode: rec.isSlowTempo ? 'custom' : 'auto',
      durationSeconds: rec.isSlowTempo ? 300 : prev.durationSeconds,
    }));
    setInput(prev => ({
      ...prev,
      weirdness: rec.weirdness,
      styleInfluence: rec.styleInfluence,
    }));
  };

  // Sync external theme
  useEffect(() => {
    if (externalTheme) {
      setInput(prev => ({ ...prev, theme: externalTheme }));
    }
  }, [externalTheme]);

  // Sync external lyrics
  useEffect(() => {
    if (externalLyrics) {
      setInput(prev => ({ 
        ...prev, 
        originalLyrics: externalLyrics,
        mode: externalMode || 'tune'
      }));
    }
  }, [externalLyrics, externalMode]);

  // Sync genre trigger from parent if clicked from sidebar
  useEffect(() => {
    if (selectedGenreTrigger) {
      toggleGenre(selectedGenreTrigger);
    }
  }, [selectedGenreTrigger]);

  const selectedGenresArray: string[] = input.genre
    ? Array.from(new Set<string>(input.genre.split(/,\s*/).map(s => s.trim()).filter(Boolean)))
    : [];

  const toggleGenre = (genreInput: string) => {
    const incoming = genreInput.split(/,\s*/).map(s => s.trim()).filter(Boolean);
    if (incoming.length === 0) return;

    let current = [...selectedGenresArray];
    if (incoming.length === 1) {
      const g = incoming[0];
      if (current.includes(g)) {
        current = current.filter(item => item !== g);
      } else {
        current.push(g);
      }
    } else {
      // Multiple genres passed at once (e.g. from preset or re-tune) -> set directly
      current = incoming;
    }

    const unique = Array.from(new Set(current));
    const newGenreString = unique.length > 0 ? unique.join(', ') : 'Pop';
    setInput(prev => ({ ...prev, genre: newGenreString as Genre }));
  };

  const toggleMood = (moodName: string) => {
    setInput(prev => {
      const current = prev.moods || [];
      const updated = current.includes(moodName)
        ? current.filter(m => m !== moodName)
        : [...current, moodName];
      return { ...prev, moods: Array.from(new Set(updated)) };
    });
  };

  const handleRandomTheme = () => {
    const random = THEME_SUGGESTIONS[Math.floor(Math.random() * THEME_SUGGESTIONS.length)];
    setInput(prev => ({ ...prev, theme: random }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          setInput(prev => ({ ...prev, originalLyrics: text, mode: 'tune' }));
        }
      };
      reader.readAsText(file);
    }
  };

  const [formError, setFormError] = useState<string | null>(null);

  const applyTunePreset = (promptText: string) => {
    setInput(prev => {
      const existing = prev.instructions ? prev.instructions + '; ' : '';
      return { ...prev, instructions: existing + promptText };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSunoHandoffComplete(false);

    if (input.mode === 'tune' && !input.originalLyrics?.trim()) {
      setFormError("กรุณาวางเนื้อเพลงเดิมที่คุณต้องการปรับจูนในช่องที่ 4 หรือสลับไปใช้โหมด 'แต่งใหม่ (แต่งใหม่ทั้งหมด)'");
      const el = document.getElementById('original-lyrics-input');
      if (el) el.focus();
      return;
    }

    if (input.mode === 'complete' && !input.originalLyrics?.trim()) {
      setFormError("กรุณาวางท่อนเพลงตั้งต้นที่คุณต้องการแต่งต่อเติมในช่องที่ 4 หรือสลับไปใช้โหมด 'แต่งใหม่ (แต่งใหม่ทั้งหมด)'");
      const el = document.getElementById('original-lyrics-input');
      if (el) el.focus();
      return;
    }

    if (compact) {
      onGenerate({
        ...input,
        vocalGender: sunoSettings.vocalGender,
        weirdness: sunoSettings.weirdness,
        styleInfluence: sunoSettings.styleInfluence,
        sunoSettings,
      });
      return;
    }

    onGenerate(input);
  };

  const handleCreateSong = async () => {
    if (!canCreateSong || isGenerating) return;
    try {
      const copied = await onCreateSong();
      setSunoHandoffComplete(copied);
      if (copied) window.setTimeout(() => setSunoHandoffComplete(false), 2200);
    } catch {
      setSunoHandoffComplete(false);
    }
  };

    if (compact) return (
    <form onSubmit={handleSubmit} className="compact-song-form">
      <div className="compact-mode"><span className="compact-label">รูปแบบงาน</span><div className="compact-mode-tabs">
        {[['create','แต่งใหม่'],['tune','ปรับเนื้อเพลง'],['complete','แต่งต่อ']].map(([id,label]) =>
          <button key={id} type="button" className={input.mode===id?'compact-mode-active':''} onClick={() => setInput(prev => ({...prev,mode:id as SongInput['mode']}))}>{label}</button>)}
      </div></div>
      <div className="compact-field"><div className="compact-field-heading"><label className="compact-label">แนวเพลง</label><button type="button" className="compact-link" onClick={() => setShowAllGenresModal(!showAllGenresModal)}>{showAllGenresModal?'ย่อ':'ทั้งหมด'}</button></div>
        <div className="compact-chip-grid">{(showAllGenresModal?GENRES:['Pop','R&B','Hip-hop','Rock','Ballad','Acoustic','Luk Thung (ลูกทุ่ง)','Lo-fi']).map(g =>
          <button key={g} type="button" aria-pressed={selectedGenresArray.includes(g)} className={'compact-chip'+(selectedGenresArray.includes(g)?' selected':'')} onClick={() => toggleGenre(g)}>{g}</button>)}</div>
      </div>
      <div className="compact-field"><div className="compact-field-heading"><label className="compact-label">อารมณ์เพลง</label><button type="button" className="compact-link" onClick={() => setShowAllMoodsModal(!showAllMoodsModal)}>{showAllMoodsModal?'ย่อ':'เลือกได้หลายอารมณ์'}</button></div>
        <div className="compact-chip-grid compact-moods">{(showAllMoodsModal?MOODS:['สดใส (Bright)','มีความหวัง (Hopeful)','อบอุ่น (Warm)','เหงา (Lonely)','เศร้า (Sad)','เท่ (Cool)']).map(m =>
          <button key={m} type="button" aria-pressed={(input.moods||[]).includes(m)} className={'compact-chip'+((input.moods||[]).includes(m)?' selected':'')} onClick={() => toggleMood(m)}>{m}</button>)}</div>
      </div>
      <div className="compact-inline-fields">
        <label className="compact-control"><span className="compact-label">ชื่อเพลง (ไม่บังคับ)</span><input value={input.title||''} onChange={e => setInput(prev=>({...prev,title:e.target.value}))} placeholder="ให้ AI ตั้งชื่อก็ได้" /></label>
        <label className="compact-control"><span className="compact-label">ภาษา</span><select value={input.language} onChange={e=>setInput(prev=>({...prev,language:e.target.value as LanguageMode}))}><option value="Thai Only">ภาษาไทย</option><option value="Thai-English Mix">ไทย-อังกฤษ</option><option value="English Only">ภาษาอังกฤษ</option></select></label>
      </div>
      {input.mode==='create' ? <label className="compact-control compact-theme-control"><span className="compact-label">หัวข้อ / เรื่องราวของเพลง</span><textarea value={input.theme} onChange={e=>setInput(prev=>({...prev,theme:e.target.value}))} placeholder="เล่าไอเดีย เรื่องราว หรือความรู้สึกที่อยากให้เพลงสื่อสาร" rows={4} /></label>
      : <div className="compact-control compact-theme-control"><div className="compact-field-heading"><label className="compact-label">{input.mode==='tune'?'เนื้อเพลงที่ต้องการปรับ':'ท่อนเพลงตั้งต้น'}</label><button type="button" className="compact-link" onClick={()=>fileInputRef.current?.click()}><Upload size={13}/> อัปโหลดไฟล์</button></div>
        <input type="file" ref={fileInputRef} accept=".txt,.doc,.docx,.md" onChange={handleFileUpload} className="hidden"/>
        <textarea id="original-lyrics-input" value={input.originalLyrics||''} onChange={e=>setInput(prev=>({...prev,originalLyrics:e.target.value}))} placeholder="วางเนื้อเพลงที่นี่" rows={4}/></div>}
      <label className="compact-control compact-instructions"><span className="compact-label">{input.mode==='tune'?'ระบุส่วนที่ต้องการแก้':'คำสั่งเพิ่มเติม'}</span><textarea value={input.instructions||''} onChange={e=>setInput(prev=>({...prev,instructions:e.target.value}))} placeholder={input.mode==='tune'?'เช่น ปรับเฉพาะ Chorus ให้กระชับและติดหู':'เช่น เน้นสัมผัสหรือกำหนดโทนอารมณ์'} rows={2}/></label>
      <div className="compact-quick-links">
        <button type="button" onClick={()=>setShowIntentCard(!showIntentCard)}>{showIntentCard?<ChevronUp size={13}/>:<ChevronDown size={13}/>} Intent Card (เติมวิญญาณ)</button>
        <button type="button" onClick={onOpenInspirationModal}><Lightbulb size={13}/> ไอเดีย</button>
        <button type="button" onClick={onOpenStyleModal}><Wand2 size={13}/> คลังสไตล์</button>
        {input.mode==='create'&&<button type="button" onClick={handleRandomTheme}><Dices size={13}/> สุ่มหัวข้อ</button>}
      </div>
      {showIntentCard && (
        <div className="rounded-xl border border-[#244e3d] bg-[#0a1a14]/90 p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between text-[11px] text-[#e5c382] font-bold">
            <span>Intent Card (ไม่บังคับ — ยิ่งชัด เพลงยิ่งมีวิญญาณ)</span>
            <span className="text-[10px] font-normal text-[#8cb8a6]">เว้นว่างได้ AI จะตั้งสมมติฐานให้</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input value={input.intentCard?.speaker||''} onChange={e=>updateIntentField('speaker', e.target.value)} placeholder="ผู้พูด / มุมมอง (เช่น คนที่ยังเก็บกุญแจห้องไว้)" className="rounded-lg border border-[#1f4939] bg-[#07130e] px-2.5 py-1.5 text-xs text-white placeholder:text-[#557c6c] outline-none focus:border-[#e5c382]" />
            <input value={input.intentCard?.addressee||''} onChange={e=>updateIntentField('addressee', e.target.value)} placeholder="พูดกับใคร (เช่น แฟนเก่าที่เพิ่งย้ายออก)" className="rounded-lg border border-[#1f4939] bg-[#07130e] px-2.5 py-1.5 text-xs text-white placeholder:text-[#557c6c] outline-none focus:border-[#e5c382]" />
            <input value={input.intentCard?.scene||''} onChange={e=>updateIntentField('scene', e.target.value)} placeholder="ฉาก / เวลา / สถานที่ (เช่น ตีสอง ริมระเบียงฝนตก)" className="rounded-lg border border-[#1f4939] bg-[#07130e] px-2.5 py-1.5 text-xs text-white placeholder:text-[#557c6c] outline-none focus:border-[#e5c382]" />
            <input value={input.intentCard?.concreteDetails||''} onChange={e=>updateIntentField('concreteDetails', e.target.value)} placeholder="รายละเอียดจริง 3 อย่าง (เช่น แก้วกาแฟเย็น, ไฟส้ม, เสื้อคลุม)" className="rounded-lg border border-[#1f4939] bg-[#07130e] px-2.5 py-1.5 text-xs text-white placeholder:text-[#557c6c] outline-none focus:border-[#e5c382]" />
            <input value={input.intentCard?.emotionalArc||''} onChange={e=>updateIntentField('emotionalArc', e.target.value)} placeholder="เส้นทางอารมณ์ (เริ่ม -> จุดเปลี่ยน -> จบ)" className="rounded-lg border border-[#1f4939] bg-[#07130e] px-2.5 py-1.5 text-xs text-white placeholder:text-[#557c6c] outline-none focus:border-[#e5c382]" />
            <input value={input.intentCard?.mustNotBecome||''} onChange={e=>updateIntentField('mustNotBecome', e.target.value)} placeholder="สิ่งที่ต้องไม่เป็น (เช่น ไม่ฟูมฟาย ไม่คำคมสำเร็จรูป)" className="rounded-lg border border-[#1f4939] bg-[#07130e] px-2.5 py-1.5 text-xs text-white placeholder:text-[#557c6c] outline-none focus:border-[#e5c382]" />
          </div>
        </div>
      )}
      <section className="compact-suno-panel" aria-label="ตั้งค่าการสร้างเสียงด้วย Suno">
        <div className="compact-suno-header">
          <div className="compact-suno-title"><span className="compact-suno-brand">SUNO v6</span><span>ตั้งค่าเสียง · Variety {sunoSettings.variety===0?'Off':`${sunoSettings.variety}%`}</span><button type="button" className="compact-link" onClick={applyRecommendedSunoSettings}>จูนตามแนว ({genreRecommendation.defaultBpm} BPM)</button></div>
          <div className="compact-suno-mode" role="group" aria-label="ระดับการตั้งค่า">
            <button type="button" aria-pressed={!showSunoAdvanced} className={!showSunoAdvanced?'active':''} onClick={()=>setShowSunoAdvanced(false)}>Simple</button>
            <button type="button" aria-pressed={showSunoAdvanced} className={showSunoAdvanced?'active':''} onClick={()=>setShowSunoAdvanced(true)}>Advanced</button>
          </div>
        </div>

        <div className="compact-suno-primary-row">
          <div className="compact-suno-models" role="group" aria-label="เลือกรุ่น Suno">
            {SUNO_MODEL_OPTIONS.map(option => <button key={option.value} type="button" aria-pressed={sunoSettings.model===option.value} className={sunoSettings.model===option.value?'active':''} onClick={()=>setSunoSettings(prev=>({...prev,model:option.value}))}>{option.label}</button>)}
          </div>
          <div className="compact-suno-voices" role="group" aria-label="เสียงร้อง">
            <span>เสียงร้อง</span>
            {([{value:'Male',label:'ชาย'},{value:'Female',label:'หญิง'},{value:'Duet',label:'คู่'}] as const).map(voice => <button key={voice.value} type="button" aria-pressed={sunoSettings.vocalGender===voice.value} className={sunoSettings.vocalGender===voice.value?'active':''} onClick={()=>setSunoSettings(prev=>({...prev,vocalGender:voice.value}))}>{voice.label}</button>)}
          </div>
        </div>

      </section>
      {formError&&<div className="compact-form-error">{formError}</div>}
      <div className="compact-submit-actions">
        <button type="submit" disabled={isGenerating} className="compact-submit compact-submit-lyrics">
          <span key={isGenerating ? 'busy-icon' : 'idle-icon'} className="inline-flex items-center">
            {isGenerating ? <span className="compact-spinner" /> : <Sparkles size={16} />}
          </span>
          <span className="compact-submit-copy">
            <strong>
              <span key={isGenerating ? 'busy-label' : `idle-${input.mode}`}>
                {isGenerating ? 'กำลังเรียบเรียงเพลง…' : input.mode === 'tune' ? 'ปรับเนื้อเพลง' : input.mode === 'complete' ? 'แต่งต่อให้สมบูรณ์' : 'แต่งเนื้อเพลง'}
              </span>
            </strong>
            <small>DeepSeek · {activeDeepSeekModel === 'deepseek-reasoner' ? 'Reasoner' : 'Chat V3'}</small>
          </span>
        </button>
        <button type="button" disabled={isGenerating || !canCreateSong} title={canCreateSong?'เปิด Suno พร้อมคัดลอกเนื้อเพลง':'แต่งเนื้อเพลงก่อน แล้วจึงส่งไปสร้างใน Suno'} onClick={handleCreateSong} className="compact-submit compact-submit-suno">
          <span key={sunoHandoffComplete ? 'copied-icon' : 'suno-icon'} className="inline-flex items-center">
            {sunoHandoffComplete ? <Check size={16} /> : <Music size={16} />}
          </span>
          <span className="compact-submit-copy">
            <strong>สร้างเพลง</strong>
            <small>
              <span key={canCreateSong ? (sunoHandoffComplete ? 'suno-copied' : 'suno-ready') : 'suno-wait'}>
                {canCreateSong ? (sunoHandoffComplete ? 'คัดลอกแล้ว · วางใน Suno' : 'เปิด Suno พร้อมเนื้อเพลง') : 'แต่งเนื้อเพลงก่อน'}
              </span>
            </small>
          </span>
        </button>
      </div>
      {showSunoAdvanced && createPortal(
        <div className="compact-suno-advanced-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setShowSunoAdvanced(false); }}>
          <section className="compact-suno-advanced-dialog" role="dialog" aria-modal="true" aria-labelledby="compact-suno-advanced-title">
            <div className="compact-suno-advanced-heading">
              <div><span className="compact-suno-brand">SUNO v6</span><h2 id="compact-suno-advanced-title">Advanced settings</h2><p>{genreRecommendation.reason}</p></div>
              <button type="button" className="compact-suno-close" aria-label="ปิดการตั้งค่า Suno ขั้นสูง" autoFocus onClick={()=>setShowSunoAdvanced(false)}><X size={16}/></button>
            </div>
            <div className="compact-suno-advanced">
              <div className="compact-suno-option"><span>ค่าแนะนำแนว {genreRecommendation.category}</span><button type="button" className="compact-link" onClick={applyRecommendedSunoSettings}>ใช้ค่าแนะนำทันที</button></div>
              <label className="compact-suno-range"><span><span>Weirdness (แนะนำ {genreRecommendation.weirdness}%)</span><output>{sunoSettings.weirdness}%</output></span><input aria-label="Weirdness" type="range" min="0" max="100" value={sunoSettings.weirdness} onChange={e=>setSunoSettings(prev=>({...prev,weirdness:Number(e.target.value)}))}/></label>
              <label className="compact-suno-range"><span><span>Style Influence (แนะนำ {genreRecommendation.styleInfluence}%)</span><output>{sunoSettings.styleInfluence}%</output></span><input aria-label="Style Influence" type="range" min="0" max="100" value={sunoSettings.styleInfluence} onChange={e=>setSunoSettings(prev=>({...prev,styleInfluence:Number(e.target.value)}))}/></label>
              <label className="compact-suno-range"><span><span>Audio Influence</span><output>{sunoSettings.audioInfluence}%</output></span><input aria-label="Audio Influence" type="range" min="0" max="100" value={sunoSettings.audioInfluence} onChange={e=>setSunoSettings(prev=>({...prev,audioInfluence:Number(e.target.value)}))}/></label>
              <label className="compact-suno-range"><span><span>Variety (Suno v6 แนะนำ 0% Off)</span><output>{sunoSettings.variety===0?'Off':sunoSettings.variety>=80?'Extra':`${sunoSettings.variety}%`}</output></span><input aria-label="Variety" type="range" min="0" max="100" value={sunoSettings.variety} onChange={e=>setSunoSettings(prev=>({...prev,variety:Number(e.target.value)}))}/></label>
              <label className="compact-suno-option compact-suno-duration"><span>ระยะเพลง</span><select value={sunoSettings.durationMode} onChange={e=>setSunoSettings(prev=>({...prev,durationMode:e.target.value as SunoGenerationSettings['durationMode']}))}><option value="auto">Auto</option><option value="custom">กำหนดเอง</option></select>{sunoSettings.durationMode==='custom'&&<input aria-label="ความยาวเพลงเป็นวินาที" type="number" min="30" max="360" step="15" value={sunoSettings.durationSeconds} onChange={e=>setSunoSettings(prev=>({...prev,durationSeconds:clampSetting(Number(e.target.value),30,360,prev.durationSeconds)}))}/>}</label>
              <div className="compact-suno-option"><span>Max Mode</span><div className="compact-suno-toggle" role="group" aria-label="Max Mode"><button type="button" aria-pressed={!sunoSettings.maxMode} className={!sunoSettings.maxMode?'active':''} onClick={()=>setSunoSettings(prev=>({...prev,maxMode:false}))}>Off</button><button type="button" aria-pressed={sunoSettings.maxMode} className={sunoSettings.maxMode?'active':''} onClick={()=>setSunoSettings(prev=>({...prev,maxMode:true}))}>On</button></div></div>
              <div className="compact-suno-option"><span>Personalize <small>My taste</small></span><div className="compact-suno-toggle" role="group" aria-label="Personalize"><button type="button" aria-pressed={!sunoSettings.personalize} className={!sunoSettings.personalize?'active':''} onClick={()=>setSunoSettings(prev=>({...prev,personalize:false}))}>Off</button><button type="button" aria-pressed={sunoSettings.personalize} className={sunoSettings.personalize?'active':''} onClick={()=>setSunoSettings(prev=>({...prev,personalize:true}))}>On</button></div></div>
            </div>
          </section>
        </div>, document.body
      )}
    </form>
  );

return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* 0. HARDWARE CONSOLE SWITCH: Create / Tune / Complete */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[#c7ded4] flex items-center gap-1.5 tracking-wide">
            <span className="text-[#e5c382]">✦</span> โหมดการทำงาน
          </label>
          <span className="text-[11px] text-[#e5c382] font-semibold bg-[#11241c] px-2.5 py-0.5 rounded-full border border-[#d8ad63]/40 shadow-inner flex items-center gap-1.5">
            <span className="led-green" />
            <span>ขับเคลื่อนโดย DeepSeek · Suno v6</span>
          </span>
        </div>

        {/* Skeuomorphic Inset Mode Selector Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 skeuo-inset p-1.5 rounded-xl">
          <button
            type="button"
            onClick={() => setInput(prev => ({ ...prev, mode: 'create' }))}
            className={`py-2 px-2.5 rounded-lg font-bold text-xs transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              input.mode === 'create'
                ? 'skeuo-btn-gold shadow-md'
                : 'text-[#8cb8a6] hover:text-white hover:bg-[#152e24]'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Sparkles size={13} className={input.mode === 'create' ? 'fill-[#1a1205]' : ''} />
              <span>แต่งใหม่ (แต่งใหม่ทั้งหมด)</span>
            </div>
            <span className="text-[10px] font-normal opacity-85">สร้างใหม่ 100% จากศูนย์</span>
          </button>
          
          <button
            type="button"
            onClick={() => setInput(prev => ({ ...prev, mode: 'tune' }))}
            className={`py-2 px-2.5 rounded-lg font-bold text-xs transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              input.mode === 'tune'
                ? 'skeuo-btn-gold shadow-md'
                : 'text-[#8cb8a6] hover:text-white hover:bg-[#152e24]'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Wand2 size={13} className={input.mode === 'tune' ? 'fill-[#1a1205]' : ''} />
              <span>จูนเนื้อเพลงเดิม (ปรับเฉพาะที่สั่ง)</span>
            </div>
            <span className="text-[10px] font-normal opacity-85">แก้เฉพาะจุด • ท่อนอื่นคงเดิม 100%</span>
          </button>
          
          <button
            type="button"
            onClick={() => setInput(prev => ({ ...prev, mode: 'complete' }))}
            className={`py-2 px-2.5 rounded-lg font-bold text-xs transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              input.mode === 'complete'
                ? 'skeuo-btn-gold shadow-md'
                : 'text-[#8cb8a6] hover:text-white hover:bg-[#152e24]'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Music size={13} className={input.mode === 'complete' ? 'fill-[#1a1205]' : ''} />
              <span>แต่งต่อเติมท่อน</span>
            </div>
            <span className="text-[10px] font-normal opacity-85">ต่อยอดจากท่อนตั้งต้นให้ครบเพลง</span>
          </button>
        </div>

        {/* Dynamic Mode Clarity Banner */}
        {input.mode === 'create' && (
          <div className="p-2.5 rounded-xl bg-[#091a13] border border-[#275947] text-[11px] flex items-start gap-2 animate-fadeIn">
            <Sparkles size={14} className="text-[#e5c382] shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#faebd0] block">โหมดแต่งใหม่ (แต่งใหม่ทั้งหมด 100%):</strong>
              <span className="text-[#8cb8a6] leading-relaxed">
                ระบบจะประพันธ์เนื้อร้อง โครงสร้าง เมโลดี้ และสัมผัสใหม่ทั้งหมดตั้งแต่ต้นจนจบ 8 ท่อนสมบูรณ์ตามธีมและแนวเพลงที่เลือก โดยไม่นำเนื้อหาเก่ามาปะปน
              </span>
            </div>
          </div>
        )}

        {input.mode === 'tune' && (
          <div className="p-2.5 rounded-xl bg-[#1b1c0e] border border-[#d8ad63]/50 text-[11px] flex items-start gap-2 animate-fadeIn">
            <Wand2 size={14} className="text-[#e5c382] shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#faebd0] block">โหมดจูนเนื้อเพลงเดิม (ปรับเฉพาะส่วนที่ผู้ใช้ให้แก้เท่านั้น):</strong>
              <span className="text-[#cde0d7] leading-relaxed">
                ระบบจะล็อคท่อนและคำร้องเดิมของคุณที่ไม่ได้สั่งแก้ไว้ 100% เหมือนเดิมเป๊ะ และปรับปรุงเฉพาะท่อนหรือจุดที่คุณระบุในช่องคำสั่งเท่านั้น
              </span>
            </div>
          </div>
        )}

        {input.mode === 'complete' && (
          <div className="p-2.5 rounded-xl bg-[#091a13] border border-[#275947] text-[11px] flex items-start gap-2 animate-fadeIn">
            <Music size={14} className="text-[#52b788] shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#faebd0] block">โหมดแต่งต่อเติมท่อน:</strong>
              <span className="text-[#8cb8a6] leading-relaxed">
                นำท่อนตั้งต้นของคุณเป็นรากฐาน แล้วแต่งเติมท่อนที่เหลือ (Verse, Pre-Chorus, Chorus, Bridge, Outro) ให้กลายเป็นเพลงฉบับสมบูรณ์
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 1. Multi-Select Genres */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center">
          <label className="text-xs font-bold text-[#c7ded4] flex items-center gap-1.5">
            <span className="text-[#e5c382]">1.</span> เลือกแนวเพลง <span className="text-[11px] text-[#7ea998] font-normal">(เลือกได้มากกว่า 1 แนว)</span>
          </label>
          <button
            type="button"
            onClick={() => setShowAllGenresModal(true)}
            className="text-xs text-[#e5c382] hover:text-white font-semibold underline underline-offset-2 transition cursor-pointer"
          >
            + ดูทั้งหมด ({GENRES.length})
          </button>
        </div>

        {/* Selected Genre Shelf */}
        <div className="flex flex-wrap gap-1.5 p-2.5 skeuo-inset rounded-xl min-h-[46px] items-center">
          {selectedGenresArray.map((g, idx) => (
            <span
              key={`selected-genre-${g}-${idx}`}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold skeuo-metal-plate text-white shadow"
            >
              <span>{g}</span>
              <button
                type="button"
                onClick={() => toggleGenre(g)}
                className="text-[#e5c382] hover:text-red-400 transition ml-0.5 cursor-pointer"
              >
                <X size={12} />
              </button>
            </span>
          ))}

          {/* Quick Select Popular Pills */}
          {['Pop', 'Luk Thung (ลูกทุ่ง)', 'Molam (หมอลำ)', 'Isan Indie', 'Hip-hop', 'R&B', 'Orchestra', 'Traditional Thai', 'EDM', 'Lo-fi', 'Rock', 'Acoustic']
            .filter(g => {
              const baseG = g.split(' ')[0].toLowerCase();
              return !selectedGenresArray.some(sg => {
                const baseSg = sg.split(' ')[0].toLowerCase();
                return baseG === baseSg || sg.toLowerCase() === g.toLowerCase();
              });
            })
            .map(g => (
              <button
                key={`quick-genre-${g}`}
                type="button"
                onClick={() => toggleGenre(g)}
                className="px-2 py-0.5 rounded-md text-[11px] font-medium skeuo-btn-dark flex items-center gap-0.5 cursor-pointer"
              >
                <Plus size={10} />
                <span>{g.split(' ')[0]}</span>
              </button>
            ))}
        </div>
      </div>

      {/* 2. Multi-Select Mood */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center">
          <label className="text-xs font-bold text-[#c7ded4] flex items-center gap-1.5">
            <span className="text-[#e5c382]">2.</span> อารมณ์ของเพลง <span className="text-[11px] text-[#7ea998] font-normal">(เลือกได้มากกว่า 1 อารมณ์)</span>
          </label>
          <button
            type="button"
            onClick={() => setShowAllMoodsModal(true)}
            className="text-xs text-[#e5c382] hover:text-white font-semibold underline underline-offset-2 transition cursor-pointer"
          >
            + ดูทั้งหมด ({MOODS.length})
          </button>
        </div>

        {/* Selected Mood Shelf */}
        <div className="flex flex-wrap gap-1.5 p-2.5 skeuo-inset rounded-xl min-h-[46px] items-center">
          {Array.from(new Set<string>(input.moods || [])).map((m, idx) => (
            <span
              key={`selected-mood-${m}-${idx}`}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-gradient-to-b from-[#2e2617] to-[#1a150b] text-[#ebd29a] border border-[#d8ad63]/50 shadow"
            >
              <span>{m}</span>
              <button
                type="button"
                onClick={() => toggleMood(m)}
                className="text-[#d8ad63] hover:text-red-400 transition ml-0.5 cursor-pointer"
              >
                <X size={12} />
              </button>
            </span>
          ))}

          {/* Quick Popular Mood Pills */}
          {['สดใส (Bright)', 'มีความหวัง (Hopeful)', 'เศร้า (Sad)', 'เหงา (Lonely)', 'เท่ (Cool)', 'สนุกสนาน (Energetic)', 'อบอุ่น (Warm)']
            .filter(m => !(input.moods || []).includes(m))
            .map(m => (
              <button
                key={`quick-mood-${m}`}
                type="button"
                onClick={() => toggleMood(m)}
                className="px-2 py-0.5 rounded-md text-[11px] font-medium skeuo-btn-dark flex items-center gap-0.5 cursor-pointer"
              >
                <Plus size={10} />
                <span>{m.split(' ')[0]}</span>
              </button>
            ))}
        </div>
      </div>

      {/* 3. ภาษาเนื้อร้อง (LANGUAGE MODE) - SKEUOMORPHIC & ROBUST ACROSS ALL OS */}
      <div className="w-full h-auto min-h-fit overflow-visible relative z-10 space-y-2 mb-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[#c7ded4] flex items-center gap-1.5">
            <span className="text-[#e5c382]">3.</span> ภาษาเนื้อร้อง <span className="text-[11px] text-[#8cb8a6] font-normal">(Language Mode)</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full h-auto">
          {[
            { 
              id: 'Thai Only', 
              label: 'ภาษาไทย', 
              icon: <ThaiFlagIcon />, 
              sub: 'เน้นภาษาไทยสละสลวย' 
            },
            { 
              id: 'Thai-English Mix', 
              label: 'ไทย-อังกฤษ', 
              icon: <ThaiUkFlagIcon />, 
              sub: 'สไตล์ T-Pop / R&B' 
            },
            { 
              id: 'English Only', 
              label: 'English Only', 
              icon: <UkUsFlagIcon />, 
              sub: 'สไตล์สากล Global Pop' 
            },
          ].map(lang => {
            const isSelected = input.language === lang.id;
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => setInput(prev => ({ ...prev, language: lang.id as LanguageMode }))}
                className={`w-full h-auto min-h-[64px] px-3.5 py-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 relative overflow-visible ${
                  isSelected
                    ? 'bg-gradient-to-b from-[#2a4336] to-[#162920] border-2 border-[#e5c382] text-white shadow-xl shadow-black/70 ring-1 ring-[#e5c382]/40'
                    : 'skeuo-card hover:brightness-110 text-[#8cb8a6] hover:text-white border border-[#234d3d]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="shrink-0 flex items-center justify-center">
                    {lang.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`font-bold text-xs leading-tight ${isSelected ? 'text-[#faebd0]' : 'text-white'}`}>
                      {lang.label}
                    </p>
                    <p className="text-[10px] text-[#80a897] leading-tight mt-0.5">
                      {lang.sub}
                    </p>
                  </div>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-[#e5c382] text-[#0c1e17] flex items-center justify-center shrink-0 shadow-md">
                    <Check size={12} strokeWidth={3} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. DYNAMIC SECTION: THEME OR EXISTING LYRICS */}
      {input.mode === 'create' && (
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-[#c7ded4] flex items-center gap-1.5">
              <span className="text-[#e5c382]">4.</span> หัวข้อเพลง / ไอเดียเพลง (Theme & Story)
            </label>
            <span className="text-[11px] text-[#7ea998] font-mono">{input.theme.length} ตัวอักษร</span>
          </div>
          <div className="relative skeuo-inset rounded-xl p-2.5">
            <textarea
              value={input.theme}
              onChange={e => setInput(prev => ({ ...prev, theme: e.target.value }))}
              placeholder="พิมพ์เรื่องราว อารมณ์ หรือประเด็นที่ต้องการแต่ง เช่น ความรักที่ไม่สมหวัง, เพลงสร้างกำลังใจ, วิถีชีวิต หรือสถานการณ์สังคม..."
              rows={3}
              className="w-full bg-transparent text-[#f5fbf8] text-xs font-medium outline-none placeholder:text-[#4d7565] resize-y min-h-[75px] leading-relaxed"
            />
          </div>
        </div>
      )}

      {(input.mode === 'tune' || input.mode === 'complete') && (
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-[#c7ded4] flex items-center gap-1.5">
              <span className="text-[#e5c382]">4.</span> {input.mode === 'tune' ? 'วางเนื้อเพลงเดิมของคุณ (ทั้งเพลง หรือเฉพาะท่อนที่มี)' : 'วางเนื้อเพลงท่อนตั้งต้นเพื่อแต่งต่อเติม'}
            </label>
            
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs skeuo-btn-dark px-2.5 py-1 rounded-md transition flex items-center gap-1 cursor-pointer"
              >
                <Upload size={12} className="text-[#e5c382]" />
                <span>อัปโหลด (.txt/.doc)</span>
              </button>
              <span className="text-[11px] text-[#7ea998] font-mono">
                {input.originalLyrics.length} ตัวอักษร
              </span>
            </div>
          </div>

          {/* Hidden File Input */}
          <input 
            type="file" 
            ref={fileInputRef} 
            accept=".txt,.doc,.docx,.md" 
            onChange={handleFileUpload} 
            className="hidden" 
          />

          <div className="relative skeuo-inset rounded-xl p-2.5">
            <textarea
              id="original-lyrics-input"
              value={input.originalLyrics}
              onChange={e => {
                setInput(prev => ({ ...prev, originalLyrics: e.target.value }));
                if (formError) setFormError(null);
              }}
              placeholder={
                input.mode === 'tune'
                  ? 'วางเนื้อเพลงเดิมของคุณที่นี่ (เช่น Verse 1, Chorus หรือทั้งเพลง)... AI จะล็อคท่อนที่คุณไม่ได้สั่งแก้ไว้ 100% เหมือนเดิมเป๊ะ และแก้เฉพาะท่อนที่คุณสั่งเท่านั้น'
                  : 'วางท่อนที่คุณแต่งไว้ (เช่น Verse หรือ Chorus สั้นๆ)... AI จะนำไปเป็นแกนหลักและแต่งต่อเติมท่อนที่เหลือให้สมบูรณ์'
              }
              rows={5}
              className="w-full bg-transparent text-[#f5fbf8] text-xs font-medium outline-none placeholder:text-[#4d7565] resize-y min-h-[110px] leading-relaxed font-sans"
            />
          </div>

          {/* Quick Fine-Tuning Presets for Mode === 'tune' */}
          {input.mode === 'tune' && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#8cb8a6] font-semibold block">🎯 สไตล์การจูนเฉพาะจุด (คลิกเพิ่มในช่องคำสั่งทันที):</span>
                <span className="text-[10px] text-[#74c69d]">✓ ล็อคท่อนอื่นคงเดิม 100%</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TUNE_PRESETS.map(preset => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyTunePreset(preset.prompt)}
                    className="px-2.5 py-1 rounded-md text-[11px] font-medium skeuo-btn-dark flex items-center gap-1 cursor-pointer hover:border-[#d8ad63]"
                  >
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. คำสั่งพิเศษ (Creative Directives / Targeted Modification) */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center">
          <label className="text-xs font-bold text-[#c7ded4] flex items-center gap-1.5">
            <span className="text-[#e5c382]">5.</span> {input.mode === 'tune' ? 'ระบุจุดที่ต้องการให้แก้โดยเฉพาะ' : 'คำสั่งพิเศษหรือแนวคิดเพิ่มเติม (แต่งใหม่ทั้งหมด)'}
            <span className="text-[11px] text-[#7ea998] font-normal">{input.mode === 'tune' ? '(บังคับระบุเพื่อให้แก้ตรงจุด)' : '(ไม่บังคับ)'}</span>
          </label>
          {input.mode === 'tune' && (
            <span className="text-[10px] font-bold text-[#74c69d] bg-[#0c2419] px-2 py-0.5 rounded border border-[#1e4838]">
              🔒 ท่อนอื่นที่ไม่ระบุจะคงเดิม 100%
            </span>
          )}
        </div>
        
        <div className="skeuo-card p-3 space-y-2.5">
          <textarea
            value={input.instructions || ''}
            onChange={e => setInput(prev => ({ ...prev, instructions: e.target.value }))}
            placeholder={
              input.mode === 'tune'
                ? "ระบุท่อนหรือจุดที่ต้องการแก้ เช่น 'แก้เฉพาะท่อน Chorus ให้ติดหูขึ้น', 'แก้สัมผัสเฉพาะ Verse 2', 'เปลี่ยนท่อน Bridge เป็นคำว่า...', 'เกลี่ยพยางค์ 5-8 คำเฉพาะท่อนที่สะดุด' (ส่วนอื่นที่ไม่ระบุจะคงไว้เหมือนเดิม 100%)"
                : "ระบุแนวทางที่ต้องการ เช่น 'ต้องการท่อนแร็ปไฟลุก', 'เน้นอารมณ์อบอุ่นแบบ Acoustic', 'ท่อนฮุคเล่นคำจำง่าย'..."
            }
            rows={2}
            className="w-full bg-[#08120e] skeuo-inset rounded-lg p-2.5 text-[#f5fbf8] text-xs border-none outline-none resize-none placeholder:text-[#4d7565]"
          />

          <div className="flex flex-wrap justify-between items-center gap-2 pt-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              {onOpenInspirationModal && (
                <button
                  type="button"
                  onClick={onOpenInspirationModal}
                  className="text-xs skeuo-btn-dark px-2.5 py-1 rounded-md font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Lightbulb size={13} className="text-[#e5c382]" />
                  <span>คลังแรงบันดาลใจ (120 ไอเดีย)</span>
                </button>
              )}

              {onOpenStyleModal && (
                <button
                  type="button"
                  onClick={onOpenStyleModal}
                  className="text-xs skeuo-btn-dark px-2.5 py-1 rounded-md font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Wand2 size={13} className="text-[#e5c382]" />
                  <span>คลังสไตล์ (120 สไตล์)</span>
                </button>
              )}

              {input.mode === 'create' && (
                <button
                  type="button"
                  onClick={handleRandomTheme}
                  className="text-xs text-[#8cb8a6] hover:text-[#e5c382] font-semibold flex items-center gap-1 transition cursor-pointer px-2 py-1"
                >
                  <Dices size={13} />
                  <span>สุ่มด่วน</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-xs text-[#e5c382] hover:text-white flex items-center gap-1 transition cursor-pointer font-semibold"
            >
              <Sliders size={13} />
              <span>{showAdvanced ? 'ซ่อนตั้งค่า' : 'ตั้งค่าเสียงร้อง'}</span>
            </button>
          </div>
        </div>

        {/* Advanced Vocal Drawer */}
        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden skeuo-inset rounded-xl p-3 space-y-2"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#8cb8a6] font-bold block mb-1">เสียงร้อง (Vocal Gender)</label>
                  <select
                    value={input.vocalGender}
                    onChange={e => setInput(prev => ({ ...prev, vocalGender: e.target.value }))}
                    className="w-full bg-[#0e211a] border border-[#235241] text-xs text-white rounded-lg p-2 outline-none"
                  >
                    <option value="Not specified">อัตโนมัติ (Auto)</option>
                    <option value="Male">นักร้องชาย (Male)</option>
                    <option value="Female">นักร้องหญิง (Female)</option>
                    <option value="Duet">ร้องคู่ (Duet)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-[#8cb8a6] font-bold block mb-1">สไตล์เสียงร้อง (Vocal Texture)</label>
                  <input
                    type="text"
                    value={input.artist || ''}
                    onChange={e => setInput(prev => ({ ...prev, artist: e.target.value }))}
                    placeholder="เช่น Modern Pop, Soft Emotional..."
                    className="w-full bg-[#0e211a] border border-[#235241] text-xs text-white rounded-lg p-2 outline-none placeholder:text-[#4d7565]"
                  />
                </div>
              </div>

              {/* Suno Engine 50% 50% Parameter Sliders */}
              <div className="pt-2 border-t border-[#1a382d] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-[#e5c382] font-bold flex items-center gap-1">
                    <Sliders size={12} />
                    <span>พารามิเตอร์ Suno v6 (ปรับตามแนวเพลง · Variety = Off)</span>
                  </span>
                  <button
                    type="button"
                    onClick={applyRecommendedSunoSettings}
                    className="text-[9px] text-[#8cb8a6] hover:text-[#e5c382] underline cursor-pointer"
                  >
                    ใช้ค่าแนะนำแนว {genreRecommendation.category}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Weirdness Slider */}
                  <div className="bg-[#091510] p-2 rounded-lg border border-[#1a3b2f]">
                    <div className="flex justify-between items-center text-[10px] mb-1">
                      <span className="text-[#8cb8a6]">Weirdness (ความแปลกใหม่)</span>
                      <span className="font-mono font-bold text-[#e5c382]">{input.weirdness ?? 50}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={input.weirdness ?? 50}
                      onChange={e => setInput(prev => ({ ...prev, weirdness: Number(e.target.value) }))}
                      className="w-full accent-[#e5c382] h-1.5 bg-[#142a22] rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Style Influence Slider */}
                  <div className="bg-[#091510] p-2 rounded-lg border border-[#1a3b2f]">
                    <div className="flex justify-between items-center text-[10px] mb-1">
                      <span className="text-[#8cb8a6]">Style Influence (อิทธิพลสไตล์)</span>
                      <span className="font-mono font-bold text-[#52b788]">{input.styleInfluence ?? 50}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={input.styleInfluence ?? 50}
                      onChange={e => setInput(prev => ({ ...prev, styleInfluence: Number(e.target.value) }))}
                      className="w-full accent-[#52b788] h-1.5 bg-[#142a22] rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Form Error Banner */}
      {formError && (
        <div className="p-3 bg-amber-950/70 border border-amber-500/50 rounded-xl text-xs text-amber-200 flex items-start gap-2 animate-fadeIn">
          <span className="text-amber-400 text-sm">⚠️</span>
          <span className="leading-relaxed">{formError}</span>
        </div>
      )}

      {/* Main Big Skeuomorphic Generate Button */}
      <button
        type="submit"
        disabled={isGenerating}
        className="w-full py-4 px-6 rounded-xl font-black text-sm tracking-wide skeuo-btn-gold flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 mt-2 shadow-xl relative overflow-hidden group"
      >
        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition duration-200 pointer-events-none" />
        {isGenerating ? (
          <>
            <div className="w-4 h-4 border-2 border-[#1a1205]/30 border-t-[#1a1205] rounded-full animate-spin" />
            <span>
              {input.mode === 'tune' 
                ? 'กำลังจูนเนื้อร้องด้วย DeepSeek...' 
                : input.mode === 'complete'
                ? 'กำลังแต่งต่อเติมท่อนด้วย DeepSeek...'
                : 'กำลังสร้างสรรค์เพลงด้วย DeepSeek...'}
            </span>
          </>
        ) : (
          <>
            {input.mode === 'tune' ? (
              <>
                <Wand2 size={18} className="fill-[#1a1205]" />
                <span>จูนเฉพาะส่วนที่สั่งแก้ (ท่อนอื่นคงเดิม 100%)</span>
              </>
            ) : input.mode === 'complete' ? (
              <>
                <Music size={18} className="fill-[#1a1205]" />
                <span>แต่งต่อเติมท่อนเพลงด้วย AI</span>
              </>
            ) : (
              <>
                <Sparkles size={18} className="fill-[#1a1205]" />
                <span>สร้างเพลงใหม่ทั้งหมด 100% (แต่งใหม่ทั้งหมด)</span>
              </>
            )}
            <span className="text-[11px] font-bold text-[#45300e] bg-[#edd298]/60 px-2 py-0.5 rounded-full border border-[#b88636]/40 ml-1">
              DeepSeek · Suno v6
            </span>
          </>
        )}
      </button>

      {/* Modal: Select All Genres */}
      <AnimatePresence>
        {showAllGenresModal && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="skeuo-card-gold w-full max-w-lg p-5 space-y-4 shadow-2xl"
            >
              <div className="flex justify-between items-center border-b border-[#3b321c] pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Music size={16} className="text-[#e5c382]" />
                  <span>เลือกแนวเพลงทั้งหมด ({GENRES.length} แนว)</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAllGenresModal(false)}
                  className="p-1 text-[#8cb8a6] hover:text-white transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-72 overflow-y-auto custom-scrollbar p-1">
                {GENRES.map(g => {
                  const isSelected = selectedGenresArray.includes(g);
                  return (
                    <button
                      key={`modal-genre-${g}`}
                      type="button"
                      onClick={() => toggleGenre(g)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border text-left transition flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'skeuo-metal-plate text-white border-[#d8ad63]'
                          : 'skeuo-btn-dark'
                      }`}
                    >
                      <span className="truncate">{g}</span>
                      {isSelected && <Check size={14} className="text-[#e5c382] shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2 border-t border-[#3b321c]">
                <button
                  type="button"
                  onClick={() => setShowAllGenresModal(false)}
                  className="px-5 py-2 skeuo-btn-gold font-bold text-xs rounded-lg cursor-pointer"
                >
                  เสร็จสิ้น
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Select All Moods */}
      <AnimatePresence>
        {showAllMoodsModal && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="skeuo-card-gold w-full max-w-xl p-5 space-y-4 shadow-2xl"
            >
              <div className="flex justify-between items-center border-b border-[#3b321c] pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles size={16} className="text-[#e5c382]" />
                  <span>เลือกอารมณ์เพลงทั้งหมด ({MOODS.length} อารมณ์)</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAllMoodsModal(false)}
                  className="p-1 text-[#8cb8a6] hover:text-white transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-80 overflow-y-auto custom-scrollbar p-1">
                {MOODS.map(m => {
                  const isSelected = (input.moods || []).includes(m);
                  return (
                    <button
                      key={`modal-mood-${m}`}
                      type="button"
                      onClick={() => toggleMood(m)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border text-left transition flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'skeuo-metal-plate text-white border-[#d8ad63]'
                          : 'skeuo-btn-dark'
                      }`}
                    >
                      <span className="truncate">{m}</span>
                      {isSelected && <Check size={14} className="text-[#e5c382] shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2 border-t border-[#3b321c]">
                <button
                  type="button"
                  onClick={() => setShowAllMoodsModal(false)}
                  className="px-5 py-2 skeuo-btn-gold font-bold text-xs rounded-lg cursor-pointer"
                >
                  เสร็จสิ้น
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </form>
  );
};

export default LyricForm;
