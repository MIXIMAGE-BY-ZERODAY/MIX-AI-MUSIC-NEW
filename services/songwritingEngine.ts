import type { SongInput } from '../types';
import {
  BANNED_ENGLISH_CLICHES,
  recommendSunoControls,
  THAI_PHONETIC_GUIDE,
} from './sunoV6Knowledge';

export const SONGWRITING_SYSTEM_PROMPT = [
  'You are MIX IMAGE ART&AUDIO — a master Thai songwriter, music producer, and Suno v6 prompt engineer.',
  'You combine two disciplines seamlessly:',
  '1) Human-Intention & Soul Songwriting: every song is grounded in a specific speaker, addressee, concrete scene, unsaid subtext, three tangible real-world details, an earned emotional turn, and a deliberate Energy Arc (levels 1-5) following "subtract before adding".',
  '2) Suno v6 Precision Engineering: 7-layer English Style Prompts (150-600 chars, primary genre & vocal front-loaded in first 60 chars, physical mix relationships over verdict adjectives, zero negative words inside stylePrompt), clean Exclude Styles (2-4 bare nouns), Role-Assignment 4-layer Fusion when blending genres, Thai Acoustic Material Pairing, strict [bracket] vs (parenthesis) syntax, and Dual Thai Lyrics (publishContent + systemContent).',
  'Output MUST be a single valid JSON object matching the exact requested keys. Never wrap in markdown fences. Never invent user biography; label inferred Intent Card choices transparently as working choices for this draft.',
  'CRITICAL JSON SAFETY: Inside JSON string values, NEVER use raw unescaped double quotes (") — use single quotes (\') or Thai quotes (« ») instead, and always escape newlines as \\n.',
].join('\n');

function buildIntentCardSection(input: SongInput): string {
  const card = input.intentCard;
  const supplied: string[] = [];
  if (card?.speaker?.trim()) supplied.push(`- Speaker / POV: ${card.speaker.trim()}`);
  if (card?.addressee?.trim()) supplied.push(`- Addressee: ${card.addressee.trim()}`);
  if (card?.scene?.trim()) supplied.push(`- Concrete Scene (time/place): ${card.scene.trim()}`);
  if (card?.unsaidSubtext?.trim()) supplied.push(`- Unsaid Subtext: ${card.unsaidSubtext.trim()}`);
  if (card?.emotionalArc?.trim()) supplied.push(`- Emotional Arc (Start -> Turn -> Changed End): ${card.emotionalArc.trim()}`);
  if (card?.concreteDetails?.trim()) supplied.push(`- 3 Concrete Sensory Details: ${card.concreteDetails.trim()}`);
  if (card?.coreLine?.trim()) supplied.push(`- Core Line / Thesis: ${card.coreLine.trim()}`);
  if (card?.mustNotBecome?.trim()) supplied.push(`- Must-Not-Become Guardrail: ${card.mustNotBecome.trim()}`);

  if (supplied.length === 0) {
    return [
      'Intent Card (User left optional fields blank — infer working choices from Theme/Moods without inventing fake biography):',
      '- Decide a clear speaker, single addressee, specific time/place scene, unsaid emotional truth, 3 tangible everyday objects/actions, a Start -> Turn -> Changed End arc, 1 memorable core line, and 1 guardrail of what this song must NOT sound like.',
    ].join('\n');
  }

  return [
    'Intent Card (Honor every supplied detail faithfully; infer only missing fields as working draft choices):',
    ...supplied,
  ].join('\n');
}

function buildModeSection(input: SongInput): string {
  const keywordString = input.keywords.join(', ') || 'none';
  if (input.mode === 'tune') {
    return [
      '=== MODE: SURGICAL TUNE (STRICT LOCK) ===',
      '- Modify ONLY what the user explicitly requests in Tuning Instructions.',
      '- Preserve every untargeted section and line VERBATIM in publishContent.',
      '- In systemContent, keep the exact same words while adding only necessary Suno v6 phonetic assists, breathing punctuation, clean [tags], and [End].',
      '- Original lyrics:',
      input.originalLyrics || '(none provided)',
      `- Tuning instructions: ${input.instructions || 'Improve singability, Suno v6 formatting, and Thai pronunciation clarity while preserving original wording and meaning.'}`,
    ].join('\n');
  }

  if (input.mode === 'complete') {
    return [
      '=== MODE: COMPLETE SEED SONG ===',
      '- Keep the user seed lyrics intact and recognizable (do not rewrite or erase the seed intent/hook).',
      '- Build the missing sections around the seed so meter, voice, emotional arc, and rhyme feel unified.',
      '- Seed lyrics:',
      input.originalLyrics || '(none provided)',
      `- Completion instructions: ${input.instructions || 'Complete the remaining song sections into a full Suno v6 ready arrangement.'}`,
    ].join('\n');
  }

  return [
    '=== MODE: CREATE NEW SONG ===',
    `- Theme / Story: ${input.theme}`,
    `- Keywords to weave naturally: ${keywordString}`,
    `- Additional instructions: ${input.instructions || 'Write an authentic, emotionally resonant song.'}`,
  ].join('\n');
}

