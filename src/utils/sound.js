/**
 * Pure Web Audio synthesizer for Someone Cares.
 * Sound is off by default and only triggers on user interaction when unmuted.
 */

let audioCtx = null;
let masterGain = null;
let soundEnabled = false;

function getContext() {
  if (!audioCtx && typeof window !== 'undefined') {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.25;
      masterGain.connect(audioCtx.destination);
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function toggleSound() {
  soundEnabled = !soundEnabled;
  if (soundEnabled) {
    try {
      getContext();
    } catch {
      // Ignore audio failures
    }
  }
  return soundEnabled;
}

export function isSoundEnabled() {
  return soundEnabled;
}

export function playTone(freq, duration = 0.15, type = 'sine', volume = 0.1, slide = 0, delay = 0) {
  if (!soundEnabled) return;
  try {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), now + duration);
    }

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  } catch {
    // Ignore audio failures
  }
}

function playNoiseBurst(ctx, startOffset, duration, filterType, freqStart, freqEnd, q, peakGain) {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    channel[i] = Math.random() * 2 - 1;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  const now = ctx.currentTime + startOffset;
  filter.frequency.setValueAtTime(freqStart, now);
  if (freqEnd && freqEnd !== freqStart) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), now + duration);
  }
  filter.Q.setValueAtTime(q, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.03, duration * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  source.start(now);
  source.stop(now + duration + 0.02);
}

/**
 * Soft wax seal crack followed by a gentle paper rustle.
 * Runs only on Break the seal when sound is unmuted.
 */
export function playSealBreakSound() {
  if (!soundEnabled) return;
  try {
    const ctx = getContext();
    if (!ctx) return;

    // 1. Short crisp wax crack
    playNoiseBurst(ctx, 0.01, 0.065, 'bandpass', 1900, 750, 2.2, 0.22);
    playTone(155, 0.06, 'triangle', 0.09, -85, 0.01);

    // 2. Soft paper flap slide & unfold rustle
    playNoiseBurst(ctx, 0.16, 0.26, 'bandpass', 1100, 1750, 0.9, 0.09);
    playNoiseBurst(ctx, 0.34, 0.42, 'highpass', 1400, 1050, 0.7, 0.075);
  } catch {
    // Ignore audio failures
  }
}

export const sfx = {
  squeak: () => playTone(850 + Math.random() * 200, 0.13, 'sine', 0.12, 450),
  pop: () => playTone(520, 0.09, 'sine', 0.14, -280),
  spark: () => [1200, 1600, 2100].forEach((f, i) => playTone(f, 0.16, 'sine', 0.06, 0, i * 0.05)),
  cheer: () => [523, 659, 784, 1047].forEach((f, i) => playTone(f, 0.28, 'triangle', 0.12, 0, i * 0.08)),
  heart: () => {
    playTone(440, 0.2, 'sine', 0.1, 100);
    playTone(660, 0.25, 'sine', 0.12, 150, 0.08);
  },
  click: () => playTone(700, 0.05, 'sine', 0.08, -200),
  sealOpen: playSealBreakSound,
  brush: () => {
    if (!soundEnabled) return;
    try {
      const ctx = getContext();
      if (!ctx) return;
      playNoiseBurst(ctx, 0, 0.22, 'bandpass', 900, 1500, 0.8, 0.11);
    } catch {
      // Ignore audio failures
    }
  },
  snowball: () => {
    if (!soundEnabled) return;
    try {
      const ctx = getContext();
      if (!ctx) return;
      playTone(210, 0.08, 'sine', 0.11, -120, 0);
      playNoiseBurst(ctx, 0.02, 0.12, 'bandpass', 1200, 600, 1.1, 0.12);
    } catch {
      // Ignore audio failures
    }
  },
};
