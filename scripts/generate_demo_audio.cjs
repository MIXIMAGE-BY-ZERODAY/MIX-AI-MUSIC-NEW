const fs = require('fs');
const path = require('path');

function generateHarmonicWav(filename, bpm = 120, chords = [261.63, 329.63, 392.00, 440.00], durationSec = 8) {
  const sampleRate = 44100;
  const numChannels = 2;
  const numFrames = sampleRate * durationSec;
  const buffer = new ArrayBuffer(44 + numFrames * numChannels * 2);
  const view = new DataView(buffer);

  // RIFF header
  view.setUint32(0, 0x52494646, false); // 'RIFF'
  view.setUint32(4, 36 + numFrames * numChannels * 2, true);
  view.setUint32(8, 0x57415645, false); // 'WAVE'

  // fmt subchunk
  view.setUint32(12, 0x666d7420, false); // 'fmt '
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);

  // data subchunk
  view.setUint32(36, 0x64617461, false); // 'data'
  view.setUint32(40, numFrames * numChannels * 2, true);

  let offset = 44;
  const chordLen = sampleRate * (60 / bpm) * 2;

  for (let i = 0; i < numFrames; i++) {
    const t = i / sampleRate;
    const chordIdx = Math.floor(i / chordLen) % chords.length;
    const rootFreq = chords[chordIdx];

    // Harmony: Root, 3rd, 5th, 7th
    const thirdFreq = rootFreq * 1.2599; // major 3rd
    const fifthFreq = rootFreq * 1.4983; // 5th
    const seventhFreq = rootFreq * 1.8877; // maj 7th

    // Bass note
    const bass = Math.sin(2 * Math.PI * (rootFreq / 2) * t) * 0.28;
    // Chords
    const chord = (
      Math.sin(2 * Math.PI * rootFreq * t) +
      Math.sin(2 * Math.PI * thirdFreq * t) * 0.7 +
      Math.sin(2 * Math.PI * fifthFreq * t) * 0.6 +
      Math.sin(2 * Math.PI * seventhFreq * t) * 0.4
    ) * 0.15;

    // Arpeggio pluck
    const arpFreq = [rootFreq, thirdFreq, fifthFreq, seventhFreq][Math.floor(t * 4) % 4] * 2;
    const pluckEnv = Math.exp(-((t * 4) % 1) * 6);
    const arp = Math.sin(2 * Math.PI * arpFreq * t) * 0.18 * pluckEnv;

    // Subtle kick drum on beat
    const beatPhase = (t * (bpm / 60)) % 1;
    const kick = beatPhase < 0.15 ? Math.sin(2 * Math.PI * (120 - beatPhase * 500) * beatPhase) * Math.exp(-beatPhase * 18) * 0.35 : 0;

    // Master sum with gentle limiter
    let left = bass + chord + arp + kick;
    let right = bass + chord * 0.95 + arp * 1.05 + kick;

    // Soft clip
    left = Math.max(-0.95, Math.min(0.95, left));
    right = Math.max(-0.95, Math.min(0.95, right));

    const leftInt = (left < 0 ? left * 32768 : left * 32767) | 0;
    const rightInt = (right < 0 ? right * 32768 : right * 32767) | 0;

    view.setInt16(offset, leftInt, true);
    view.setInt16(offset + 2, rightInt, true);
    offset += 4;
  }

  const dir = path.join(__dirname, '../public/audio');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, filename);
  fs.writeFileSync(filePath, Buffer.from(buffer));
  console.log(`Saved ${filename}, size: ${buffer.byteLength} bytes`);
}

generateHarmonicWav('suno_hitmaker_pop.wav', 124, [261.63, 392.00, 220.00, 174.61], 10);
generateHarmonicWav('suno_silk_rnb.wav', 95, [220.00, 293.66, 329.63, 196.00], 10);
generateHarmonicWav('suno_lofi_chill.wav', 82, [174.61, 220.00, 261.63, 329.63], 10);
