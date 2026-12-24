const PRODUCTION_CUE_PATTERN = /เสียง|ดนตรี|จังหวะ|เครื่องดนตรี|กลอง|เบส|กีตาร์|ซินธ์|คีย์บอร์ด|เปียโน|คอร์ด|ผิวปาก|อูคูเลเล่|สแนร์|ไฮแฮต|ฮอร์น|แตร|พิณ|แคน|ระนาด|ขลุ่ย|ซอ|ขิม|เอฟเฟกต์|รีเวิร์บ|เอคโค่|เฟด|จบเพลง|\b(?:rhodes|synth(?:esizer)?|guitar|drums?|bass(?:line)?|beat|instrument(?:ation|al)?|keyboard|piano|ukulele|whistle|vocal(?:s)?|falsetto|harmonies|harmony|vocal runs|ad[ -]?libs?|full band|fade(?: out)?|build(?:s|ing)?|fills?|reverb|delay|echo|rimshot|vinyl crackle|808|hi-hat|snare|kick|sound effects|instrumental|brass|trumpet|phin|khaen|ranat|khlui|molam|fermata|final chord|drop out|solo|whispered|belted|breathy|softly|crescendo|energy)\b/i;

function isProductionCue(text: string): boolean {
  return PRODUCTION_CUE_PATTERN.test(text);
}

/**
 * Normalize the Suno v6.1 lyric script format:
 * - Strip timestamps from section headers ([Intro - 0:00 to 0:15] -> [Intro])
 * - Move production/instrument/FX cues accidentally placed in (...) into [...]
 * - Place [...] section/production tags on dedicated lines when mixed inline with lyrics
 */
export function normalizeSunoLyrics(content: string): string {
  const outputLines: string[] = [];

  for (const rawLine of content.split(/\r?\n/)) {
    let normalized = rawLine
      // Strip timestamps inside bracket headers
      .replace(/^([ \t]*\[[^\]\r\n]*?)\s*(?:[-–—:]?\s*)\d{1,2}:\d{2}.*?(\][ \t]*)$/, '$1$2')
      // Convert production cues mistakenly placed in parentheses to square brackets
      .replace(/\(([^()\r\n]+)\)/g, (match, cue: string) => {
        const trimmedCue = cue.trim();
        return isProductionCue(trimmedCue) ? `[${trimmedCue}]` : match;
      });

    // If a bracket cue sits at the start of a lyric line (e.g. "[Whispered] เนื้อร้อง"), split to its own line
    const leadingBracket = normalized.match(/^\s*(\[[^\]\r\n]+\])\s+(.+?)\s*$/);
    if (leadingBracket) {
      outputLines.push(leadingBracket[1].trim());
      outputLines.push(leadingBracket[2].trim());
      continue;
    }

    outputLines.push(normalized.replace(/[ \t]+$/g, ''));
  }

  return outputLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
