import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { SongInput } from '../types';
import {
  DEEPSEEK_MODELS,
  generateThaiLyricsWithKey,
  type DeepSeekModelId,
} from './deepseekService';

const SESSION_COOKIE = 'miximage_pin_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60;

type NetlifyEnv = typeof globalThis & {
  Netlify?: { env?: { get: (name: string) => string | undefined } };
};

function getEnv(name: string): string | undefined {
  return (globalThis as NetlifyEnv).Netlify?.env?.get(name) ?? process.env[name];
}

function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...extraHeaders,
    },
  });
}

function cookieValue(request: Request, name: string): string | undefined {
  const prefix = name + '=';
  const entry = request.headers.get('cookie')?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  return entry?.slice(prefix.length);
}

function sessionSignature(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

function hasValidSession(request: Request): boolean {
  const secret = getEnv('APP_SESSION_SECRET');
  const token = cookieValue(request, SESSION_COOKIE);
  if (!secret || !token) return false;

  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) return false;

  const expected = Buffer.from(sessionSignature(payload, secret), 'base64url');
  const supplied = Buffer.from(signature, 'base64url');
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { expiresAt?: number };
    return typeof decoded.expiresAt === 'number' && decoded.expiresAt > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

function makeSessionCookie(request: Request): string {
  const secret = getEnv('APP_SESSION_SECRET')!;
  const payload = Buffer.from(JSON.stringify({
    expiresAt: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    nonce: randomBytes(16).toString('base64url'),
  })).toString('base64url');
  const signature = sessionSignature(payload, secret);
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return SESSION_COOKIE + '=' + payload + '.' + signature
    + '; Max-Age=' + SESSION_TTL_SECONDS + '; Path=/; HttpOnly; SameSite=Strict' + secure;
}

function clearSessionCookie(request: Request): string {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return SESSION_COOKIE + '=; Max-Age=0; Path=/; HttpOnly; SameSite=Strict' + secure;
}

function safeEqualText(leftText: string, rightText: string): boolean {
  const left = Buffer.from(leftText, 'utf8');
  const right = Buffer.from(rightText, 'utf8');
  return left.length === right.length && timingSafeEqual(left, right);
}

function isSongInput(value: unknown): value is SongInput {
  if (!value || typeof value !== 'object') return false;
  const input = value as Partial<SongInput>;
  const validMode = input.mode === undefined || ['create', 'tune', 'complete'].includes(input.mode);
  return typeof input.theme === 'string'
    && input.theme.length <= 4000
    && typeof input.genre === 'string'
    && input.genre.length <= 200
    && typeof input.artist === 'string'
    && input.artist.length <= 500
    && typeof input.language === 'string'
    && Array.isArray(input.moods)
    && input.moods.length <= 12
    && input.moods.every((item) => typeof item === 'string' && item.length <= 100)
    && Array.isArray(input.keywords)
    && input.keywords.length <= 30
    && input.keywords.every((item) => typeof item === 'string' && item.length <= 200)
    && (input.originalLyrics === undefined || (typeof input.originalLyrics === 'string' && input.originalLyrics.length <= 30_000))
    && (input.instructions === undefined || (typeof input.instructions === 'string' && input.instructions.length <= 4_000))
    && validMode;
}

function resolveServerModel(): DeepSeekModelId {
  const envModel = getEnv('DEEPSEEK_MODEL')?.trim();
  return DEEPSEEK_MODELS.find((model) => model.id === envModel)?.id ?? 'deepseek-flash';
}

export async function handleApiRequest(request: Request): Promise<Response> {
  const path = new URL(request.url).pathname;
  const method = request.method.toUpperCase();

  if (path === '/api/auth/session' && method === 'GET') {
    return jsonResponse({ authenticated: hasValidSession(request) });
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const pinSecret = getEnv('APP_PIN')?.trim();
    const sessionSecret = getEnv('APP_SESSION_SECRET')?.trim();
    if (!pinSecret || !/^\d{6}$/.test(pinSecret) || !sessionSecret) {
      return jsonResponse({ error: 'ระบบยืนยันตัวตนยังไม่พร้อมใช้งาน' }, 503);
    }

    const payload = await request.json().catch(() => null) as { pin?: unknown } | null;
    const pin = typeof payload?.pin === 'string' ? payload.pin : '';
    if (!/^\d{6}$/.test(pin) || !safeEqualText(pin, pinSecret)) {
      return jsonResponse({ error: 'PIN ไม่ถูกต้อง' }, 401);
    }

    return jsonResponse({ authenticated: true }, 200, { 'set-cookie': makeSessionCookie(request) });
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    return jsonResponse({ authenticated: false }, 200, { 'set-cookie': clearSessionCookie(request) });
  }

  if (path !== '/api/generate' || method !== 'POST') {
    return jsonResponse({ error: 'Not found' }, 404);
  }

  if (!hasValidSession(request)) {
    return jsonResponse({ error: 'ต้องใส่ PIN ก่อนใช้งาน' }, 401);
  }

  const input = await request.json().catch(() => null);
  if (!isSongInput(input)) {
    return jsonResponse({ error: 'ข้อมูลคำขอแต่งเพลงไม่ครบหรือยาวเกินกำหนด' }, 400);
  }

  const apiKey = getEnv('DEEPSEEK_API_KEY')?.trim();
  if (!apiKey) {
    return jsonResponse({ error: 'ยังไม่ได้ตั้งค่า DEEPSEEK_API_KEY บนเซิร์ฟเวอร์' }, 503);
  }

  try {
    const generated = await generateThaiLyricsWithKey(input, apiKey, resolveServerModel());
    return jsonResponse(generated);
  } catch (error) {
    const timedOut = error instanceof Error && error.name === 'TimeoutError';
    const message = error instanceof Error ? error.message : 'ไม่สามารถสร้างเพลงผ่าน DeepSeek ได้';
    console.error('DeepSeek server generation error', { name: error instanceof Error ? error.name : 'UnknownError' });
    return jsonResponse(
      { error: timedOut ? 'การแต่งเพลงใช้เวลานานเกินกำหนด กรุณาลองใหม่' : message },
      timedOut ? 504 : 502
    );
  }
}
