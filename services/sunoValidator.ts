import type { SongInput, SunoModel, ValidationIssue, ValidationReport } from '../types';
import { normalizeSunoLyrics } from './sunoFormatting';
import { BANNED_ENGLISH_CLICHES, recommendSunoControls } from './sunoV6Knowledge';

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

function extractBpmFromStyle(stylePrompt: string): number | undefined {
  const match = stylePrompt.match(/\b(\d{2,3})\s*bpm\b/i);
  if (!match) return undefined;
  const bpm = Number(match[1]);
  return Number.isFinite(bpm) && bpm >= 40 && bpm <= 220 ? bpm : undefined;
}

/**
 * Runs the 6 Suno v6 Pre-Generation Validation Gates and applies safe auto-fixes.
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
      message: 'Gate 2 (Filter Guard): ลบวลีอ้างอิงชื่อศิลปินออกจาก Style Prompt เพื่อป้องกัน Suno บล็อก',
    });
  }

  if (/\bcapo\b/i.test(stylePrompt)) {
    stylePrompt = stylePrompt.replace(/\bcapo(?:\s+\d+)?\b/gi, 'bright open acoustic guitar voicing');
    issues.push({
      gate: 2,
      severity: 'fixed',
      message: 'Gate 2 (Safety Guard): แทนคำว่า "capo" ด้วยคำอธิบายโทนเสียงกีตาร์เพื่อกันระบบกรองผิดพลาด',
    });
  }

  const foundCliches = BANNED_ENGLISH_CLICHES.filter((word) => {
    const pattern = new RegExp(`\\b${word.replace(/\s+/g, '\\s+')}\\b`, 'i');
    return pattern.test(stylePrompt) || pattern.test(payload.publishContent) || pattern.test(payload.systemContent);
  });
  if (foundCliches.length > 0) {
    issues.push({
      gate: 2,
      severity: 'warning',
      message: `Gate 2 (Anti-Cliché): พบคำซ้ำซากสไตล์ AI (${foundCliches.join(', ')}) — พิจารณาปรับจูนเป็นภาพจำเฉพาะตัว`,
    });
  }

  // --- GATE 1: Length & Front-Load Linter ---
  const styleTokens = dedupeTerms(splitCommaTerms(stylePrompt));
  stylePrompt = styleTokens.join(', ');

  if (stylePrompt.length > 1000) {
    stylePrompt = stylePrompt.slice(0, 995).replace(/,\s*[^,]*$/, '').trim();
    issues.push({
      gate: 1,
      severity: 'fixed',
      message: 'Gate 1 (Length Linter): ตัด Style Prompt ให้ไม่เกินเพดาน 1,000 ตัวอักษรของ Suno v6',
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

  // --- GATE 4: Lyric Bleed & Thai Prosody Gate ---
  let systemContent = normalizeSunoLyrics(payload.systemContent || payload.publishContent || '');
  let publishContent = (payload.publishContent || payload.systemContent || '').trim();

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
      message: 'Gate 4 (Ending Lock): เพิ่มแท็กปิดท้าย [End] ในเนื้อเพลงสำหรับ Suno v6 เพื่อกันเพลงลากยาวไม่จบ',
    });
  }

  // Check for [Repeat Chorus] placeholder
  if (/\[(?:repeat|ซ้ำ)\s*chorus\]|\(ซ้ำ\)/i.test(systemContent)) {
    issues.push({
      gate: 4,
      severity: 'warning',
      message: 'Gate 4 (Lyric Completeness): พบการย่อท่อนซ้ำ ([Repeat Chorus]/(ซ้ำ)) — Suno v6 ต้องเขียนเนื้อท่อนฮุกเต็มทุกครั้ง',
    });
  }

  // Check overly long Thai lines that may crowd phrasing
  const lyricLines = systemContent
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !/^\[.*\]$/.test(line) && !/^\(.*\)$/.test(line));

  const longThaiLines = lyricLines.filter((line) => {
    const thaiChars = (line.match(/[\u0E00-\u0E7F]/g) || []).length;
    const hasPause = /[,—…\-]|\.\.\./.test(line);
    return thaiChars > 46 && !hasPause;
  });
  if (longThaiLines.length > 0) {
    issues.push({
      gate: 4,
      severity: 'warning',
      message: `Gate 4 (Thai Prosody): พบ ${longThaiLines.length} บรรทัดภาษาไทยที่ยาวเกินเกณฑ์และไม่มีจุดหายใจ — ควรใส่เครื่องหมายจุลภาค (,) หรือตัดวรรค`,
    });
  }

  // --- GATE 5: Fusion & Exclude Conflict Gate ---
  const lowerStyle = stylePrompt.toLowerCase();
  const conflictingExcludes: string[] = [];
  const cleanedExcludes = excludeTerms.filter((term) => {
    const coreWords = term.toLowerCase().split(/\s+/).filter((w) => w.length >= 4);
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

  // --- GATE 6: Control Gate (Variety=0, Max Mode, Slow BPM Duration, Model) ---
  const userVariety = input.sunoSettings?.variety ?? 0;
  if (userVariety > 0) {
    issues.push({
      gate: 6,
      severity: 'warning',
      message: `Gate 6 (Variety Rule): ฟอร์มตั้ง Variety ไว้ ${userVariety}% — กฎเหล็ก Suno v6 แนะนำ Variety = 0% (Off) เมื่อใช้ Style Prompt ละเอียด เพื่อไม่ให้ Suno เขียนทับ Prompt`,
    });
  }

  if (parsedBpm <= 80) {
    const hasCommas = lyricLines.some((line) => /[,—]|\.\.\./.test(line));
    if (!hasCommas) {
      issues.push({
        gate: 6,
        severity: 'warning',
        message: 'Gate 6 (Slow-Tempo Rushing Guard): เพลงช้า ≤80 BPM ควรเพิ่มจุดหายใจ (,) ในเนื้อร้องและตั้ง Duration = Custom 5:00 ใน Suno v6',
      });
    } else {
      issues.push({
        gate: 6,
        severity: 'info',
        message: `Gate 6 (Slow-Tempo Tip): เพลงจังหวะช้า (${parsedBpm} BPM) แนะนำตั้ง Duration: Custom 5:00 ใน Suno v6 เพื่อกันอาการเร่งคำร้อง`,
      });
    }
  }

  const recommendedModel = payload.recommendedModel || rec.model;
  const recommendedMaxMode = typeof payload.recommendedMaxMode === 'boolean' ? payload.recommendedMaxMode : rec.maxMode;
  const recommendedDuration = payload.recommendedDuration || (parsedBpm <= 80 ? 'Custom 5:00' : rec.durationAdvice);

  if (recommendedModel === 'v6-wild' && input.sunoSettings?.model && input.sunoSettings.model !== 'v6-wild') {
    issues.push({
      gate: 6,
      severity: 'info',
      message: `Gate 6 (Model Tip): แนวเพลง ${rec.category} แนะนำลองรันบนโมเดล Suno v6-wild เพื่อให้ได้ความดิบและไดนามิกที่สมจริงยิ่งขึ้น`,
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
