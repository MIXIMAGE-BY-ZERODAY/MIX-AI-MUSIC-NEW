# MIX IMAGE ART&AUDIO Songwriting Studio

สตูดิโอแต่งเพลงไทยและวิศวกรรม Prompt สำหรับ **Suno v6.1** ขับเคลื่อนด้วย **DeepSeek API** (`deepseek-chat` และ `deepseek-reasoner`) ผสานศาสตร์ **"การเติมวิญญาณให้เพลง AI"** (Intent Card, Energy Arc 1–5, Dual Lyrics, SOUL GATE A–F) และ **6 Pre-Generation Validation Gates** สำหรับ Suno v6.1 รองรับการรันแบบ Static SPA บน GitLab Pages และมีโหมด Server/Netlify เสริม

## Run locally

1. Install Node.js 22 or newer.
2. Run `npm ci`.
3. Run `npm run dev` and open `http://localhost:3000`.
4. Enter the workspace PIN. Open the key icon in the header, paste your **DeepSeek API key** (`sk-...`), choose `deepseek-chat` (fast) or `deepseek-reasoner` (deep craft), then click **ทดสอบและบันทึกคีย์**.

The API key is kept in the current browser tab's `sessionStorage`, never in the repository or build output. Locking the workspace clears the key. The browser calls DeepSeek (`POST https://api.deepseek.com/chat/completions`) directly over CORS.

## Models

- `deepseek-chat` (Default): Fast, cost-effective, strict JSON output for daily songwriting and surgical tuning.
- `deepseek-reasoner`: Thinking/reasoning mode for deeper Intent Card, Thai tone/prosody, and emotional arc craftsmanship.

## Songwriting & Suno v6.1 Engine Highlights

- **Intent Card & 5 Layers of Soul**: Optional user brief + transparent working-choice inference with Energy Arc (1–5) following "subtract before adding".
- **Dual Lyrics Output (R-06)**: Clean Thai spelling (`publishContent`) + Suno v6.1 performance script (`systemContent` with selective Thai phonetic assists, breathing punctuation, strict `[...]` vs `(...)`, full `[Chorus]` repeats, and `[End]`).
- **7-Layer English Style Prompt + 4-Layer Role-Assignment Fusion**: 150–600 chars, genre/vocal front-loaded, Thai Acoustic Material Pairing (`phin lute`, `khaen mouth organ`, `ranat ek`, `khlui`, `saw u`, `Thai khim`), and genre-calibrated Suno v6.1 sliders (`Variety = 0% Off`).
- **6 Pre-Generation Validation Gates**: Automated linting, artist/capo/cliché sanitization, Negative Isolation (`no/without` → `excludeStyles`), lyric bleed & Thai prosody checks, fusion conflict checks, and control verification.
- **SOUL GATE (A–F)**: Structured self-audit displayed directly in the Lyric Display modal.

## Optional Server / Netlify Mode

If using `server.ts` or `netlify/functions/api.mts`, set `DEEPSEEK_API_KEY`, `DEEPSEEK_MODEL` (optional, defaults to `deepseek-chat`), `APP_PIN`, and `APP_SESSION_SECRET` in environment variables (never commit secrets).

## GitLab Pages

The `.gitlab-ci.yml` pipeline builds the Vite app and publishes `dist` with GitLab Pages. Vite uses `CI_PAGES_URL` to set the correct project path automatically.
