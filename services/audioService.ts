// Melodious Web Audio API Synth for track preview playback
let currentAudioCtx: AudioContext | null = null;
let currentTimer: any = null;

export function playAudioPreview(trackTitle: string, onEnded?: () => void) {
  stopAudioPreview();

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    currentAudioCtx = ctx;

    // Beautiful harmonic progression (C - G - Am - F arpeggiated motif)
    const melodyPattern = [
      261.63, 329.63, 392.00, 523.25, // C - E - G - C5
      392.00, 493.88, 587.33, 392.00, // G - B - D - G
      220.00, 261.63, 329.63, 440.00, // A - C - E - A
      174.61, 261.63, 349.23, 440.00, // F - C - F - A
      261.63, 329.63, 392.00, 523.25, // C - E - G - C5
      329.63, 392.00, 523.25, 659.25, // E - G - C - E5
    ];

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.18, ctx.currentTime);
    masterGain.connect(ctx.destination);

    let noteIndex = 0;
    const maxNotes = melodyPattern.length;

    currentTimer = setInterval(() => {
      if (!currentAudioCtx || currentAudioCtx.state === 'closed') {
        clearInterval(currentTimer);
        currentTimer = null;
        return;
      }

      const freq = melodyPattern[noteIndex % melodyPattern.length];
      const now = ctx.currentTime;

      // Soft electric piano / bell tone
      const osc = ctx.createOscillator();
      const oscHarmonic = ctx.createOscillator();
      const noteGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      oscHarmonic.type = 'triangle';
      oscHarmonic.frequency.setValueAtTime(freq * 2, now);

      noteGain.gain.setValueAtTime(0.12, now);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(noteGain);
      oscHarmonic.connect(noteGain);
      noteGain.connect(masterGain);

      osc.start(now);
      oscHarmonic.start(now);
      osc.stop(now + 0.45);
      oscHarmonic.stop(now + 0.45);

      noteIndex++;
      if (noteIndex >= maxNotes) {
        clearInterval(currentTimer);
        currentTimer = null;
        setTimeout(() => {
          stopAudioPreview();
          if (onEnded) onEnded();
        }, 500);
      }
    }, 220);

  } catch (err) {
    console.error('Audio Preview error:', err);
  }
}

export function stopAudioPreview() {
  if (currentTimer) {
    clearInterval(currentTimer);
    currentTimer = null;
  }
  if (currentAudioCtx) {
    try {
      currentAudioCtx.close();
    } catch (e) {}
    currentAudioCtx = null;
  }
}