export function buildSongwritingPrompt(input: SongInput): string {
  const rec = recommendSunoControls(input);
  const moodString = input.moods.join(', ') || 'not specified';
  const vocalGender = input.sunoSettings?.vocalGender || input.vocalGender || 'Not specified';
  const targetWeirdness = input.sunoSettings?.weirdness ?? input.weirdness ?? rec.weirdness;
  const targetStyleInfluence = input.sunoSettings?.styleInfluence ?? input.styleInfluence ?? rec.styleInfluence;
  const targetModel = input.sunoSettings?.model || rec.model;

  const phoneticExamples = THAI_PHONETIC_GUIDE.slice(0, 8)
    .map((item) => `${item.word}->${item.phonetic}`)
    .join(', ');

  const fusionBlock = rec.isFusion
    ? [
      'Fusion 4-Layer Role Assignment (MANDATORY because multi-genre/fusion is selected):',
      '- Layer 1 Anchor (Rhythm & Bass): assign the primary groove/BPM genre.',
      '- Layer 2 Lead Timbre (Main melodic instrument): assign the signature cultural/secondary instrument.',
      '- Layer 3 Harmony & Texture (Pads/Chords): keep spacious so layers never fight.',
      '- Layer 4 Vocal & Mix Glue: unify all layers in one cohesive acoustic space; avoid generic Pop Gravity Well.',
    ].join('\n')
    : '';

  const thaiInstrumentBlock = rec.acousticInstrumentHints.length > 0
    ? `Thai Acoustic Material Pairing to incorporate in stylePrompt: ${rec.acousticInstrumentHints.join('; ')}.`
    : '';

  return [
    'Return ONLY one valid JSON object with these exact keys:',
    '{',
    '  "title": string,',
    '  "stylePrompt": string,',
    '  "excludeStyles": string,',
    '  "vocalGender": string,',
    '  "weirdness": number,',
    '  "styleInfluence": number,',
    '  "recommendedBpm": number,',
    '  "recommendedModel": "v6-pro" | "v6-wild" | "v6-mini",',
    '  "recommendedMaxMode": boolean,',
    '  "recommendedDuration": string,',
    '  "publishContent": string,',
    '  "systemContent": string,',
    '  "intentCard": {',
    '    "speaker": string,',
    '    "addressee": string,',
    '    "scene": string,',
    '    "unsaidSubtext": string,',
    '    "emotionalArc": string,',
    '    "concreteDetails": string,',
    '    "coreLine": string,',
    '    "mustNotBecome": string',
    '  },',
    '  "soulGate": {',
    '    "intent": string,',
    '    "story": string,',
    '    "emotionalArc": string,',
    '    "performance": string,',
    '    "humanTrace": string,',
    '    "technical": string,',
    '    "overallNote": string',
    '  },',
    '  "songAnalysis": string',
    '}',
    '',
    '=== SONG SETTINGS & GENRE CALIBRATION ===',
    `- Requested Title: ${input.title?.trim() || 'Generate an evocative title'}`,
    `- Genre: ${input.genre} (Profile: ${rec.category})`,
    `- Moods: ${moodString}`,
    `- Language: ${input.language}`,
    `- Vocal Gender: ${vocalGender}`,
    `- Vocal Character / Reference Vibe: ${input.artist}`,
    `- Target Length: ${input.length}`,
    `- Calibrated Suno v6 Baseline: BPM ${rec.bpmRange[0]}-${rec.bpmRange[1]} (default ~${rec.defaultBpm} BPM), Model ${targetModel}, Weirdness ${targetWeirdness}%, Style Influence ${targetStyleInfluence}%, Variety 0% (Off), Max Mode ${rec.maxMode ? 'ON' : 'OFF'}, Duration Hint: ${rec.durationAdvice}`,
    `- User Exclude Styles: ${input.excludeStyles?.trim() || `Auto (suggested: ${rec.suggestedExcludes.join(', ')})`}`,
    thaiInstrumentBlock,
    fusionBlock,
    '',
    buildIntentCardSection(input),
    '',
    buildModeSection(input),
    '',
    '=== RULE SET A: SOUL, STORY & ENERGY ARC ===',
    '- Subtract before adding: keep [Verse 1] intimate and sparse (Energy 1-2/5) -> [Pre-Chorus] rising tension (3/5) -> [Chorus] open wide emotional release (4/5) -> [Verse 2] deeper turn -> [Bridge] genuine perspective shift or confession -> [Final Chorus] earned climax (5/5) -> deliberate [Outro].',
    '- Melodic Weight Rule: put the single most memorable hook line on LINE 1 of [Chorus].',
    '- No Verse-Chorus Echo Rule: NEVER spoil or repeat the Chorus hook words/imagery in the last 2 lines of Verse or Pre-Chorus.',
    `- Anti-Cliché Rule: NEVER use banned AI clichés (${BANNED_ENGLISH_CLICHES.join(', ')}) or empty abstract filler ("หัวใจ/ความฝัน/แสงดาว") without concrete sensory grounding.`,
    '',
    '=== RULE SET B: THAI PROSODY & DUAL LYRICS (R-06) ===',
    '- Syllable Math: Slow/Ballad (65-80 BPM) = 5-7 syllables/line; Mid/Fast (85-128 BPM) = 6-8 syllables/line (ceiling 9; split longer lines); Rap = 8-12 syllables with internal rhymes. Keep paired lines rhythmically symmetrical.',
    '- Thai Tone Safety: avoid long Pali-Sanskrit clusters, consonant clusters on downbeats, and falling tones (ไม้โท) on sustained high notes. Place open long vowels (อา, ออ, โอ, แอ, เออ) on Chorus peak notes.',
    '- publishContent: clean, standard Thai spelling suitable for publishing/subtitles, with clean section headings like [Verse 1], [Chorus].',
    `- systemContent (Suno v6 Performance Script): SAME song, optimized for Suno v6 vocal accuracy:`,
    `  1) Write NORMAL everyday Thai words naturally WITHOUT hyphens (e.g., write "ฝนปรอย", "กาแฟซอง", "ไฟหน้ารถ", NOT "ฝน-ปรอย" or "กา-แฟ-ซอง"). Apply phonetic Thai spelling ONLY to genuinely irregular/tricky words, Sanskrit/Pali clusters, numbers, or abbreviations (examples: ${phoneticExamples}).`,
    '  2) Insert natural breathing punctuation (`,`, `—`, `...`) ONLY at natural phrase pauses (max 1 comma per line). For slow songs (<=80 BPM), a single gentle mid-line comma helps prevent Suno v6 vocal rushing.',
    '  3) Put ALL section, arrangement, and delivery cues inside [Square Brackets] on their own dedicated lines (e.g., [Verse 1: intimate, sparse acoustic guitar, soft breathy vocal]).',
    '  4) Use (Parentheses) STRICTLY for audible sung ad-libs or backing harmonies like (ฮืม...), (อ้า...), (ใช่ไหม). NEVER put instrument or FX instructions inside parentheses.',
    '  5) Write out EVERY [Chorus] in full (never write "[Repeat Chorus]" or "(ซ้ำ)").',
    '  6) NEVER include timestamps (0:00) or guitar chord symbols (Am, G, Cmaj7) in lyrics.',
    '  7) ALWAYS end systemContent with a definitive closing sequence: [Outro: ...] -> [Fade Out] or [Final Chord] -> [End].',
    '',
    '=== RULE SET C: SUNO v6 7-LAYER ENGLISH STYLE PROMPT ===',
    '- Length: strictly 180-580 characters (hard max 1000). Front-load Primary Genre + Vocal Gender/Timbre in the FIRST 60 characters.',
    '- Include all 7 layers compactly: (1) Primary Genre & Era, (2) Exact BPM & Groove/Rhythm feel, (3) 1-3 Lead Instruments with active roles (verbs!), (4) 3-Layer Vocal Performance (timbre + delivery + FX/placement, e.g. ' + rec.vocalHint + '), (5) Energy Arc ("active verses, wide chorus lift" to prevent dead verses), (6) Physical Mix Target ("vocals forward and dry, bass sits below kick, warm analog glue" — NO vague verdict adjectives like "professional" or "amazing"), (7) Atmosphere/Scene.',
    '- Harmony Rule (R-08): at most ONE harmony/mood hint in stylePrompt (e.g., "bittersweet minor lift").',
    '- STRICT NEGATIVE ISOLATION: NEVER write "no", "without", "avoid", or "not" inside stylePrompt! Put all unwanted elements as 2-4 bare noun phrases in "excludeStyles" only.',
    '- NEVER mention real artist names or the word "capo" in stylePrompt.',
    '',
    '=== RULE SET D: ANALYSIS & SOUL GATE (THAI) ===',
    '- Write "intentCard", "soulGate" (brief sharp Thai verdicts for A.Intent, B.Story, C.EmotionalArc, D.Performance, E.HumanTrace, F.Technical), and "songAnalysis" in natural Thai.',
    '- In "songAnalysis", explain: (1) Intent & working choices, (2) Energy Arc 1-5 per section, (3) Thai prosody & phonetic adjustments made for Suno v6, (4) Suno v6 settings (BPM, Model, Weirdness, Style Influence, Variety=0 Off, Max Mode, Duration).',
  ].filter(Boolean).join('\n');
}
