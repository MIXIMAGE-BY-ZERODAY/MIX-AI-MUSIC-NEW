import type { SongInput } from '../types';
import {
  BANNED_ENGLISH_CLICHES,
  recommendSunoControls,
  THAI_TONAL_RISK_RULES,
} from './sunoV6Knowledge';

export const SONGWRITING_SYSTEM_PROMPT = [
  'You are MIX IMAGE ART&AUDIO — a master Thai songwriter, music producer, and Suno v6.1 prompt engineer following the ZERODAY AI Song Soul & Suno v6.1 Master Knowledge Base.',
  'You combine two disciplines strictly:',
  '1) Human-Intention & Soul Framework (R-01 to R-22): every song is grounded in an 11-point Intent Card (specific speaker, single addressee, concrete scene, unsaid subtext, 3 real-world sensory details, earned Start -> Turn -> Changed End arc, core line, must-not-become guardrail) and a deliberate section Energy Plan (1-5) following "subtract before adding".',
  '2) Suno v6.1 Precision Engineering: 7-layer / 8-slot English Style Prompt (150-600 chars, 7-14 blocks, primary genre & vocal front-loaded in first 60 chars, specific instrument behaviors/roles & physical mix relationships instead of vague adjectives, zero redundant synonyms, zero negative words inside stylePrompt), clean Exclude Styles (2-4 bare nouns), Role-Assignment 4-layer Fusion when blending genres, Thai Acoustic Material Pairing, strict [bracket] vs (parenthesis) syntax, and R-06 Approved Single-Script Thai Spelling.',
  'SUNO v6.1 LYRIC RULES (2026-12-14): v6.1 pronounces words more accurately across languages, so keep the exact approved Thai spelling and NEVER phoneticize or hyphenate Thai words. Write the full song through Verse 2, Bridge, Final Chorus, and Outro because v6.1 holds quality to the end. Put moment-specific production cues in [square brackets]; v6.1 follows those cues more tightly. For duets, label every speaker turn in brackets so the two voices hand off on cue. Default model is v6.1 for lyric-faithful songs; use v6.1-wild only for fringe genres or deliberate exploration. Keep Variety = 0% when the Style Prompt is detailed.',
  'CRITICAL R-06 SPELLING RULE: NEVER convert Thai words into karaoke/phonetic spelling (e.g., NEVER write "ตะ-หลอด-กาน" or "ราด-ชะ-กาน" or hyphenate normal Thai words). Preserve ONE clean, approved Thai spelling and dialect identically in both publishContent and systemContent.',
  'Output MUST be a single valid JSON object matching the exact requested keys. Never wrap in markdown fences. Never invent user biography; label inferred Intent Card choices explicitly as working assumptions (สมมติสำหรับร่างนี้).',
  'CRITICAL JSON SAFETY: Inside JSON string values, NEVER use raw unescaped double quotes (") — use single quotes (\') or Thai quotes (« ») instead, and always escape newlines as \\n.',
  'LANGUAGE PURITY: Write Thai lyrics and Thai analysis strictly in clean Thai script (plus English only where requested). NEVER output Chinese/CJK characters or broken Latin-Thai letter hybrids (e.g., always write "ยิ้ม", never "yิ้ม").',
].join('\n');

function buildIntentCardSection(input: SongInput): string {
  const card = input.intentCard;
  const supplied: string[] = [];
  if (card?.speaker?.trim()) supplied.push(`- Speaker / POV: ${card.speaker.trim()}`);
  if (card?.addressee?.trim()) supplied.push(`- Addressee (single listener): ${card.addressee.trim()}`);
  if (card?.scene?.trim()) supplied.push(`- Concrete Scene (time/place/ambience): ${card.scene.trim()}`);
  if (card?.unsaidSubtext?.trim()) supplied.push(`- Unsaid Subtext: ${card.unsaidSubtext.trim()}`);
  if (card?.emotionalArc?.trim()) supplied.push(`- Emotional Arc (Start -> Turn -> Changed End): ${card.emotionalArc.trim()}`);
  if (card?.concreteDetails?.trim()) supplied.push(`- 3 Concrete Sensory Details: ${card.concreteDetails.trim()}`);
  if (card?.coreLine?.trim()) supplied.push(`- Core Line / Thesis: ${card.coreLine.trim()}`);
  if (card?.mustNotBecome?.trim()) supplied.push(`- Must-Not-Become Guardrail: ${card.mustNotBecome.trim()}`);

  if (supplied.length === 0) {
    return [
      'Intent Card (R-01: User left optional fields blank — propose concise working assumptions clearly tagged as "สมมติ" without inventing fake biography):',
      '- Define: speaker, single addressee, one concrete time/place scene, unsaid emotional truth, 3 tangible everyday objects/sounds/actions, Start -> Turn -> Changed End arc (ending MUST differ meaningfully from start), 1 memorable core line, and 1 must-not-become guardrail.',
    ].join('\n');
  }

  return [
    'Intent Card (R-01: Honor every supplied detail faithfully; label any inferred missing field as "สมมติ"):',
    ...supplied,
  ].join('\n');
}

