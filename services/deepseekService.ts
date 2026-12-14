import type {
  EnergyPlanStep,
  SongInput,
  SongIntentCard,
  SoulGateScore,
  SunoModel,
  ValidationReport,
} from '../types';
import { buildSongwritingPrompt, SONGWRITING_SYSTEM_PROMPT } from './songwritingEngine';
import { recommendSunoControls } from './sunoV6Knowledge';
import { validateAndSanitizeSong } from './sunoValidator';

export interface GeneratedSong {
  title: string;
  stylePrompt: string;
  excludeStyles: string;
  vocalGender: string;
  weirdness: number;
  styleInfluence: number;
  content: string;
  publishContent: string;
  systemContent: string;
  songAnalysis?: string;
  intentCard?: SongIntentCard;
  energyPlan?: EnergyPlanStep[];
  identityAnchorSuggestion?: string;
  iterationTip?: string;
  soulGate?: SoulGateScore;
  validationReport: ValidationReport;
  recommendedBpm?: number;
  recommendedModel?: SunoModel;
  recommendedMaxMode?: boolean;
  recommendedVariety?: number;
  recommendedDuration?: string;
  modelUsed: string;
}

export const DEEPSEEK_MODELS = [
  {
    id: 'deepseek-chat',
    label: 'DeepSeek Chat (V3 · แนะนำ / เร็ว)',
    note: 'ตอบไว ประหยัด โครงสร้าง JSON แม่นยำ เหมาะกับการแต่งและปรับจูนเพลงทั่วไป',
  },
  {
    id: 'deepseek-reasoner',
    label: 'DeepSeek Reasoner (โหมดคิดลึก · Craft)',
    note: 'วิเคราะห์ Intent Card วรรณยุกต์ไทย และ Energy Arc แบบเป็นขั้นตอนก่อนแต่ง (ใช้เวลานานกว่าเล็กน้อย)',
  },
] as const;

export type DeepSeekModelId = typeof DEEPSEEK_MODELS[number]['id'];

const API_KEY_STORAGE_KEY = 'miximage_deepseek_api_key_v1';
const MODEL_STORAGE_KEY = 'miximage_deepseek_model_v1';
const DEFAULT_MODEL: DeepSeekModelId = 'deepseek-chat';
export const DEEPSEEK_ENDPOINT = 'https://api.deepseek.com/chat/completions';

function browserSessionStorage(): Storage | null {
  return typeof window === 'undefined' ? null : window.sessionStorage;
}

