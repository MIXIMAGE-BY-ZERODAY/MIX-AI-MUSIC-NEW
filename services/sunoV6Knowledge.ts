import type { SongInput, SunoModel } from '../types';

export interface GenreControlRecommendation {
  category: string;
  weirdness: number;
  styleInfluence: number;
  variety: 0;
  model: SunoModel;
  maxMode: boolean;
  bpmRange: [number, number];
  defaultBpm: number;
  durationAdvice: string;
  isFusion: boolean;
  isSlowTempo: boolean;
  isDuet: boolean;
  suggestedExcludes: string[];
  acousticInstrumentHints: string[];
  vocalHint: string;
  reason: string;
}

export const THAI_ACOUSTIC_INSTRUMENT_MAP: ReadonlyArray<{
  thai: RegExp;
  label: string;
  sunoPairing: string;
}> = [
  { thai: /พิณ|phin|หมอลำ|อีสาน|mor\s*lam|esan/i, label: 'พิณอีสาน', sunoPairing: 'plucked Thai phin electric lute with bright metallic twang' },
  { thai: /แคน|khaen|หมอลำ|อีสาน|mor\s*lam|esan/i, label: 'แคนอีสาน', sunoPairing: 'reedy khaen bamboo mouth organ harmonic drones' },
  { thai: /ระนาด|ranat|ไทยเดิม|thai\s*traditional|piphat/i, label: 'ระนาดเอก', sunoPairing: 'percussive wooden ranat ek Thai xylophone melodies' },
  { thai: /ขลุ่ย|khlui|ลูกกรุง|เพื่อชีวิต|thai\s*flute/i, label: 'ขลุ่ยเพียงออ', sunoPairing: 'breathy khlui Thai bamboo flute counter-melodies' },
  { thai: /ซอ|saw\s*[uo]|saw\s*duang|ไทยเดิม|ลูกกรุง/i, label: 'ซออู้/ซอด้วง', sunoPairing: 'expressive saw u Thai bowed two-string fiddle' },
  { thai: /ขิม|khim|ไทยเดิม|ลูกกรุง/i, label: 'ขิม', sunoPairing: 'shimmering Thai khim hammered dulcimer arpeggios' },
  { thai: /สะล้อ|ซึง|ล้านนา|lanna|salo|sueng/i, label: 'สะล้อ/ซึง (ล้านนา)', sunoPairing: 'Northern Thai Lanna salo bowed fiddle and sueng plucked lute' },
  { thai: /โปงลาง|pong\s*lang/i, label: 'โปงลาง', sunoPairing: 'bright wooden pong lang Isan log xylophone riffs' },
  { thai: /กลองยาว|klong\s*yao|สามช่า|โจ๊ะ|รำวง/i, label: 'กลองยาว/สามช่า', sunoPairing: 'driving klong yao hand drums and syncopated ching cymbals' },
];

/**
 * 10 Thai tonal & pronunciation risk patterns from ZERODAY AI Song Soul Ch. 7.3.
 * Used to guide word selection BEFORE generation (instead of auto-rewriting spelling per R-06).
 */
export const THAI_TONAL_RISK_RULES: readonly string[] = [
  'Lines >9 syllables -> split into two balanced phrases',
  'Long Pali-Sanskrit compounds (e.g., ประสบการณ์, อภินันทนาการ, อาวรณ์) -> prefer natural everyday Thai words',
  'Consonant clusters on downbeats (e.g., ครอบครัว, ความเชื่อ, กล้าหาญ) -> move off beat 1 or choose cleaner onset',
  'Falling tone (ไม้โท) on sustained high peak notes -> prefer open long vowels (อา, ออ, โอ, แอ, เออ)',
  'Short vowels on sustained notes -> swap to long vowels where melodies hold',
  'Numbers, dates, and English abbreviations (OK, DJ) -> write clearly or avoid mid-line clutter',
  'Mid-line Thai-English switching -> split Thai and English cleanly across phrase boundaries',
  'Ambiguous homographs (e.g., เพลา, ตากลม) -> avoid or anchor unambiguously in context',
  'Phrase-ending tones clashing with melody drop -> align tonal contour with phrase cadence',
  'Low-class consonants with tone-mark mismatch (e.g., ค่า/ค้า) -> test singability and avoid dense clusters',
];