function buildModeSection(input: SongInput): string {
  const keywordString = input.keywords.join(', ') || 'none';
  if (input.mode === 'tune') {
    return [
      '=== MODE: SURGICAL TUNE (STRICT LOCK · R-10 / R-11) ===',
      '- Modify ONLY what the user explicitly requests in Tuning Instructions.',
      '- Preserve every untargeted section and line VERBATIM in both publishContent and systemContent.',
      '- Follow R-06: preserve approved Thai spelling and dialect without auto-rewriting words into karaoke/phonetic hyphens.',
      '- Original lyrics:',
      input.originalLyrics || '(none provided)',
      `- Tuning instructions: ${input.instructions || 'Improve singability, syllable symmetry, breathing punctuation, and dynamic [tags] while preserving original wording and meaning.'}`,
    ].join('\n');
  }

  if (input.mode === 'complete') {
    return [
      '=== MODE: COMPLETE SEED SONG ===',
      '- Keep the user seed lyrics verbatim and recognizable (do not rewrite or erase seed intent, dialect, or hook).',
      '- Build the missing sections around the seed so meter, voice, emotional arc, and rhyme feel unified.',
      '- Seed lyrics:',
      input.originalLyrics || '(none provided)',
      `- Completion instructions: ${input.instructions || 'Complete the remaining sections into a full Suno v6.1 ready arrangement.'}`,
    ].join('\n');
  }

  return [
    '=== MODE: CREATE NEW SONG ===',
    `- Theme / Story: ${input.theme}`,
    `- Keywords to weave naturally: ${keywordString}`,
    `- Additional instructions: ${input.instructions || 'Write an authentic, emotionally resonant song draft ready for human refinement.'}`,
  ].join('\n');
}

