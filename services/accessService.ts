const PIN_SESSION_KEY = 'miximage_pin_unlocked_v1';
const PIN_SHA256 = 'c7997e7e56c4c2aa3cd5767a1b344ed8a6e86f1b9fcc4b52bdb2b9c210361a5e';

export function hasStudioPinSession(): boolean {
  try {
    return typeof window !== 'undefined' && window.sessionStorage.getItem(PIN_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function createStudioPinSession(): void {
  if (typeof window !== 'undefined') window.sessionStorage.setItem(PIN_SESSION_KEY, '1');
}

export function clearStudioPinSession(): void {
  try {
    if (typeof window !== 'undefined') window.sessionStorage.removeItem(PIN_SESSION_KEY);
  } catch {
    // Ignore unavailable storage while locking the workspace.
  }
}

export async function verifyStudioPin(pin: string): Promise<boolean> {
  if (!/^\d{6}$/.test(pin) || !globalThis.crypto?.subtle) return false;
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(pin));
  const actual = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  let difference = actual.length ^ PIN_SHA256.length;
  for (let index = 0; index < PIN_SHA256.length; index += 1) {
    difference |= actual.charCodeAt(index) ^ PIN_SHA256.charCodeAt(index);
  }
  return difference === 0;
}