export const BANNED_ENGLISH_CLICHES: readonly string[] = [
  'neon',
  'concrete jungle',
  'story unfolds',
  'shattered',
  'echoes',
  'shadows',
  'ghosts',
  'silver',
  'whisper',
  'crystal',
  'velvet',
  'tapestry',
  'symphony of',
];

export const REDUNDANT_SYNONYM_GROUPS: ReadonlyArray<readonly string[]> = [
  ['sad', 'melancholic', 'heartbreaking', 'sorrowful', 'mournful'],
  ['happy', 'joyful', 'cheerful', 'upbeat', 'uplifting'],
  ['energetic', 'high-energy', 'lively', 'dynamic'],
  ['warm', 'cozy', 'tender', 'gentle'],
  ['dreamy', 'ethereal', 'atmospheric', 'ambient'],
  ['dark', 'moody', 'brooding', 'gloomy'],
];

export function extractThaiInstrumentHints(text: string): string[] {
  const hints: string[] = [];
  for (const item of THAI_ACOUSTIC_INSTRUMENT_MAP) {
    if (item.thai.test(text) && !hints.includes(item.sunoPairing)) {
      hints.push(item.sunoPairing);
    }
  }
  return hints.slice(0, 3);
}

export function recommendSunoControls(
  input: Pick<SongInput, 'genre' | 'moods' | 'length' | 'theme' | 'artist' | 'language' | 'vocalGender' | 'sunoSettings'>
): GenreControlRecommendation {
  const genreText = (input.genre || 'Pop').trim();
  const moodText = (input.moods || []).join(' ');
  const combined = `${genreText} ${moodText} ${input.theme || ''} ${input.artist || ''}`.toLowerCase();
  const genreParts = genreText.split(/,\s*/).map((part) => part.trim()).filter(Boolean);
  const isFusion = genreParts.length >= 2 || /fusion|ผสม|cross|mashup|ลูกทุ่ง.*ร็อก|หมอลำ.*(?:edm|hip|rock|trap|synth)/i.test(combined);
  const effectiveVocalGender = (input.sunoSettings?.vocalGender || input.vocalGender || '').toLowerCase();
  const isDuet = effectiveVocalGender === 'duet' || /duet|ร้องคู่/i.test(combined);
  const needsMaxMode = input.length !== '2-3 min' || isFusion || isDuet;

  const acousticInstrumentHints = extractThaiInstrumentHints(`${genreText} ${input.theme || ''} ${input.artist || ''}`);

  let category = 'Pop / Contemporary';
  let weirdness = 25;
  let styleInfluence = 70;
  let model: SunoModel = 'v6-pro';
  let bpmRange: [number, number] = [92, 118];
  let defaultBpm = 102;
  let suggestedExcludes = ['harsh distortion', 'muddy low end', 'over-processed autotune'];
  let vocalHint = 'clear Thai diction, intimate close-miked forward lead vocal';
  let reason = 'Pop มาตรฐาน: Style Influence สูงเพื่อให้โครงสร้างคมชัด Weirdness ต่ำเพื่อเมโลดี้ติดหู และ Variety = Off';

  if (
    /ballad|บัลลาด|ช้า|เศร้า|sad|heartbreak|อกหัก|acoustic|อะคูสติก|ลูกกรุง|luk\s*krung/i.test(combined) &&
    !/rock|edm|trap|dance|hip-?hop|mor\s*lam|หมอลำ/i.test(genreText.toLowerCase())
  ) {
    category = 'Thai Ballad / Acoustic';
    weirdness = 22;
    styleInfluence = 72;
    model = 'v6-pro';
    bpmRange = [66, 78];
    defaultBpm = 72;
    suggestedExcludes = ['heavy drums', 'harsh EDM synth', 'busy percussion'];
    vocalHint = 'warm emotional vocal, clear Thai diction, close-miked breathy phrasing, sustained open vowels';
    reason = 'เพลงช้า/บัลลาด: คุม Weirdness 20-25% ให้เมโลดี้ซึ้งไม่เพี้ยน แนะนำ Custom 5:00 + จุลภาคหายใจกลางบรรทัดเพื่อกันอาการเร่งคำร้อง';
  } else if (/ลูกทุ่ง|หมอลำ|อีสาน|luk\s*thung|mor\s*lam|esan|เพื่อชีวิต|phuea\s*chiwit|ไทยเดิม|thai\s*traditional|ล้านนา|lanna/i.test(combined)) {
    const isUpbeat = /หมอลำ|mor\s*lam|สามช่า|โจ๊ะ|รำวง|dance|edm|rock|ร็อก/i.test(combined);
    category = isUpbeat ? 'Thai Folk / Mor Lam Upbeat' : 'Thai Luk Thung / Phuea Chiwit';
    weirdness = isFusion ? 52 : 30;
    styleInfluence = 74;
    model = /เพื่อชีวิต|rock|ร็อก|grunge|fusion/i.test(combined) ? 'v6-wild' : 'v6-pro';
    bpmRange = isUpbeat ? [118, 138] : [74, 92];
    defaultBpm = isUpbeat ? 128 : 82;
    suggestedExcludes = isUpbeat ? ['muddy mix', 'weak snare', 'sleepy tempo'] : ['EDM drop', 'robotic autotune', 'harsh metal'];
    vocalHint = /ไทยเดิม|ลูกกรุง|ล้านนา/i.test(combined)
      ? 'Thai classical melisma, ornamented Thai vocal, clear Thai diction'
      : 'warm rural Thai vibrato, expressive Luk Thung phrasing, clear Thai diction';
    reason = 'แนวเพลงไทยพื้นถิ่น/ลูกทุ่ง: ใช้ Style Influence 70-75% คู่ Acoustic Material Pairing เพื่อรักษาเสียงเครื่องดนตรีไทยและลูกเอื้อน';
  } else if (/t-?pop|k-?pop|city\s*pop|synthwave|disco|funk|dance/i.test(combined)) {
    category = 'T-Pop / City Pop / Dance';
    weirdness = 30;
    styleInfluence = 76;
    model = 'v6-pro';
    bpmRange = [104, 126];
    defaultBpm = 114;
    suggestedExcludes = ['muddy guitars', 'lo-fi vinyl hiss', 'sloppy timing'];
    vocalHint = 'crisp modern pop vocal, tight harmonies, extremely clear crisp Thai pronunciation';
    reason = 'T-Pop / City Pop: ใช้ Style Influence 75%+ ล็อกกรูฟและซาวด์โมเดิร์นให้คมกริบ';
  } else if (/rock|metal|grunge|punk|alternative|indie\s*rock|blues-?rock|alt-?country|ร็อก|เมทัล/i.test(combined)) {
    category = 'Rock / Alternative / Metal';
    weirdness = 36;
    styleInfluence = 65;
    model = 'v6-wild';
    bpmRange = /metal|punk/i.test(combined) ? [132, 168] : [96, 132];
    defaultBpm = /metal|punk/i.test(combined) ? 148 : 116;
    suggestedExcludes = ['bubblegum pop synth', 'thin plastic drums', 'over-polished autotune'];
    vocalHint = 'gritty emotional rock vocal, dynamic chest-to-belt delivery, clear Thai diction';
    reason = 'Rock / Grunge / Metal / Blues-Rock: แนะนำ v6-wild เพื่อให้ได้ความดิบ ไดนามิกกลอง-กีตาร์จริง ไม่ไหลกลับไปเนียบแบบป๊อป';
  } else if (/hip-?hop|rap|trap|drill|boombap|แร็ป/i.test(combined)) {
    category = 'Hip-Hop / Rap / Trap';
    weirdness = 32;
    styleInfluence = 62;
    model = 'v6-pro';
    bpmRange = /boombap/i.test(combined) ? [84, 96] : [126, 146];
    defaultBpm = /boombap/i.test(combined) ? 90 : 136;
    suggestedExcludes = ['cheesy pop brass', 'operatic vocals', 'muddy sub-bass'];
    vocalHint = 'rhythmic articulate Thai rap delivery, laid-back pocket, dry forward vocal';
    reason = 'Hip-Hop / Trap: คุม Style Influence 60-65% เพื่อให้ 808 และโฟลว์แร็ปลงจังหวะเป๊ะ';
  } else if (/r&b|soul|neo-?soul/i.test(combined)) {
    category = 'R&B / Neo-Soul';
    weirdness = 34;
    styleInfluence = 64;
    model = /soul|grit|vintage/i.test(combined) ? 'v6-wild' : 'v6-pro';
    bpmRange = [74, 96];
    defaultBpm = 84;
    suggestedExcludes = ['harsh EDM lead', 'rigid quantized drums', 'shrill highs'];
    vocalHint = 'silky soulful vocal, subtle melisma, warm chest voice and falsetto lift, clear Thai diction';
    reason = 'R&B / Soul: สมดุล Style 64% / Weirdness 34% เปิดทางให้ลูกเอื้อนและกรูฟแบบมนุษย์';
  } else if (/jazz|bossa|blues|แจ๊ส|บอสซ่า/i.test(combined)) {
    category = 'Jazz / Bossa / Blues';
    weirdness = 48;
    styleInfluence = 55;
    model = 'v6-wild';
    bpmRange = [76, 112];
    defaultBpm = 90;
    suggestedExcludes = ['harsh digital synth', 'heavy trap 808', 'brickwall compression'];
    vocalHint = 'intimate conversational vocal, laid-back pocket phrasing, warm room ambience';
    reason = 'Jazz / Blues: เปิด Weirdness 45-55% และใช้ v6-wild เพื่อให้คอร์ดและสวิงดูมีชีวิตชีวา';
  } else if (/edm|electronic|house|techno|lo-?fi|ambient|synth/i.test(combined)) {
    const isLofi = /lo-?fi|ambient|chill/i.test(combined);
    category = isLofi ? 'Lo-Fi / Chill Electronic' : 'EDM / Electronic';
    weirdness = isLofi ? 38 : 44;
    styleInfluence = 58;
    model = 'v6-pro';
    bpmRange = isLofi ? [72, 86] : [120, 134];
    defaultBpm = isLofi ? 78 : 126;
    suggestedExcludes = isLofi ? ['aggressive distortion', 'loud stadium drop'] : ['acoustic country twang', 'muddy reverb'];
    vocalHint = isLofi ? 'soft intimate close-miked dry vocal, gentle breathy phrasing' : 'bright soaring vocal sitting above clean sidechained synths';
    reason = 'Electronic / EDM: Weirdness 38-45% สร้างซาวด์ดีไซน์สดใหม่โดยไม่หลุดโครงสร้าง';
  }

  if (isFusion) {
    category = `Fusion (${genreParts.slice(0, 2).join(' × ') || genreText})`;
    weirdness = Math.max(weirdness, 50);
    styleInfluence = Math.min(75, Math.max(styleInfluence, 68));
    model = 'v6-wild';
    reason = 'Multi-Style Fusion: เปิด Role-Assignment 4 ชั้น + Style Influence ~70% / Weirdness ~52% และแนะนำ v6-wild เพื่อไม่ให้โดน Pop Gravity Well ดูดกลืน';
  }

  // Suno v6 Duet Protocol (PDF p. 4, 31): v6 Pro + Variety Off + Style Influence 80-90%
  if (isDuet) {
    model = 'v6-pro';
    styleInfluence = Math.max(styleInfluence, 84);
    weirdness = Math.min(weirdness, 35);
    vocalHint = 'Male and Female Duet, alternating vocal leads with distinct contrasting timbres, clear Thai diction, layered chorus harmony';
    reason = 'Duet Protocol (Suno v6): ล็อกโมเดล v6 Pro, Variety = Off (0%) และดัน Style Influence 80–90% เพื่อให้แบ่งพาร์ตร้องชาย–หญิงชัดเจน';
  }

  const isSlowTempo = defaultBpm <= 80;
  const durationAdvice = isSlowTempo
    ? 'Custom 5:00 (ป้องกัน Slow-Tempo Vocal Rushing ใน Suno v6)'
    : input.length === '4-5 min'
      ? 'Custom 4:30 - 5:00 + เปิด Max Mode'
      : input.length === '3-4 min'
        ? 'Auto หรือ Custom 3:45 + เปิด Max Mode'
        : 'Auto (2:30 - 3:00)';

  return {
    category,
    weirdness,
    styleInfluence,
    variety: 0,
    model,
    maxMode: needsMaxMode,
    bpmRange,
    defaultBpm,
    durationAdvice,
    isFusion,
    isSlowTempo,
    isDuet,
    suggestedExcludes,
    acousticInstrumentHints,
    vocalHint,
    reason,
  };
}
