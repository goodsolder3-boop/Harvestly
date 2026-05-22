/**
 * Web Audio API helper for generating melodic tones for task completion.
 */

let audioCtx: AudioContext | null = null;

const getAudioContext = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
};

/**
 * Plays a melodic chime sound.
 * @param count The number of tasks completed (1-5)
 */
export const playHarvestSound = (count: number) => {
  const ctx = getAudioContext();
  const now = ctx.currentTime;

  // Pentatonic scale (C5, D5, E5, G5, A5)
  const frequencies = [523.25, 587.33, 659.25, 783.99, 880.00];
  
  const playChime = (freq: number, startTime: number, volume = 0.2) => {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator(); // Sub-harmonic for richness
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq / 2, startTime);
    
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.8);
    
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + 1);
    osc2.stop(startTime + 1);
  };

  if (count >= 5) {
    // Celebration arpeggio
    [0, 0.1, 0.2, 0.3, 0.5].forEach((delay, i) => {
      const freq = frequencies[i % frequencies.length] * (i === 4 ? 2 : 1);
      playChime(freq, now + delay, 0.15);
    });
  } else {
    const freq = frequencies[(count - 1) % frequencies.length];
    playChime(freq, now);
  }
};

/**
 * Plays a series of high-pitched chimes for settlement.
 */
export const playSettlementSound = () => {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  
  // A series of bright, high-pitched notes (C6, E6, G6, C7)
  const melody = [1046.50, 1318.51, 1567.98, 2093.00];
  
  melody.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.12);
    
    gain.gain.setValueAtTime(0, now + i * 0.12);
    gain.gain.linearRampToValueAtTime(0.15, now + i * 0.12 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.4);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now + i * 0.12);
    osc.stop(now + i * 0.12 + 0.5);
  });
};
