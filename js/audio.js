// Sintetizador procedural Web Audio API (SFX + Trilha Sonora Dinâmica de Combate e Chefe)
const AudioFX = (() => {
  let ctx = null;
  let enabled = true;
  let musicEnabled = true;
  let bgmTimer = null;
  let bgmStep = 0;
  let isBossTrack = false;

  // Sequências musicais em Hz (Escala menor épica)
  const normalBass = [110, 110, 130.81, 110, 146.83, 146.83, 130.81, 98];
  const normalLead = [440, 0, 523.25, 493.88, 440, 0, 392, 440, 587.33, 0, 523.25, 493.88, 440, 392, 329.63, 0];
  const bossBass = [92.5, 92.5, 110, 92.5, 123.47, 110, 98, 82.41];
  const bossLead = [369.99, 440, 493.88, 440, 554.37, 0, 493.88, 440, 659.25, 587.33, 554.37, 493.88, 440, 369.99, 329.63, 369.99];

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

  function tickMusic() {
    if (!enabled || !musicEnabled || !ctx || ctx.state !== 'running') return;
    const bassSeq = isBossTrack ? bossBass : normalBass;
    const leadSeq = isBossTrack ? bossLead : normalLead;

    const bFreq = bassSeq[bgmStep % bassSeq.length];
    if (bFreq > 0) tone(bFreq, isBossTrack ? 'sawtooth' : 'triangle', 0.18, isBossTrack ? 0.048 : 0.04, bFreq * 0.96);

    const lFreq = leadSeq[bgmStep % leadSeq.length];
    if (lFreq > 0) tone(lFreq, isBossTrack ? 'square' : 'triangle', 0.14, isBossTrack ? 0.032 : 0.028);

    // Subtle hi-hat / snare pulse
    if (bgmStep % 2 === 0) {
      tone(isBossTrack ? 90 : 75, 'sine', 0.07, 0.045, 36);
    }
    bgmStep++;
  }

  function startMusic(boss = false) {
    isBossTrack = boss;
    init();
    if (bgmTimer) clearInterval(bgmTimer);
    bgmTimer = setInterval(tickMusic, isBossTrack ? 155 : 195);
  }

  function setBossMusic(boss) {
    if (isBossTrack === boss && bgmTimer) return;
    startMusic(boss);
  }

  function stopMusic() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  return {
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    toggleMusic() {
      musicEnabled = !musicEnabled;
      return musicEnabled;
    },
    isEnabled() { return enabled; },
    isMusicEnabled() { return musicEnabled; },
    startMusic,
    setBossMusic,
    stopMusic,
    hit() { tone(220 + Math.random() * 70, 'square', 0.06, 0.08, 90); },
    shoot() { tone(520 + Math.random() * 90, 'triangle', 0.09, 0.08, 180); },
    slash() { tone(320, 'sawtooth', 0.1, 0.09, 95); },
    dash() { tone(190, 'sine', 0.12, 0.1, 480); },
    skill() { tone(340, 'triangle', 0.14, 0.11, 680); },
    lightning() { tone(880, 'sawtooth', 0.18, 0.12, 110); },
    explode() {
      tone(130, 'sawtooth', 0.28, 0.16, 32);
      tone(85, 'square', 0.22, 0.12, 28);
    },
    ult() {
      tone(240, 'sawtooth', 0.45, 0.16, 720);
      setTimeout(() => tone(520, 'triangle', 0.35, 0.14, 980), 90);
    },
    levelUp() {
      tone(440, 'triangle', 0.12, 0.12, 554.37);
      setTimeout(() => tone(554.37, 'triangle', 0.12, 0.12, 659.25), 90);
      setTimeout(() => tone(659.25, 'triangle', 0.22, 0.14, 880), 180);
    },
    achievement() {
      tone(523.25, 'sine', 0.12, 0.12, 659.25);
      setTimeout(() => tone(659.25, 'sine', 0.12, 0.12, 783.99), 100);
      setTimeout(() => tone(1046.5, 'triangle', 0.26, 0.14), 200);
    },
    evolution() {
      tone(392, 'sawtooth', 0.15, 0.13, 523.25);
      setTimeout(() => tone(523.25, 'sawtooth', 0.15, 0.13, 659.25), 110);
      setTimeout(() => tone(659.25, 'triangle', 0.22, 0.15, 1046.5), 220);
      setTimeout(() => tone(1046.5, 'sine', 0.35, 0.14, 1318.5), 340);
    },
    killStreak() {
      tone(587.33, 'triangle', 0.1, 0.1, 880);
      setTimeout(() => tone(880, 'triangle', 0.14, 0.12, 1174.66), 80);
    },
    pickup() { tone(520, 'sine', 0.08, 0.09, 780); },
    xp() { tone(660 + Math.random() * 140, 'sine', 0.05, 0.055, 880); },
    bossWarn() {
      tone(160, 'sawtooth', 0.35, 0.14, 110);
      setTimeout(() => tone(120, 'sawtooth', 0.4, 0.15, 75), 220);
    },
    hurt() { tone(150, 'sawtooth', 0.13, 0.13, 60); }
  };
})();