export function getSavedDeepSeekApiKey(): string {
  try {
    return browserSessionStorage()?.getItem(API_KEY_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveDeepSeekApiKey(apiKey: string): void {
  const storage = browserSessionStorage();
  if (!storage) throw new Error('บันทึกคีย์ได้เฉพาะในเบราว์เซอร์');
  storage.setItem(API_KEY_STORAGE_KEY, apiKey.trim());
}

export function clearDeepSeekApiKey(): void {
  try {
    browserSessionStorage()?.removeItem(API_KEY_STORAGE_KEY);
  } catch {
    // Ignore unavailable storage while locking the workspace.
  }
}

export function getSavedDeepSeekModel(): DeepSeekModelId {
  try {
    const saved = browserSessionStorage()?.getItem(MODEL_STORAGE_KEY);
    return DEEPSEEK_MODELS.find((model) => model.id === saved)?.id ?? DEFAULT_MODEL;
  } catch {
    return DEFAULT_MODEL;
  }
}

export function saveDeepSeekModel(modelId: string): void {
  if (!DEEPSEEK_MODELS.some((model) => model.id === modelId)) {
    throw new Error('เลือกได้เฉพาะโมเดล DeepSeek ที่รองรับ');
  }
  browserSessionStorage()?.setItem(MODEL_STORAGE_KEY, modelId);
}

function apiErrorMessage(status: number, detail?: string): string {
  if (status === 401 || status === 403) return 'DeepSeek API key ไม่ถูกต้อง หรือไม่มีสิทธิ์ใช้งาน';
  if (status === 402) return 'ยอดเครดิต DeepSeek ไม่เพียงพอ กรุณาเติมเครดิตที่ platform.deepseek.com';
  if (status === 429) return 'เรียกใช้งาน DeepSeek ถี่เกินไป รอสักครู่แล้วลองใหม่';
  if (status === 404) return 'ไม่พบโมเดล DeepSeek ที่เลือก กรุณาสลับโมเดลในหน้าตั้งค่า';
  if (status >= 500) return 'เซิร์ฟเวอร์ DeepSeek ไม่พร้อมชั่วคราว ลองใหม่อีกครั้ง';
  return detail || `DeepSeek ตอบกลับรหัส ${status}`;
}

export async function callDeepSeekApi(
  apiKey: string,
  model: DeepSeekModelId,
  payload: Record<string, unknown>,
  timeoutMs = model === 'deepseek-reasoner' ? 150_000 : 75_000
): Promise<Record<string, any>> {
  const bodyPayload: Record<string, unknown> = { model, ...payload };
  // deepseek-reasoner does not use temperature/top_p sampling parameters
  if (model === 'deepseek-reasoner') {
    delete bodyPayload.temperature;
    delete bodyPayload.top_p;
  }

  const response = await fetch(DEEPSEEK_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey.trim()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(bodyPayload),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const result = await response.json().catch(() => null) as Record<string, any> | null;
  if (!response.ok) {
    const detail = typeof result?.error?.message === 'string' ? result.error.message : undefined;
    throw new Error(apiErrorMessage(response.status, detail));
  }
  if (!result) throw new Error('DeepSeek ส่งคำตอบกลับมาในรูปแบบที่อ่านไม่ได้');
  return result;
}

/**
 * Tests the DeepSeek API key via POST /chat/completions (which supports browser CORS,
 * unlike GET /models which omits Access-Control-Allow-Origin).
 */
export async function testDeepSeekApiKey(
  apiKey: string,
  model: DeepSeekModelId = getSavedDeepSeekModel()
): Promise<void> {
  const normalizedKey = apiKey.trim();
  if (!normalizedKey) throw new Error('กรอก DeepSeek API key ก่อน');

  const isReasoner = model === 'deepseek-reasoner';
  const result = await callDeepSeekApi(
    normalizedKey,
    model,
    {
      messages: [
        { role: 'system', content: 'Return JSON only: {"ok": true}' },
        { role: 'user', content: 'ping' },
      ],
      response_format: { type: 'json_object' },
      max_tokens: isReasoner ? 256 : 24,
      ...(isReasoner ? {} : { temperature: 0 }),
    },
    30_000
  );

  const content = result.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || content.trim().length === 0) {
    throw new Error('เชื่อมต่อ DeepSeek ได้ แต่โมเดลไม่ส่งข้อความกลับมา');
  }
}

function sanitizeJsonControlChars(jsonText: string): string {
  let out = '';
  let inString = false;
  let escaped = false;

  for (let i = 0; i < jsonText.length; i++) {
    const ch = jsonText[i];
    if (inString) {
      if (escaped) {
        // Fix invalid escape sequences like \s or \a that break JSON.parse
        if (/["\\/bfnrtu]/.test(ch)) {
          out += ch;
        } else {
          out += '\\' + ch;
        }
        escaped = false;
        continue;
      }
      if (ch === '\\') {
        out += ch;
        escaped = true;
        continue;
      }
      if (ch === '"') {
        out += ch;
        inString = false;
        continue;
      }
      if (ch === '\n') {
        out += '\\n';
        continue;
      }
      if (ch === '\r') {
        continue;
      }
      if (ch === '\t') {
        out += '\\t';
        continue;
      }
      if (ch.charCodeAt(0) < 0x20) {
        continue;
      }
      out += ch;
    } else {
      if (ch === '"') inString = true;
      out += ch;
    }
  }

  return out.replace(/,(\s*[}\]])/g, '$1');
}

export function extractJsonFromModelText(text: string): Record<string, unknown> {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const source = (fenced || text).trim();
  const start = source.indexOf('{');
  const end = source.lastIndexOf('}');
  if (start < 0 || end <= start) {
    throw new Error('DeepSeek ส่งคำตอบไม่ครบรูปแบบ JSON ลองกดสร้างอีกครั้ง');
  }
  const rawSlice = source.slice(start, end + 1);
  try {
    return JSON.parse(rawSlice) as Record<string, unknown>;
  } catch {
    try {
      const sanitized = sanitizeJsonControlChars(rawSlice);
      return JSON.parse(sanitized) as Record<string, unknown>;
    } catch {
      throw new Error('DeepSeek จัดรูปแบบ JSON ไม่สมบูรณ์ ลองกดสร้างอีกครั้ง');
    }
  }
}

async function repairBrokenJsonWithDeepSeek(apiKey: string, brokenText: string): Promise<string> {
  const repairResult = await callDeepSeekApi(
    apiKey,
    'deepseek-chat',
    {
      messages: [
        {
          role: 'system',
          content: 'You are a strict JSON repair tool. Fix the user text into ONE valid JSON object preserving all original Thai/English lyrics, title, stylePrompt, excludeStyles, intentCard, soulGate, and songAnalysis verbatim. Escape any inner double quotes and newlines properly. Return valid JSON only.',
        },
        {
          role: 'user',
          content: brokenText.slice(0, 24_000),
        },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 6400,
      temperature: 0,
    },
    60_000
  );
  const repaired = repairResult.choices?.[0]?.message?.content;
  if (typeof repaired !== 'string' || !repaired.trim()) {
    throw new Error('DeepSeek จัดรูปแบบ JSON ไม่สมบูรณ์ ลองกดสร้างอีกครั้ง');
  }
  return repaired;
}

function asOptionalString(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (Array.isArray(value)) {
    const joined = value
      .map((item) => (typeof item === 'string' || typeof item === 'number' ? String(item).trim() : ''))
      .filter(Boolean)
      .join(', ');
    return joined.length > 0 ? joined : undefined;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  if (value && typeof value === 'object') {
    const parts = Object.entries(value as Record<string, unknown>)
      .map(([, v]) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : ''))
      .filter(Boolean);
    return parts.length > 0 ? parts.join(' — ') : undefined;
  }
  return undefined;
}

function asLyricsText(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (Array.isArray(value)) {
    const joined = value
      .map((line) => (typeof line === 'string' ? line : ''))
      .filter((line) => line.length > 0)
      .join('\n')
      .trim();
    return joined.length > 0 ? joined : undefined;
  }
  return undefined;
}

function parseIntentCard(raw: unknown): SongIntentCard | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const card: SongIntentCard = {
    speaker: asOptionalString(obj.speaker),
    addressee: asOptionalString(obj.addressee),
    scene: asOptionalString(obj.scene),
    unsaidSubtext: asOptionalString(obj.unsaidSubtext),
    emotionalArc: asOptionalString(obj.emotionalArc),
    concreteDetails: asOptionalString(obj.concreteDetails),
    coreLine: asOptionalString(obj.coreLine),
    mustNotBecome: asOptionalString(obj.mustNotBecome),
  };
  return Object.values(card).some(Boolean) ? card : undefined;
}

function parseEnergyPlan(raw: unknown): EnergyPlanStep[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const steps: EnergyPlanStep[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const section = asOptionalString(obj.section);
    if (!section) continue;
    const rawLevel = typeof obj.level === 'number' && Number.isFinite(obj.level) ? Math.round(obj.level) : 3;
    steps.push({
      section,
      level: Math.min(5, Math.max(1, rawLevel)),
      instruments: asOptionalString(obj.instruments) || '-',
      vocal: asOptionalString(obj.vocal) || '-',
    });
  }
  return steps.length > 0 ? steps : undefined;
}

function parseSoulGate(raw: unknown): SoulGateScore | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const intent = asOptionalString(obj.intent);
  const story = asOptionalString(obj.story);
  const emotionalArc = asOptionalString(obj.emotionalArc);
  const performance = asOptionalString(obj.performance);
  const humanTrace = asOptionalString(obj.humanTrace);
  const technical = asOptionalString(obj.technical);
  if (!intent && !story && !emotionalArc && !performance && !humanTrace && !technical) {
    return undefined;
  }
  return {
    intent: intent || '-',
    story: story || '-',
    emotionalArc: emotionalArc || '-',
    performance: performance || '-',
    humanTrace: humanTrace || '-',
    technical: technical || '-',
    overallNote: asOptionalString(obj.overallNote),
  };
}

function parseSunoModel(value: unknown, fallback: SunoModel): SunoModel {
  if (value === 'v6-mini' || value === 'v6-wild' || value === 'v6-pro') return value;
  return fallback;
}

export function buildDefaultSongAnalysis(lyric: {
  title?: string;
  content: string;
  stylePrompt?: string;
  vocalGender?: string;
  weirdness?: number;
  styleInfluence?: number;
  recommendedBpm?: number;
  recommendedModel?: SunoModel;
  recommendedDuration?: string;
  input?: SongInput;
}): string {
  const title = lyric.title || 'เพลงใหม่';
  const input = lyric.input;
  const bpmNote = lyric.recommendedBpm ? `${lyric.recommendedBpm} BPM` : 'ตามสไตล์เพลง';
  const modelNote = lyric.recommendedModel || input?.sunoSettings?.model || 'v6-pro';
  return [
    '【บทวิเคราะห์เพลง & แผนการผลิต Suno v6】',
    `เพลง: ${title} | แนว: ${input?.genre || 'ไม่ระบุ'} | ภาษา: ${input?.language || 'ไม่ระบุ'}`,
    `เจตนาและอารมณ์: ${input?.theme || 'พิจารณาจากเนื้อเพลง'} | อารมณ์: ${input?.moods?.join(', ') || 'ไม่ระบุ'}`,
    `แนวทางเสียงร้องและสไตล์: ${lyric.vocalGender || input?.artist || 'ไม่ระบุ'} | ${lyric.stylePrompt || 'ไม่ระบุ'}`,
    `ค่าแนะนำ Suno v6: Model ${modelNote} | ${bpmNote} | Weirdness ${lyric.weirdness ?? 30}% | Style Influence ${lyric.styleInfluence ?? 70}% | Variety 0% (Off) | Duration: ${lyric.recommendedDuration || 'Auto'}`,
  ].join('\n');
}

export function parseAndValidateDeepSeekSong(
  responseText: string,
  input: SongInput,
  modelUsed: string
): GeneratedSong {
  const song = extractJsonFromModelText(responseText);
  const rawTitle = asOptionalString(song.title) || asOptionalString(input.title) || 'เพลงใหม่จาก DeepSeek';
  const rawStylePrompt = asOptionalString(song.stylePrompt);
  const rawSystem = asLyricsText(song.systemContent) || asLyricsText(song.content) || asLyricsText(song.publishContent);
  const rawPublish = asLyricsText(song.publishContent) || asLyricsText(song.content) || rawSystem;

  if (!rawSystem || !rawStylePrompt) {
    throw new Error('DeepSeek ส่งข้อมูลเพลงไม่ครบ ลองใหม่อีกครั้ง');
  }

  const rec = recommendSunoControls(input);
  const rawWeirdness = typeof song.weirdness === 'number' && Number.isFinite(song.weirdness)
    ? Math.min(100, Math.max(0, Math.round(song.weirdness)))
    : (input.sunoSettings?.weirdness ?? input.weirdness ?? rec.weirdness);
  const rawStyleInfluence = typeof song.styleInfluence === 'number' && Number.isFinite(song.styleInfluence)
    ? Math.min(100, Math.max(0, Math.round(song.styleInfluence)))
    : (input.sunoSettings?.styleInfluence ?? input.styleInfluence ?? rec.styleInfluence);

  const { song: validated, report } = validateAndSanitizeSong(
    {
      title: rawTitle,
      stylePrompt: rawStylePrompt,
      excludeStyles: asOptionalString(song.excludeStyles) || input.excludeStyles || '',
      vocalGender: asOptionalString(song.vocalGender) || input.sunoSettings?.vocalGender || input.vocalGender || 'Not specified',
      weirdness: rawWeirdness,
      styleInfluence: rawStyleInfluence,
      publishContent: rawPublish || rawSystem,
      systemContent: rawSystem,
      recommendedBpm: typeof song.recommendedBpm === 'number' && Number.isFinite(song.recommendedBpm)
        ? Math.round(song.recommendedBpm)
        : undefined,
      recommendedModel: parseSunoModel(song.recommendedModel, rec.model),
      recommendedMaxMode: typeof song.recommendedMaxMode === 'boolean' ? song.recommendedMaxMode : rec.maxMode,
      recommendedVariety: 0,
      recommendedDuration: asOptionalString(song.recommendedDuration),
    },
    input
  );

  const intentCard = parseIntentCard(song.intentCard);
  const energyPlan = parseEnergyPlan(song.energyPlan);
  const identityAnchorSuggestion = asOptionalString(song.identityAnchorSuggestion);
  const iterationTip = asOptionalString(song.iterationTip);
  const soulGate = parseSoulGate(song.soulGate);
  const rawAnalysis = asOptionalString(song.songAnalysis);

  const generated: GeneratedSong = {
    title: validated.title,
    stylePrompt: validated.stylePrompt,
    excludeStyles: validated.excludeStyles,
    vocalGender: validated.vocalGender,
    weirdness: validated.weirdness,
    styleInfluence: validated.styleInfluence,
    content: validated.systemContent,
    publishContent: validated.publishContent,
    systemContent: validated.systemContent,
    intentCard,
    energyPlan,
    identityAnchorSuggestion,
    iterationTip,
    soulGate,
    validationReport: report,
    recommendedBpm: validated.recommendedBpm,
    recommendedModel: validated.recommendedModel,
    recommendedMaxMode: validated.recommendedMaxMode,
    recommendedVariety: validated.recommendedVariety ?? 0,
    recommendedDuration: validated.recommendedDuration,
    modelUsed,
    songAnalysis: rawAnalysis,
  };

  if (!generated.songAnalysis) {
    generated.songAnalysis = buildDefaultSongAnalysis({ ...generated, input });
  }

  return generated;
}

export async function generateThaiLyricsWithKey(
  input: SongInput,
  apiKey: string,
  model: DeepSeekModelId = DEFAULT_MODEL
): Promise<GeneratedSong> {
  const normalizedKey = apiKey.trim();
  if (!normalizedKey) {
    throw new Error('ยังไม่มี DeepSeek API key: เปิดการตั้งค่าแล้วทดสอบและบันทึกคีย์ก่อน');
  }

  const isReasoner = model === 'deepseek-reasoner';
  const result = await callDeepSeekApi(normalizedKey, model, {
    messages: [
      { role: 'system', content: SONGWRITING_SYSTEM_PROMPT },
      { role: 'user', content: buildSongwritingPrompt(input) },
    ],
    response_format: { type: 'json_object' },
    // deepseek-reasoner shares max_tokens between reasoning_content and final JSON content
    max_tokens: isReasoner ? 32768 : 6400,
    ...(isReasoner ? {} : { temperature: 0.85 }),
  });

  const rawContent = result.choices?.[0]?.message?.content;
  const responseText = typeof rawContent === 'string' ? rawContent : '';
  if (!responseText.trim()) {
    throw new Error('DeepSeek ไม่ส่งเนื้อเพลงกลับมา ลองใหม่อีกครั้ง');
  }

  try {
    return parseAndValidateDeepSeekSong(responseText, input, model);
  } catch (parseError) {
    // Silent fallback: repair malformed/truncated JSON using fast deepseek-chat while preserving lyrics
    try {
      const repairedText = await repairBrokenJsonWithDeepSeek(normalizedKey, responseText);
      return parseAndValidateDeepSeekSong(repairedText, input, model);
    } catch {
      if (result.choices?.[0]?.finish_reason === 'length') {
        throw new Error('คำตอบจาก DeepSeek ยาวเกินขีดจำกัดโทเคน ลองลดความยาวเนื้อเพลงหรือสลับเป็น deepseek-chat');
      }
      throw parseError;
    }
  }
}

export async function generateThaiLyrics(input: SongInput): Promise<GeneratedSong> {
  const apiKey = getSavedDeepSeekApiKey();
  const model = getSavedDeepSeekModel();
  return generateThaiLyricsWithKey(input, apiKey, model);
}
