import type { SongInput, SunoModel, ValidationIssue, ValidationReport } from '../types';
import { normalizeSunoLyrics } from './sunoFormatting';
import {
  BANNED_ENGLISH_CLICHES,
  recommendSunoControls,
  REDUNDANT_SYNONYM_GROUPS,
} from './sunoV6Knowledge';

export interface ValidatableSongPayload {
  title: string;
  stylePrompt: string;
  excludeStyles: string;
  vocalGender: string;
  weirdness: number;
  styleInfluence: number;
  publishContent: string;
  systemContent: string;
  recommendedBpm?: number;
  recommendedModel?: SunoModel;
  recommendedMaxMode?: boolean;
  recommendedVariety?: number;
  recommendedDuration?: string;
}

export interface ValidationResult {
  song: ValidatableSongPayload;
  report: ValidationReport;
}

const NEGATIVE_PHRASE_REGEX = /\b(?:no|without|avoid|not|zero)\s+([^,;.\n]+)(?:[,;.]|$)/gi;
const ARTIST_STYLE_REGEX = /\b(?:in the style of|sounds? like|inspired by|like)\s+[A-Z][A-Za-z0-9&'. -]{1,35}(?=[,;.]|$)/g;
const CHORD_LINE_REGEX = /^\s*(?:[A-G](?:#|b)?(?:m|maj|min|dim|aug|sus)?\d*(?:\/[A-G](?:#|b)?)?(?:\s*[-|–]\s*|\s+)){2,}[A-G](?:#|b)?(?:m|maj|min|dim|aug|sus)?\d*\s*$/;
// Detects automatic karaoke syllable splitting like "ตะ-หลอด-กาน" or "ราด-ชะ-กาน" (violating revised R-06)
const THAI_KARAOKE_HYPHEN_REGEX = /[\u0E00-\u0E7F]{1,5}-[\u0E00-\u0E7F]{1,5}(?:-[\u0E00-\u0E7F]{1,5})*/g;

function splitCommaTerms(text: string): string[] {
  return text
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function dedupeTerms(terms: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const term of terms) {
    const key = term.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(term);
    }
  }
  return out;
}

function collapseRedundantSynonyms(tokens: string[]): { tokens: string[]; removed: string[] } {
  const removed: string[] = [];
  const usedGroups = new Set<number>();
  const kept: string[] = [];

  for (const token of tokens) {
    const lower = token.toLowerCase().trim();
    const groupIdx = REDUNDANT_SYNONYM_GROUPS.findIndex((group) => group.includes(lower));
    if (groupIdx >= 0) {
      if (usedGroups.has(groupIdx)) {
        removed.push(token);
        continue;
      }
      usedGroups.add(groupIdx);
    }
    kept.push(token);
  }
  return { tokens: kept, removed };
}

function extractBpmFromStyle(stylePrompt: string): number | undefined {
  const match = stylePrompt.match(/\b(\d{2,3})\s*bpm\b/i);
  if (!match) return undefined;
  const bpm = Number(match[1]);
  return Number.isFinite(bpm) && bpm >= 40 && bpm <= 220 ? bpm : undefined;
}

/**
 * Runs the 6 Suno v6.1 Pre-Generation Validation Gates (per 1.md p. 136 + AI Song Soul R-06/R-07)
 * and applies safe deterministic auto-fixes.
 */
export function validateAndSanitizeSong(
  payload: ValidatableSongPayload,
  input: SongInput
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const rec = recommendSunoControls(input);

  let stylePrompt = (payload.stylePrompt || '').replace(/\s+/g, ' ').trim();
  let excludeTerms = splitCommaTerms(payload.excludeStyles || '');

  // --- GATE 3 FIRST (Negative Isolation) so length check sees cleaned stylePrompt ---
  const extractedNegatives: string[] = [];
  const styleAfterNegatives = stylePrompt.replace(NEGATIVE_PHRASE_REGEX, (_match, rawItem: string) => {
    const cleaned = rawItem
      .replace(/\b(?:at all|please|whatsoever|elements?|style|styles)\b/gi, '')
      .trim();
    if (cleaned.length >= 2) {
      for (const part of cleaned.split(/\s+(?:or|and)\s+/i)) {
        const trimmed = part.trim();
        if (trimmed.length >= 2) extractedNegatives.push(trimmed);
      }
    }
    return '';
  });

  if (extractedNegatives.length > 0) {
    stylePrompt = styleAfterNegatives
      .replace(/,\s*,+/g, ', ')
      .replace(/^\s*,\s*|\s*,\s*$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
    excludeTerms = [...excludeTerms, ...extractedNegatives];
    issues.push({
      gate: 3,
      severity: 'fixed',
      message: `Gate 3 (Negative Isolation): ย้ายคำปฏิเสธออกจาก Style Prompt ไปยัง Exclude Styles อัตโนมัติ (${extractedNegatives.join(', ')})`,
    });
  }

  // Clean and cap Exclude Styles (2-4 bare nouns)
  excludeTerms = dedupeTerms(
    excludeTerms
      .map((term) => term.replace(/^(?:no|without|avoid|not)\s+/i, '').trim())
      .filter((term) => term.length >= 2)
  );
  if (excludeTerms.length === 0) {
    excludeTerms = [...rec.suggestedExcludes];
    issues.push({
      gate: 3,
      severity: 'fixed',
      message: `Gate 3: เติม Exclude Styles พื้นฐานตามแนวเพลง (${excludeTerms.join(', ')})`,
    });
  } else if (excludeTerms.length > 4) {
    const trimmedCount = excludeTerms.length - 4;
    excludeTerms = excludeTerms.slice(0, 4);
    issues.push({
      gate: 3,
      severity: 'fixed',
      message: `Gate 3: จำกัด Exclude Styles เหลือ 4 รายการหลัก (ตัดออก ${trimmedCount} รายการเกินเกณฑ์)`,
    });
  }

  // --- GATE 2: Filter, Safety & Anti-Cliché Sanitizer ---
  if (ARTIST_STYLE_REGEX.test(stylePrompt)) {
    stylePrompt = stylePrompt
      .replace(ARTIST_STYLE_REGEX, '')
      .replace(/,\s*,+/g, ', ')
      .replace(/^\s*,\s*|\s*,\s*$/g, '')
      .trim();
    issues.push({
      gate: 2,
      severity: 'fixed',
      message: 'Gate 2 (Filter Guard): ลบวลีอ้างอิงชื่อศิลปินออกจาก Style Prompt เพื่อป้องกัน Suno บล็อก (R-18)',
    });
  }

  if (/\bcapo\b/i.test(stylePrompt)) {
    stylePrompt = stylePrompt.replace(/\bcapo(?:\s+\d+)?\b/gi, 'high-voiced acoustic chords');
    issues.push({
      gate: 2,
      severity: 'fixed',
      message: 'Gate 2 (Safety Guard): แทนคำว่า "capo" ด้วย "high-voiced acoustic chords" เพื่อกันระบบกรองผิดพลาด',
    });
  }

  const foundCliches = BANNED_ENGLISH_CLICHES.filter((word) => {
    const pattern = new RegExp(`\\b${word.replace(/\s+/g, '\\s+')}\\b`, 'i');
    // Check lyrics for English clichés (exclude technical audio terms like "whispered" in brackets)
    const cleanPublish = (payload.publishContent || '').replace(/\[[^\]]*\]/g, '');
    const cleanSystem = (payload.systemContent || '').replace(/\[[^\]]*\]/g, '');
    return pattern.test(cleanPublish) || pattern.test(cleanSystem);
  });
  if (foundCliches.length > 0) {
    issues.push({
      gate: 2,
      severity: 'warning',
      message: `Gate 2 (Anti-Cliché · R-03): พบคำซ้ำซากสไตล์ AI ในเนื้อร้อง (${foundCliches.join(', ')}) — พิจารณาปรับเป็นภาพจำเฉพาะตัว`,
    });
  }

  // --- GATE 1: Length, Block Count & Synonym Compression Linter ---
  const dedupedTokens = dedupeTerms(splitCommaTerms(stylePrompt));
  const { tokens: collapsedTokens, removed: removedSynonyms } = collapseRedundantSynonyms(dedupedTokens);
  stylePrompt = collapsedTokens.join(', ');

  if (removedSynonyms.length > 0) {
    issues.push({
      gate: 1,
      severity: 'fixed',
      message: `Gate 1 (Synonym Compression): ยุบคำพ้องความหมายซ้ำซ้อนออกจาก Style Prompt (${removedSynonyms.join(', ')})`,
    });
  }

  if (stylePrompt.length > 1000) {
    stylePrompt = stylePrompt.slice(0, 995).replace(/,\s*[^,]*$/, '').trim();
    issues.push({
      gate: 1,
      severity: 'fixed',
      message: 'Gate 1 (Length Linter): ตัด Style Prompt ให้ไม่เกินเพดาน 1,000 ตัวอักษรของ Suno v6.1',
    });
  } else if (stylePrompt.length > 600) {
    issues.push({
      gate: 1,
      severity: 'warning',
      message: `Gate 1 (Length Linter): Style Prompt ยาว ${stylePrompt.length} ตัวอักษร (ช่วงแม่นยำที่สุดคือ 150-600 ตัวอักษร)`,
    });
  } else if (stylePrompt.length < 150) {
    issues.push({
      gate: 1,
      severity: 'warning',
      message: `Gate 1 (Length Linter): Style Prompt สั้นไป (${stylePrompt.length} ตัวอักษร) ควรมีรายละเอียดครบ 7 ชั้น (150-600 ตัวอักษร)`,
    });
  }

  if (collapsedTokens.length > 16) {
    issues.push({
      gate: 1,
      severity: 'info',
      message: `Gate 1 (Block Count): มีชุดคำสั่ง ${collapsedTokens.length} บล็อก (เกณฑ์แนะนำ 7-14 บล็อกเพื่อไม่ให้โมเดลสับสน)`,
    });
  }

  // --- GATE 4: Lyric Bleed, R-06 Approved Spelling, R-07 Dynamics & Thai Prosody ---
  let systemContent = normalizeSunoLyrics(payload.systemContent || payload.publishContent || '');
  const publishContent = (payload.publishContent || payload.systemContent || '').trim();

  // Remove standalone chord progression lines if leaked into lyrics (Harmony Rule R-08)
  const systemLinesBefore = systemContent.split('\n');
  const systemLinesFiltered = systemLinesBefore.filter((line) => !CHORD_LINE_REGEX.test(line));
  if (systemLinesFiltered.length !== systemLinesBefore.length) {
    systemContent = systemLinesFiltered.join('\n');
    issues.push({
      gate: 4,
      severity: 'fixed',
      message: 'Gate 4 (Harmony Rule R-08): ลบบรรทัดสัญลักษณ์คอร์ดที่หลุดเข้ามาในเนื้อเพลง Suno ออกแล้ว',
    });
  }

  // Enforce definitive [End] tag at the bottom of systemContent
  if (systemContent.trim().length > 0 && !/\[end\]\s*$/i.test(systemContent.trim())) {
    systemContent = `${systemContent.trim()}\n[End]`;
    issues.push({
      gate: 4,
      severity: 'fixed',
      message: 'Gate 4 (Ending Lock): เพิ่มแท็กปิดท้าย [End] ในเนื้อเพลงสำหรับ Suno v6.1 เพื่อกันเพลงลากยาวไม่จบ',
    });
  }

  // Check for [Repeat Chorus] placeholder
  if (/\[(?:repeat|ซ้ำ)\s*chorus\]|\(ซ้ำ\)/i.test(systemContent)) {
    issues.push({
      gate: 4,
      severity: 'warning',
      message: 'Gate 4 (Lyric Completeness): พบการย่อท่อนซ้ำ ([Repeat Chorus]/(ซ้ำ)) — Suno v6.1 ต้องเขียนเนื้อท่อนฮุกเต็มทุกครั้ง',
    });
  }

  // Check R-06: Warn if automatic Thai karaoke-hyphenation appeared in systemContent (when not in publishContent)
  const systemWithoutBrackets = systemContent.replace(/\[[^\]]*\]/g, '');
  const karaokeMatches = systemWithoutBrackets.match(THAI_KARAOKE_HYPHEN_REGEX) || [];
  const unexpectedKaraoke = karaokeMatches.filter((token) => !publishContent.includes(token));
  if (unexpectedKaraoke.length >= 2) {
    issues.push({
      gate: 4,
      severity: 'warning',
      message: `Gate 4 (R-06 Approved Spelling): พบการแทรกขีดแบ่งพยางค์คาราโอเกะ (${unexpectedKaraoke.slice(0, 3).join(', ')}) — กฎ R-06 ฉบับแก้ไขแนะนำให้คงคำสะกดฉบับอนุมัติเดิมแล้วฟังตรวจจากเทคจริง`,
    });
  }

  // Check R-07: Repeated [Chorus] sections should vary dynamic cues
  const chorusHeaders = systemContent.match(/^\[(?:Final\s+)?Chorus[^\]]*\]/gim) || [];
  if (chorusHeaders.length >= 2) {
    const uniqueChorusHeaders = new Set(chorusHeaders.map((h) => h.trim().toLowerCase()));
    if (uniqueChorusHeaders.size === 1) {
      issues.push({
        gate: 4,
        severity: 'info',
        message: 'Gate 4 (R-07 Dynamic Arc): พบแท็ก [Chorus] ซ้ำแบบเดียวกันทุกท่อน — แนะนำเพิ่มระดับไดนามิกใน [Final Chorus] ให้พลังงานไต่ระดับชัดเจน',
      });
    }
  }

  // Check accidental CJK characters or broken Latin+Thai combining-mark typos in lyrics
  if (/[\u4E00-\u9FFF]/.test(systemContent) || /[A-Za-z][\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(systemContent)) {
    issues.push({
      gate: 4,
      severity: 'warning',
      message: 'Gate 4 (Script Purity): พบตัวอักษรปนข้ามภาษา/พิมพ์ตกในเนื้อร้อง (เช่น ตัวอักษรจีนหรือละตินผสมสระไทย) — ควรตรวจแก้ก่อนส่งเข้า Suno',
    });
  }

  // Check overly long Thai lines that may crowd phrasing (>9 syllables ~ >42 Thai chars without pause)
  const lyricLines = systemContent
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !/^\[.*\]$/.test(line) && !/^\(.*\)$/.test(line));

  const longThaiLines = lyricLines.filter((line) => {
    const thaiChars = (line.match(/[\u0E00-\u0E7F]/g) || []).length;
    const hasPause = /[,;—…]|\.\.\./.test(line);
    return thaiChars > 44 && !hasPause;
  });
  if (longThaiLines.length > 0) {
    issues.push({
      gate: 4,
      severity: 'warning',
      message: `Gate 4 (Thai Prosody · R-04): พบ ${longThaiLines.length} บรรทัดภาษาไทยที่ยาวเกินเกณฑ์และไม่มีจุดหายใจ — ควรใส่จุลภาค (,) หรือตัดวรรค`,
    });
  }

  // --- GATE 5: Fusion & Exclude Conflict Gate ---
  const lowerStyle = stylePrompt.toLowerCase();
  const conflictingExcludes: string[] = [];
  const cleanedExcludes = excludeTerms.filter((term) => {
    const coreWords = term.toLowerCase().split(/\s+/).filter((w) => w.length >= 3);
    const hasDirectExact = lowerStyle.includes(term.toLowerCase());
    if (hasDirectExact && coreWords.length > 0) {
      conflictingExcludes.push(term);
      return false;
    }
    return true;
  });

  if (conflictingExcludes.length > 0) {
    excludeTerms = cleanedExcludes;
    issues.push({
      gate: 5,
      severity: 'fixed',
      message: `Gate 5 (Conflict Guard): พบคำขัดแย้งระหว่าง Style Prompt กับ Exclude Styles จึงนำ "${conflictingExcludes.join(', ')}" ออกจาก Exclude`,
    });
  }

  const parsedBpm = payload.recommendedBpm ?? extractBpmFromStyle(stylePrompt) ?? rec.defaultBpm;
  if (/ballad|บัลลาด|ช้า/i.test(input.genre) && parsedBpm > 105) {
    issues.push({
      gate: 5,
      severity: 'warning',
      message: `Gate 5 (Tempo Check): แนวเพลงช้า/บัลลาดแต่ BPM อยู่ที่ ${parsedBpm} — แนะนำช่วง 66-80 BPM`,
    });
  }
  if (/lo-?fi/i.test(input.genre) && parsedBpm > 115) {
    issues.push({
      gate: 5,
      severity: 'warning',
      message: `Gate 5 (Tempo Check): แนว Lo-Fi แต่ BPM สูงถึง ${parsedBpm} — แนะนำช่วง 70-90 BPM`,
    });
  }
  if (/trap/i.test(lowerStyle) && excludeTerms.some((t) => /\b808\b/i.test(t))) {
    excludeTerms = excludeTerms.filter((t) => !/\b808\b/i.test(t));
    issues.push({
      gate: 5,
      severity: 'fixed',
      message: 'Gate 5 (Fusion Conflict): นำ "808" ออกจาก Exclude Styles เพราะขัดแย้งกับแกน Trap ใน Style Prompt',
    });
  }

  // --- GATE 6: Control Gate (Variety=0, Max Mode, Slow BPM Duration, Duet, Model) ---
  const userVariety = input.sunoSettings?.variety ?? 0;
  if (userVariety > 0) {
    issues.push({
      gate: 6,
      severity: 'warning',
      message: `Gate 6 (Variety Rule): ฟอร์มตั้ง Variety ไว้ ${userVariety}% — กฎเหล็ก Suno v6.1 บังคับ Variety = 0% (Off) เมื่อใช้ Style Prompt ละเอียด เพื่อไม่ให้ Suno เขียนทับ Prompt`,
    });
  }

  if (parsedBpm <= 80) {
    const hasCommas = lyricLines.some((line) => /[,;—]|\.\.\./.test(line));
    if (!hasCommas) {
      issues.push({
        gate: 6,
        severity: 'warning',
        message: 'Gate 6 (Slow-Tempo Rushing Guard): เพลงช้า ≤80 BPM ควรเพิ่มจุดหายใจ (,) กลางบรรทัดและตั้ง Duration = Custom 5:00 ใน Suno v6.1',
      });
    } else {
      issues.push({
        gate: 6,
        severity: 'info',
        message: `Gate 6 (Slow-Tempo Tip): เพลงจังหวะช้า (${parsedBpm} BPM) แนะนำตั้ง Duration: Custom 5:00 ใน Suno v6.1 เพื่อกันอาการเร่งคำร้อง`,
      });
    }
  }

  if (rec.isDuet && payload.styleInfluence < 80) {
    issues.push({
      gate: 6,
      severity: 'info',
      message: `Gate 6 (Duet Control): เพลงร้องคู่ (Duet) แนะนำดัน Style Influence เป็น 80-90% บนโมเดล v6.1 และปิด Variety = Off`,
    });
  }

  const recommendedModel = payload.recommendedModel || rec.model;
  const recommendedMaxMode = typeof payload.recommendedMaxMode === 'boolean' ? payload.recommendedMaxMode : rec.maxMode;
  const recommendedDuration = payload.recommendedDuration || (parsedBpm <= 80 ? 'Custom 5:00' : rec.durationAdvice);

  if (recommendedModel === 'v6.1-wild' && input.sunoSettings?.model && input.sunoSettings.model !== 'v6.1-wild') {
    issues.push({
      gate: 6,
      severity: 'info',
      message: `Gate 6 (Model Tip): แนวเพลง ${rec.category} แนะนำลองรันบนโมเดล Suno v6.1-wild เพื่อให้ได้ความดิบและไดนามิกที่สมจริงยิ่งขึ้น`,
    });
  }

  const autoFixedCount = issues.filter((item) => item.severity === 'fixed').length;
  const warningCount = issues.filter((item) => item.severity === 'warning').length;

  return {
    song: {
      ...payload,
      stylePrompt,
      excludeStyles: excludeTerms.join(', '),
      publishContent,
      systemContent,
      recommendedBpm: parsedBpm,
      recommendedModel,
      recommendedMaxMode,
      recommendedVariety: 0,
      recommendedDuration,
    },
    report: {
      passed: warningCount === 0,
      autoFixedCount,
      warningCount,
      styleLength: stylePrompt.length,
      issues,
    },
  };
}
