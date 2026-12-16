class SoundService {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
  }

  getContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.14, startOffset = 0, volume = 0.08, type = 'sine') {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTap() {
    this.playTone(523.25, 0.09, 0, 0.05, 'sine');
  }

  playSuccess() {
    this.playTone(523.25, 0.14, 0, 0.07, 'sine');
    this.playTone(659.25, 0.18, 0.1, 0.07, 'sine');
  }

  playGentleHint() {
    // Warm, calm single lower note — never jarring
    this.playTone(392.0, 0.15, 0, 0.04, 'triangle');
  }

  playCelebration() {
    this.playTone(523.25, 0.16, 0, 0.07, 'sine');
    this.playTone(659.25, 0.16, 0.12, 0.07, 'sine');
    this.playTone(783.99, 0.24, 0.24, 0.08, 'sine');
    this.playTone(1046.5, 0.3, 0.38, 0.06, 'sine');
  }
}

export const soundService = new SoundService();
