import { useCallback, useRef } from 'react';

export const useCameraSounds = () => {
  const audioContextRef = useRef<AudioContext | null>(null);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioContextRef.current = new AudioCtx();
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume().catch(() => {});
    }
    return audioContextRef.current;
  }, []);

  /** Trigger haptic vibration (safe no-op on unsupported devices) */
  const vibrate = useCallback((pattern: number | number[]) => {
    try {
      if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch {
      // silently ignore — not all browsers support vibration
    }
  }, []);

  const playShutterSound = useCallback(() => {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // --- Layer 1: Sharp mechanical click ---
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);

    clickOsc.frequency.setValueAtTime(1800, now);
    clickOsc.frequency.exponentialRampToValueAtTime(200, now + 0.03);
    clickGain.gain.setValueAtTime(0.4, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    clickOsc.start(now);
    clickOsc.stop(now + 0.04);

    // --- Layer 2: Low thump (body resonance) ---
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);

    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(80, now + 0.01);
    thumpOsc.frequency.exponentialRampToValueAtTime(40, now + 0.08);
    thumpGain.gain.setValueAtTime(0.25, now + 0.01);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    thumpOsc.start(now + 0.01);
    thumpOsc.stop(now + 0.09);

    // --- Layer 3: Noise burst (shutter blade) ---
    const bufferSize = ctx.sampleRate * 0.03;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * 0.15;
    }
    const noise = ctx.createBufferSource();
    const noiseGain = ctx.createGain();
    const noiseFilter = ctx.createBiquadFilter();
    noise.buffer = noiseBuffer;
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(3000, now);
    noiseGain.gain.setValueAtTime(0.3, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    noise.start(now);
    noise.stop(now + 0.03);

    // 📳 Haptic: short crisp tap
    vibrate(15);
  }, [getAudioContext, vibrate]);

  const playPaperEjectionSound = useCallback(() => {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Create a mechanical whirring sound
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filterNode = ctx.createBiquadFilter();

    oscillator.connect(filterNode);
    filterNode.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Mechanical motor sound
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(80, now);
    oscillator.frequency.linearRampToValueAtTime(120, now + 0.4);
    oscillator.frequency.linearRampToValueAtTime(60, now + 0.8);

    filterNode.type = 'lowpass';
    filterNode.frequency.setValueAtTime(800, now);
    filterNode.frequency.linearRampToValueAtTime(1200, now + 0.4);
    filterNode.frequency.linearRampToValueAtTime(600, now + 0.8);

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.15, now + 0.05);
    gainNode.gain.linearRampToValueAtTime(0.12, now + 0.4);
    gainNode.gain.linearRampToValueAtTime(0.01, now + 0.8);

    oscillator.start(now);
    oscillator.stop(now + 0.85);

    // 📳 Haptic: mechanical rumble pattern (vibrate-pause-vibrate)
    vibrate([30, 50, 20, 40, 15]);
  }, [getAudioContext, vibrate]);

  return { playShutterSound, playPaperEjectionSound };
};