export function buildSongwritingPrompt(input: SongInput): string {
  const rec = recommendSunoControls(input);
  const moodString = input.moods.join(', ') || 'not specified';
  const vocalGender = input.sunoSettings?.vocalGender || input.vocalGender || 'Not specified';
  const targetWeirdness = input.sunoSettings?.weirdness ?? input.weirdness ?? rec.weirdness;
  const targetStyleInfluence = input.sunoSettings?.styleInfluence ?? input.styleInfluence ?? rec.styleInfluence;
  const targetModel = input.sunoSettings?.model || rec.model;

  const fusionBlock = rec.isFusion
    ? [
      'Fusion 4-Layer Role Assignment (MANDATORY for multi-genre/fusion — prevent Tag Soup & Pop Gravity Well):',
      '- Layer 1 Rhythm Anchor: assign ONE primary genre to govern drums, bass, and BPM.',
      '- Layer 2 Lead Timbre: assign the secondary genre/instrument explicitly to lead riffs/melody.',
      '- Layer 3 Harmony & Texture: keep chord pads/atmosphere spacious so layers never collide.',
      '- Layer 4 Vocal & Mix Glue: unify all instruments in one coherent acoustic room.',
    ].join('\n')
    : '';

  const duetBlock = rec.isDuet
    ? [
      'Suno v6.1 Duet Protocol (MANDATORY because Duet vocal is selected):',
      '- Style Prompt MUST declare "Male and Female Duet, alternating vocal leads" and describe each singer\'s contrasting vocal persona.',
      '- Use Model v6.1, Variety = Off (0%), Style Influence = 80-90%.',
      '- Lyrics MUST explicitly label speakers: [Verse 1: Male Lead], [Verse 2: Female Lead], [Pre-Chorus: Alternating Male & Female], [Chorus: Duet Harmony, Layered Male & Female]. NEVER overlap long verses before the Chorus. v6.1 hands the two voices off more accurately when each turn is labeled.',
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
    '  "recommendedModel": "v6.1" | "v6.1-wild" | "v6-mini",',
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
    '  "energyPlan": [',
    '    { "section": string, "level": number, "instruments": string, "vocal": string }',
    '  ],',
    '  "identityAnchorSuggestion": string,',
    '  "iterationTip": string,',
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
    `- Vocal Character / Texture: ${input.artist}`,
    `- Target Length: ${input.length}`,
    `- Calibrated Suno v6.1 Baseline: BPM ${rec.bpmRange[0]}-${rec.bpmRange[1]} (default ~${rec.defaultBpm} BPM), Model ${targetModel}, Weirdness ${targetWeirdness}%, Style Influence ${targetStyleInfluence}%, Variety 0% (Off), Max Mode ${rec.maxMode ? 'ON' : 'OFF'}, Duration Hint: ${rec.durationAdvice}`,
    `- User Exclude Styles: ${input.excludeStyles?.trim() || `Auto (suggested: ${rec.suggestedExcludes.join(', ')})`}`,
    thaiInstrumentBlock,
    fusionBlock,
    duetBlock,
    '',
    buildIntentCardSection(input),
    '',
    buildModeSection(input),
    '',
    '=== RULE SET A: SOUL, STORY & ENERGY ARC (R-01, R-03, R-07, R-14) ===',
    '- Subtract before adding (ลบก่อนเพิ่ม): build a real section Energy Plan (1-5) where [Verse 1] holds back (Level 1-2) -> [Pre-Chorus] builds tension/question (Level 3) -> [Chorus] opens wide emotional truth (Level 4) -> [Verse 2] deepens the world (Level 2-3) -> [Bridge] shifts perspective genuinely (not just chords) -> [Final Chorus] earns peak climax (Level 5) -> deliberate [Outro] (Level 1-2).',
    '- Section Length & Structure: Verse = 4-6 lines (max 8); Chorus = 2-4 lines. Put the single most memorable hook on LINE 1 of [Chorus] (Melodic Weight Rule).',
    '- No Verse-Chorus Echo Rule: NEVER spoil or echo the Chorus hook words/imagery in the last 2 lines of Verse or Pre-Chorus.',
    '- R-07 Dynamic Contrast: NEVER repeat [Chorus] with the exact same static tag/intensity — escalate tags from [Chorus] to [Final Chorus] (e.g., wider harmony, octave doubles, crescendo finale).',
    `- Anti-Cliché Rule (R-03): NEVER use banned AI clichés (${BANNED_ENGLISH_CLICHES.join(', ')}) or empty abstract Thai filler ("หัวใจ/ความฝัน/แสงดาว") without concrete sensory objects or actions.`,
    '',
    '=== RULE SET B: THAI PROSODY & R-06 APPROVED SINGLE-SCRIPT SPELLING (R-04, R-05, R-06) ===',
    '- Syllable Math (R-04): Slow/Ballad (65-80 BPM) = 5-7 syllables/line; Mid/Fast (85-128 BPM) = 6-8 syllables/line (ceiling 9; split >9 into 2 lines); Rap = 8-12 with internal rhymes. Keep paired lines rhythmically symmetrical — NEVER jump from 6 to 12 syllables.',
    `- 10 Thai Tonal & Pronunciation Risks to prevent by WORD CHOICE (R-05): ${THAI_TONAL_RISK_RULES.join(' | ')}.`,
    '- Put open long vowels (อา, ออ, โอ, แอ, เออ) on sustained high notes in the Chorus.',
    '- R-06 APPROVED SPELLING (STRICT): Both publishContent and systemContent MUST use the EXACT SAME approved Thai spelling and dialect. NEVER auto-rewrite words into karaoke/phonetic spelling (NO "ตะ-หลอด-กาน", NO "ราด-ชะ-กาน", NO hyphenating normal Thai words!).',
    '- publishContent: Clean approved Thai lyrics with simple section headings ([Verse 1], [Chorus], etc.) for reading/subtitles.',
    '- systemContent (Suno v6.1 Performance Script): EXACT SAME approved words & dialect, enriched ONLY with:',
    '  1) Tag Stacking & [Square Brackets] on dedicated lines (max 2-3 concise cues per section: e.g., [Verse 1: Male Lead] [Whispered, Dry Vocal], [Pre-Chorus] [Emotional Build, Ascending Melody], [Chorus] [Belted, Full Energy], [Bridge] [Rubato Timing], [Final Chorus] [Full Belt, Crescendo Finale]).',
    '  2) Natural breathing punctuation: comma (,) for gentle breath pause (especially 1 mid-line comma for slow songs <=80 BPM), semicolon (;) for brief inhale, ellipsis (...) for sustained tail/melisma, and line breaks for 1 phrase = 1 line.',
    '  3) (Parentheses) STRICTLY for short sung backing vocals/ad-libs like (ตลอดไป) or (ฮืม...). NEVER put instrument or FX cues inside parentheses.',
    '  4) Write out EVERY [Chorus] in full (never "[Repeat Chorus]" or "(ซ้ำ)").',
    '  5) ZERO timestamps (0:00) and ZERO guitar chord symbols (Am, G, Cmaj7) in lyrics (R-08).',
    '  6) Definitive closing sequence: [Outro: Gradual Decrescendo, ...] -> [Fade Out] or [Fermata: Sustained final chord] -> [Final Chord] -> [End].',
    '',
    '=== RULE SET C: SUNO v6.1 8-SLOT / 7-LAYER ENGLISH STYLE PROMPT (R-02, R-08, R-18) ===',
    '- Length: strictly 180-580 characters (hard max 1,000), structured into 7-14 crisp descriptor blocks. Front-load Primary Genre + Vocal Persona in the FIRST 60 characters.',
    '- Specify instrument BEHAVIORS and physical textures (e.g., Fender Rhodes, Wurlitzer 200A, warm tape saturation, room-mic\'d drums, close-miked and dry, vocals forward and dry, bass sits below kick) instead of vague adjectives ("professional", "amazing", "clean studio").',
    '- Collapse redundant synonyms: NEVER stack multiple synonyms for the same mood (e.g., never "sad, melancholic, heartbreaking"). Pick ONE sharpest word.',
    `- Include 3-Layer Vocal Persona (Texture + Delivery + FX/Space, e.g. ${rec.vocalHint}) + clear Energy Arc ("active verses, wide chorus lift") + Atmosphere/Scene.`,
    '- Harmony Rule (R-08): at most ONE harmony character cue in stylePrompt (e.g., "descending bass line" or "minor 4 lift").',
    '- STRICT NEGATIVE ISOLATION: NEVER write "no", "without", "avoid", or "not" inside stylePrompt! Put unwanted items as 2-4 bare noun phrases in "excludeStyles" only.',
    '- NEVER mention real artist/producer names (R-18) and NEVER use the word "capo" (use "high-voiced acoustic chords" if needed).',
    '',
    '=== RULE SET D: STRUCTURED ANALYSIS, IDENTITY ANCHOR & SOUL GATE (THAI · R-09, R-12, R-19, R-22) ===',
    '- Fill "energyPlan" with 5-8 section entries showing section name, level (1-5), active instruments, and vocal delivery/distance.',
    '- Fill "identityAnchorSuggestion" (R-12) with 1 concrete human touch the creator can record/add (e.g., humming a 4-bar hook motif, recording live acoustic/khaen fill, or spoken intro) + reminder to keep rights/consent & disclose AI role honestly (R-19/R-20).',
    '- Fill "iterationTip" (R-09) with a 1-variable-at-a-time Suno v6.1 test tip (listen to both takes first; if only a few words need changing, use Suno Edit Lyrics so the melody and arrangement stay; if 1-2 Thai words mispronounce, replace those words with the same syllable count instead of regenerating the whole song; Prompt vs Slider diagnosis).',
    '- Fill "soulGate" (A-F) starting EACH field with an explicit status prefix: "ผ่าน — ...", "ต้องแก้ — ...", or "ไม่เกี่ยวข้อง — ..." per R-22.',
    '- Write "songAnalysis" in natural Thai explaining Intent Card assumptions ("สมมติ"), Energy Arc 1-5, Thai prosody/tone-risk choices (R-04/R-05/R-06), and Suno v6.1 parameters (Model, BPM, Weirdness, Style Influence, Variety=Off, Max Mode, Duration).',
  ].filter(Boolean).join('\n');
}
