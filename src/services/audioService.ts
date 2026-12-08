let audioCtx: AudioContext | null = null;
let soundEnabled = false;

export function initAudio() {
  if (typeof window === 'undefined') return;
  const stored = localStorage.getItem('calcgenius_sound_enabled');
  soundEnabled = stored === 'true';
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function toggleSound(): boolean {
  soundEnabled = !soundEnabled;
  if (typeof window !== 'undefined') {
    localStorage.setItem('calcgenius_sound_enabled', String(soundEnabled));
  }
  if (soundEnabled) {
    playKeyClick('action');
  }
  return soundEnabled;
}

export function playKeyClick(type: 'num' | 'operator' | 'action' | 'clear' | 'success' = 'num') {
  if (!soundEnabled || typeof window === 'undefined') return;

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    let freq = 600;
    let duration = 0.04;
    let peakGain = 0.04;

    switch (type) {
      case 'num':
        freq = 720;
        duration = 0.03;
        peakGain = 0.03;
        break;
      case 'operator':
        freq = 880;
        duration = 0.04;
        peakGain = 0.04;
        break;
      case 'action':
        freq = 960;
        duration = 0.06;
        peakGain = 0.05;
        break;
      case 'clear':
        freq = 420;
        duration = 0.05;
        peakGain = 0.05;
        break;
      case 'success':
        freq = 1046.5; // C6
        duration = 0.08;
        peakGain = 0.06;
        break;
    }

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.start(now);
    osc.stop(now + duration);
  } catch (err) {
    // Ignore audio failures if browser restricts audio
  }
}
