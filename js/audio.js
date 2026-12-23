// Sintetizador procedural Web Audio API (sem dependência de arquivos externos)
const AudioFX = (() => {
  let ctx = null;
  let enabled = true;

  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  function tone(freq, type, duration, vol = 0.12, endFreq = null) {
    if (!enabled) return;
    init();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    isEnabled() {
      return enabled;
    },
    hit() {
      tone(220 + Math.random() * 70, 'square', 0.06, 0.08, 90);
    },
    shoot() {
      tone(520 + Math.random() * 90, 'triangle', 0.09, 0.08, 180);
    },
    slash() {
      tone(320, 'sawtooth', 0.1, 0.09, 95);
    },
    dash() {
      tone(190, 'sine', 0.12, 0.1, 480);
    },
    skill() {
      tone(340, 'triangle', 0.14, 0.11, 680);
    },
    lightning() {
      tone(880, 'sawtooth', 0.18, 0.12, 110);
    },
    explode() {
      tone(130, 'sawtooth', 0.28, 0.16, 32);
      tone(85, 'square', 0.22, 0.12, 28);
    },
    ult() {
      tone(240, 'sawtooth', 0.45, 0.16, 720);
      setTimeout(() => tone(520, 'triangle', 0.35, 0.14, 980), 90);
    },
    pickup() {
      tone(520, 'sine', 0.08, 0.09, 780);
    },
    bossWarn() {
      tone(160, 'sawtooth', 0.35, 0.14, 110);
      setTimeout(() => tone(120, 'sawtooth', 0.4, 0.15, 75), 220);
    },
    hurt() {
      tone(150, 'sawtooth', 0.13, 0.13, 60);
    }
  };
})();
