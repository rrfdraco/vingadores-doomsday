(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const miniCanvas = document.getElementById('miniCanvas');
  const miniCtx = miniCanvas ? miniCanvas.getContext('2d') : null;

  const ARENA_W = 2200;
  const ARENA_H = 1500;

  let floorCanvas = null;
  let selectedHeroId = 'thor';
  let selectedMode = 'story';
  let selectedArena = 'latveria';
  let allyEnabled = true;

  let isRunning = false;
  let isPaused = false;
  let animClock = 0;
  let lastTime = 0;

  let camera = { x: ARENA_W / 2, y: ARENA_H / 2, shake: 0 };
  let player = null;
  let ally = null;
  let obstacles = [];
  let torches = [];

  let enemies = [];
  let projectiles = [];
  let elasticArms = [];
  let orbitals = [];
  let clones = [];
  let mines = [];
  let waves = [];
  let zones = [];
  let beams = [];
  let lightningArcs = [];
  let telegraphs = [];
  let particles = [];
  let slashes = [];
  let afterimages = [];
  let floatingTexts = [];
  let pickups = [];
  let crates = [];
  let skyStrikes = [];
  let decals = [];
  let lightFlashes = [];
  let embers = [];
  let fogWisps = [];
  let ultFlash = 0;
  let stepTimer = 0;
  let trailTimer = 0;
  let channelTick = 0;
  let hitStopTimer = 0;

  let combo = 0;
  let comboTimer = 0;
  let highScore = Number(localStorage.getItem('vingadores_doomsday_highscore') || 0);

  let waveBanner = 0;
  let waveBannerText = '';

  let score = 0;
  let kills = 0;
  let bestCombo = 0;
  let runTime = 0;
  let selectedDifficulty = 'normal';
  let chapterIdx = 0;
  let waveInChapter = 1;
  let endlessWave = 1;
  let bossRushIdx = 0;
  let streakCount = 0;
  let streakTimer = 0;
  let pendingTransition = false;

  let unlockedAchievements = new Set(JSON.parse(localStorage.getItem('vd_achievements') || '[]'));
  let toastTimer = null;

  // Stark Lab Permanent Meta-Progression (saved in localStorage)
  let starkShards = Number(localStorage.getItem('vd_stark_shards') || 0);
  let starkLab = JSON.parse(localStorage.getItem('vd_stark_lab') || '{"hp":0,"dmg":0,"spd":0,"ult":0,"magnet":0,"crit":0}');
  const altSkinSelected = new Set();

  // Interactive Arena Hazards (Explosive Barrels / Vibranium Crystals / Void Portals)
  let hazards = [];
  let portalCooldown = 0;

  function getHeroSpriteKey(heroId) {
    return (altSkinSelected.has(heroId) && SPRITES[heroId + '_alt']) ? (heroId + '_alt') : heroId;
  }

  // Online Squad (up to 5 players: Host + up to 4 remote peers)
  const remotePlayers = new Map();
  let netSyncTimer = 0;
  let clientInputTimer = 0;

  let runMods = {
    dmgMult: 1, cdMult: 1, spdMult: 1, ultMult: 1, magnetMult: 1,
    lifesteal: 0, critBonus: 0, bonusHp: 0, bonusShield: 0,
    vsPowers: { garlic: 0, bible: 0, lightning: 0, wand: 0, water: 0, axe: 0 }
  };

  let vsTimers = { garlic: 0, lightning: 1.5, wand: 0.8, water: 2.2, axe: 1.4 };

  // Developer Mode State (Locked until secret code is entered!)
  const devState = {
    unlocked: false,
    godMode: false,
    noCd: false,
    dmgMult: 1,
    spdMult: 1
  };

  // Active Marvel Spells (Vampire Survivors style)
  let activeSpells = {
    doomUnlocked: localStorage.getItem('vd_spell_doom') === '1',
    jupiter: false,
    mars: false,
    spin: false,
    spoopy: false,
    infult: false,
    giant: false,
    arsenal: false
  };

  const keys = {};
  const mouse = { x: 0, y: 0, down: false };
  let touchEnabled = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 820;
  let touchMove = { x: 0, y: 0 };
  let touchAtkHeld = false;

  function autoAimNearestEnemy() {
    if (!player || enemies.length === 0) return;
    let best = enemies[0], bestD = Infinity;
    enemies.forEach(e => {
      const d = Math.hypot(e.x - player.x, e.y - player.y);
      if (d < bestD) { bestD = d; best = e; }
    });
    if (best && bestD < 620) {
      player.angle = Math.atan2(best.y - player.y, best.x - player.x);
      player.facingLeft = best.x < player.x;
    }
  }

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // ==================== ENHANCED HD-2D ARENA BUILDER ====================
  function buildArena(arenaKey) {
    selectedArena = arenaKey;
    const th = ARENA_THEMES[arenaKey] || ARENA_THEMES.latveria;

    obstacles = [
      { x: 460, y: 340, w: 96, h: 96 },
      { x: ARENA_W - 556, y: 340, w: 96, h: 96 },
      { x: 460, y: ARENA_H - 436, w: 96, h: 96 },
      { x: ARENA_W - 556, y: ARENA_H - 436, w: 96, h: 96 },
      { x: ARENA_W / 2 - 390, y: ARENA_H / 2 - 48, w: 76, h: 96 },
      { x: ARENA_W / 2 + 314, y: ARENA_H / 2 - 48, w: 76, h: 96 }
    ];

    torches = [
      { x: 180, y: 180, color: th.torchColor },
      { x: ARENA_W - 180, y: 180, color: th.torchColor },
      { x: 180, y: ARENA_H - 180, color: th.torchColor },
      { x: ARENA_W - 180, y: ARENA_H - 180, color: th.torchColor },
      { x: ARENA_W / 2 - 220, y: 200, color: th.accent2 },
      { x: ARENA_W / 2 + 220, y: 200, color: th.accent2 },
      { x: ARENA_W / 2 - 220, y: ARENA_H - 200, color: th.accent2 },
      { x: ARENA_W / 2 + 220, y: ARENA_H - 200, color: th.accent2 }
    ];

    floorCanvas = document.createElement('canvas');
    floorCanvas.width = ARENA_W;
    floorCanvas.height = ARENA_H;
    const fctx = floorCanvas.getContext('2d');

    const tile = 64;
    for (let y = 0; y < ARENA_H; y += tile) {
      for (let x = 0; x < ARENA_W; x += tile) {
        const alt = ((x / tile) + (y / tile)) % 2 === 0;
        fctx.fillStyle = alt ? th.bgA : th.bgB;
        fctx.fillRect(x, y, tile, tile);
        fctx.fillStyle = 'rgba(255,255,255,0.025)';
        fctx.fillRect(x, y, tile, 2);
        fctx.fillRect(x, y, 2, tile);
        fctx.fillStyle = 'rgba(0,0,0,0.22)';
        fctx.fillRect(x, y + tile - 2, tile, 2);
        fctx.fillRect(x + tile - 2, y, 2, tile);

        const hash = ((x * 73856093) ^ (y * 19349663)) & 255;
        if (hash < 24) {
          fctx.fillStyle = 'rgba(0,0,0,0.26)';
          fctx.fillRect(x + 12, y + 18, 22, 2);
          fctx.fillRect(x + 28, y + 20, 2, 14);
        }
      }
    }

    if (arenaKey === 'nyc') {
      fctx.fillStyle = '#1e293b';
      fctx.fillRect(ARENA_W / 2 - 120, 40, 240, ARENA_H - 80);
      fctx.fillRect(40, ARENA_H / 2 - 90, ARENA_W - 80, 180);
      fctx.fillStyle = '#facc15';
      for (let x = 80; x < ARENA_W - 80; x += 90) fctx.fillRect(x, ARENA_H / 2 - 4, 44, 8);
      fctx.save();
      fctx.translate(ARENA_W / 2, ARENA_H / 2);
      fctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      fctx.beginPath(); fctx.arc(0, 0, 190, 0, Math.PI * 2); fctx.fill();
      fctx.strokeStyle = '#38bdf8'; fctx.lineWidth = 10;
      fctx.beginPath(); fctx.arc(0, 0, 182, 0, Math.PI * 2); fctx.stroke();
      fctx.strokeStyle = '#e0f2fe'; fctx.lineWidth = 18;
      fctx.beginPath(); fctx.moveTo(-75, 95); fctx.lineTo(10, -110); fctx.lineTo(70, 95); fctx.stroke();
      fctx.beginPath(); fctx.moveTo(-55, 22); fctx.lineTo(65, 22); fctx.stroke();
      fctx.restore();
    } else if (arenaKey === 'wakanda') {
      fctx.strokeStyle = 'rgba(168, 85, 247, 0.42)';
      fctx.lineWidth = 5;
      for (let i = 0; i < 12; i++) {
        const rx = 140 + (i * 179) % (ARENA_W - 280);
        const ry = 120 + (i * 251) % (ARENA_H - 240);
        fctx.beginPath(); fctx.moveTo(rx, ry); fctx.lineTo(rx + 80, ry + 20); fctx.lineTo(rx + 120, ry - 30); fctx.stroke();
      }
      fctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
      fctx.lineWidth = 6;
      [210, 380].forEach(rad => { fctx.beginPath(); fctx.arc(ARENA_W / 2, ARENA_H / 2, rad, 0, Math.PI * 2); fctx.stroke(); });
    } else if (arenaKey === 'titan') {
      fctx.strokeStyle = 'rgba(249, 115, 22, 0.4)';
      fctx.lineWidth = 5;
      for (let i = 0; i < 14; i++) {
        const rx = 150 + (i * 193) % (ARENA_W - 300);
        const ry = 130 + (i * 227) % (ARENA_H - 260);
        fctx.beginPath(); fctx.moveTo(rx, ry); fctx.lineTo(rx + 70, ry + 40); fctx.lineTo(rx + 130, ry + 10); fctx.stroke();
      }
      fctx.fillStyle = 'rgba(124, 45, 18, 0.35)';
      fctx.beginPath(); fctx.arc(ARENA_W / 2, ARENA_H / 2, 230, 0, Math.PI * 2); fctx.fill();
    } else if (arenaKey === 'latveria') {
      fctx.fillStyle = '#064e3b';
      fctx.fillRect(ARENA_W / 2 - 86, 40, 172, ARENA_H - 80);
      fctx.fillStyle = '#047857';
      fctx.fillRect(ARENA_W / 2 - 70, 40, 140, ARENA_H - 80);
      fctx.strokeStyle = '#facc15';
      fctx.lineWidth = 4;
      fctx.strokeRect(ARENA_W / 2 - 78, 44, 156, ARENA_H - 88);
      fctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
      fctx.fillRect(40, ARENA_H / 2 - 64, ARENA_W - 80, 128);
      fctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
      fctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        fctx.beginPath();
        fctx.moveTo(120 + i * 360, 100);
        fctx.lineTo(150 + i * 360, 160);
        fctx.lineTo(130 + i * 360, 210);
        fctx.stroke();
      }
    } else if (arenaKey === 'xmansion') {
      fctx.fillStyle = '#09241d';
      fctx.fillRect(20, 20, ARENA_W - 40, 110);
      fctx.fillRect(20, ARENA_H - 130, ARENA_W - 40, 110);
      fctx.fillRect(20, 20, 110, ARENA_H - 40);
      fctx.fillRect(ARENA_W - 130, 20, 110, ARENA_H - 40);
      fctx.strokeStyle = '#38bdf8';
      fctx.lineWidth = 4;
      fctx.strokeRect(130, 130, ARENA_W - 260, ARENA_H - 260);
      fctx.save();
      fctx.translate(ARENA_W / 2, ARENA_H / 2);
      fctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      fctx.beginPath(); fctx.arc(0, 0, 185, 0, Math.PI * 2); fctx.fill();
      fctx.strokeStyle = '#facc15';
      fctx.lineWidth = 8;
      fctx.beginPath(); fctx.arc(0, 0, 180, 0, Math.PI * 2); fctx.stroke();
      fctx.strokeStyle = '#38bdf8';
      fctx.lineWidth = 22;
      fctx.beginPath(); fctx.moveTo(-110, -110); fctx.lineTo(110, 110); fctx.stroke();
      fctx.beginPath(); fctx.moveTo(110, -110); fctx.lineTo(-110, 110); fctx.stroke();
      fctx.restore();
    } else {
      fctx.strokeStyle = 'rgba(192, 132, 252, 0.35)';
      fctx.lineWidth = 4;
      for (let i = 0; i < 14; i++) {
        const rx = 180 + (i * 157) % (ARENA_W - 360);
        const ry = 140 + (i * 263) % (ARENA_H - 280);
        fctx.beginPath();
        fctx.moveTo(rx, ry);
        fctx.lineTo(rx + 60, ry + 35);
        fctx.lineTo(rx + 115, ry - 15);
        fctx.stroke();
      }
      fctx.strokeStyle = 'rgba(244, 114, 182, 0.16)';
      fctx.lineWidth = 5;
      [260, 420, 620].forEach(rad => {
        fctx.beginPath();
        fctx.arc(ARENA_W / 2, ARENA_H / 2, rad, 0, Math.PI * 2);
        fctx.stroke();
      });
    }

    fctx.strokeStyle = '#0f172a';
    fctx.lineWidth = 24;
    fctx.strokeRect(12, 12, ARENA_W - 24, ARENA_H - 24);
    fctx.strokeStyle = th.accent;
    fctx.lineWidth = 4;
    fctx.strokeRect(24, 24, ARENA_W - 48, ARENA_H - 48);

    obstacles.forEach(o => {
      fctx.fillStyle = 'rgba(0,0,0,0.55)';
      fctx.fillRect(o.x + 14, o.y + 18, o.w, o.h);
      fctx.fillStyle = th.pillar;
      fctx.fillRect(o.x, o.y, o.w, o.h);
      fctx.fillStyle = th.pillarTop;
      fctx.fillRect(o.x + 6, o.y + 4, o.w - 12, o.h - 22);
      fctx.fillStyle = 'rgba(255,255,255,0.12)';
      fctx.fillRect(o.x + 6, o.y + 4, o.w - 12, 4);
      fctx.strokeStyle = th.accent;
      fctx.lineWidth = 2;
      fctx.strokeRect(o.x + 14, o.y + 12, o.w - 28, o.h - 38);
      fctx.fillStyle = th.accent + '44';
      fctx.fillRect(o.x + o.w / 2 - 8, o.y + o.h / 2 - 14, 16, 16);
    });

    torches.forEach(t => {
      fctx.fillStyle = 'rgba(0,0,0,0.5)';
      fctx.beginPath(); fctx.ellipse(t.x + 4, t.y + 8, 18, 11, 0, 0, Math.PI * 2); fctx.fill();
      fctx.fillStyle = '#334155';
      fctx.beginPath(); fctx.arc(t.x, t.y, 14, 0, Math.PI * 2); fctx.fill();
      fctx.strokeStyle = t.color;
      fctx.lineWidth = 2;
      fctx.stroke();
    });

    // Interactive Arena Hazards & Portals
    hazards = [];
    if (arenaKey === 'void') {
      hazards.push({ kind: 'portal', x: 300, y: ARENA_H / 2, tx: ARENA_W - 300, ty: ARENA_H / 2, r: 34, color: '#c084fc' });
      hazards.push({ kind: 'portal', x: ARENA_W - 300, y: ARENA_H / 2, tx: 300, ty: ARENA_H / 2, r: 34, color: '#f472b6' });
    } else {
      const hCol = arenaKey === 'wakanda' ? '#a855f7' : (arenaKey === 'titan' ? '#f97316' : '#ef4444');
      for (let i = 0; i < 4; i++) {
        hazards.push({
          kind: 'barrel',
          x: i % 2 === 0 ? 680 : ARENA_W - 680,
          y: i < 2 ? 420 : ARENA_H - 420,
          r: 22, hp: 1, color: hCol, respawn: 0
        });
      }
    }

    embers = [];
    for (let i = 0; i < 70; i++) {
      embers.push({
        x: Math.random() * ARENA_W, y: Math.random() * ARENA_H,
        vx: -12 + Math.random() * 24, vy: -18 - Math.random() * 28,
        size: Math.random() > 0.5 ? 3 : 2, color: Math.random() > 0.35 ? th.emberA : th.emberB
      });
    }

    fogWisps = [];
    for (let i = 0; i < 18; i++) {
      fogWisps.push({
        x: Math.random() * ARENA_W, y: Math.random() * ARENA_H,
        r: 130 + Math.random() * 140, vx: 10 + Math.random() * 18, vy: -4 + Math.random() * 8,
        color: i % 2 === 0 ? th.accent : th.emberB
      });
    }
  }

  // ==================== COLLISIONS ====================
  function resolveCollisions(ent) {
    const r = ent.radius || 20;
    ent.x = Math.max(30 + r, Math.min(ARENA_W - 30 - r, ent.x));
    ent.y = Math.max(30 + r, Math.min(ARENA_H - 30 - r, ent.y));
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      const cx = Math.max(o.x, Math.min(ent.x, o.x + o.w));
      const cy = Math.max(o.y, Math.min(ent.y, o.y + o.h));
      const dx = ent.x - cx, dy = ent.y - cy;
      const distSq = dx * dx + dy * dy;
      if (distSq < r * r) {
        const dist = Math.sqrt(distSq) || 0.001;
        const overlap = r - dist;
        ent.x += (dx / dist) * overlap;
        ent.y += (dy / dist) * overlap;
      }
    }
  }

  function pointHitsObstacle(x, y) {
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      if (x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h) return true;
    }
    return false;
  }

  // ==================== VFX & ABILITY HELPERS ====================
  function spawnPixels(x, y, color, count = 10, spd = 160, size = 4) {
    if (particles.length > 260) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const s = (0.3 + Math.random() * 0.7) * spd;
      particles.push({
        x, y, vx: Math.cos(ang) * s, vy: Math.sin(ang) * s,
        size, color, life: 0.22 + Math.random() * 0.28, maxLife: 0.5
      });
    }
  }

  function unlockAchievement(id) {
    if (unlockedAchievements.has(id)) return;
    const def = ACHIEVEMENTS.find(a => a.id === id);
    if (!def) return;
    unlockedAchievements.add(id);
    localStorage.setItem('vd_achievements', JSON.stringify(Array.from(unlockedAchievements)));
    AudioFX.achievement();
    const toast = document.getElementById('achToast');
    if (toast) {
      document.getElementById('achToastTitle').textContent = def.title;
      document.getElementById('achToastDesc').textContent = def.desc;
      toast.classList.remove('hidden');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.add('hidden'), 3600);
    }
  }

  function gainXp(amount) {
    if (!player) return;
    player.xp += amount;
    if (player.xp >= player.xpNext) {
      player.xp -= player.xpNext;
      player.level++;
      player.xpNext = Math.round(player.xpNext * 1.38 + 30);
      player.hp = Math.min(player.maxHp, player.hp + 25);
      AudioFX.levelUp();
      slashes.push({ x: player.x, y: player.y, r: 190, ring: true, color: '#facc15', life: 0.42, maxLife: 0.42 });
      spawnLightFlash(player.x, player.y, 200, '#facc15', 0.4);
      spawnText(player.x, player.y - 42, `LEVEL UP! NV ${player.level}`, '#facc15', 11);
      if (player.level >= 5) unlockAchievement('level_5');
      if (!isPaused && isRunning) {
        openUpgradeModal(() => {});
      }
    }
  }

  function spawnLightFlash(x, y, r, color, life = 0.22) {
    if (lightFlashes.length > 30) lightFlashes.shift();
    lightFlashes.push({ x, y, r, color, life, maxLife: life });
  }

  function spawnText(x, y, txt, color = '#ffffff', size = 9) {
    floatingTexts.push({
      x: x + (Math.random() - 0.5) * 20, y, vy: -44,
      txt, color, size, life: 0.8, maxLife: 0.8
    });
  }

  function showWaveBanner(text, duration = 2.6) {
    waveBannerText = text;
    waveBanner = duration;
  }

  function gainUlt(amount) {
    if (!player) return;
    player.ult = Math.min(100, player.ult + amount * runMods.ultMult);
  }

  function spawnSkyLightning(x, y, dmg, color = '#38bdf8', fromPlayer = true) {
    skyStrikes.push({ x, y, color, life: 0.28, maxLife: 0.28 });
    slashes.push({ x, y, r: 80, ring: true, color, life: 0.24, maxLife: 0.24 });
    decals.push({ x, y, r: 34, color, kind: 'scorch', life: 5.0, maxLife: 5.0 });
    spawnLightFlash(x, y, 150, color, 0.28);
    spawnPixels(x, y, color, 14, 210, 4);
    AudioFX.lightning();
    camera.shake = Math.max(camera.shake, 7);

    if (fromPlayer) {
      enemies.forEach(e => {
        if (Math.hypot(e.x - x, e.y - y) <= 86 + e.radius) damageEnemy(e, dmg, color);
      });
    } else if (player && Math.hypot(player.x - x, player.y - y) <= 78) {
      damagePlayer(dmg);
    }
  }

  function spawnExplosion(x, y, radius, dmg, color = '#f97316') {
    slashes.push({ x, y, r: radius, ring: true, color, life: 0.28, maxLife: 0.28 });
    spawnLightFlash(x, y, radius * 1.45, color, 0.24);
    spawnPixels(x, y, color, 16, 230, 5);
    decals.push({ x, y, r: radius * 0.45, color, kind: 'scorch', life: 4.5, maxLife: 4.5 });
    AudioFX.explode();
    camera.shake = Math.max(camera.shake, 6);
    enemies.forEach(e => {
      if (Math.hypot(e.x - x, e.y - y) <= radius + e.radius) damageEnemy(e, dmg, color);
    });
  }

  function spawnHomingMissiles(count, dmg, color = '#f97316') {
    for (let i = 0; i < count; i++) {
      const spreadA = player.angle + (i - (count - 1) / 2) * 0.34;
      projectiles.push({
        from: 'player', kind: 'missile',
        x: player.x + Math.cos(spreadA) * 20, y: player.y + Math.sin(spreadA) * 20,
        vx: Math.cos(spreadA) * 440, vy: Math.sin(spreadA) * 440,
        speed: 500, r: 7, dmg, color, explosive: 76, life: 2.4
      });
    }
  }

  function spawnOrbitals(count, radius, dmg, color, duration = 6.5, shape = 'orb') {
    for (let i = 0; i < count; i++) {
      orbitals.push({
        angle: (Math.PI * 2 * i) / count,
        radius, speed: 4.2, dmg, color, shape,
        life: duration, hitCd: 0
      });
    }
  }

  function spawnClones(count, heroId, duration = 8.0, color = '#10b981') {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count;
      clones.push({
        heroId, color,
        x: player.x + Math.cos(a) * 65,
        y: player.y + Math.sin(a) * 65,
        cdAtk: 0.25 + i * 0.15,
        life: duration,
        facingLeft: false
      });
    }
  }

  function spawnTsunami(ang, dmg, color = '#06b6d4') {
    waves.push({
      x: player.x + Math.cos(ang) * 35,
      y: player.y + Math.sin(ang) * 35,
      vx: Math.cos(ang) * 460,
      vy: Math.sin(ang) * 460,
      ang, width: 140, dmg, color,
      hitSet: new Set(),
      life: 1.05, maxLife: 1.05
    });
    AudioFX.skill();
    camera.shake = Math.max(camera.shake, 7);
  }

  // ==================== DAMAGE & COMBAT ====================
  function damageEnemy(e, rawDmg, hitColor = '#10b981') {
    if (!e || e.hp <= 0) return;
    const giantMult = player && player.giantTimer > 0 ? 1.75 : 1;
    const berserkMult = player && player.berserkTimer > 0 ? 1.35 : 1;
    const critChance = (player ? player.def.crit : 0.15) + runMods.critBonus + (player && (player.buffTimer > 0 || player.berserkTimer > 0) ? 0.2 : 0);
    const overdriveMult = player && player.overdriveTimer > 0 ? 2.0 : 1;
    const isCrit = Math.random() < critChance;
    const val = Math.round(rawDmg * runMods.dmgMult * devState.dmgMult * giantMult * berserkMult * overdriveMult * (isCrit ? 1.85 : 1));

    e.hp -= val;
    e.hitFlash = 0.12;
    AudioFX.hit();
    if (val > 0) {
      spawnText(e.x, e.y - e.radius, isCrit ? `${val}!` : `${val}`, isCrit ? '#facc15' : '#ffffff', isCrit ? 11 : 8);
    }
    spawnPixels(e.x, e.y, e.isBoss ? '#facc15' : hitColor, 6, 130, 4);
    slashes.push({ x: e.x, y: e.y, r: e.radius + 14, ring: true, color: isCrit ? '#facc15' : hitColor, life: 0.13, maxLife: 0.13 });
    if (isCrit) spawnLightFlash(e.x, e.y, 72, '#facc15', 0.16);
    combo++;
    if (combo > bestCombo) bestCombo = combo;
    if (combo >= 25) unlockAchievement('combo_s');
    comboTimer = 3.2;
    const comboMult = combo >= 30 ? 1.35 : (combo >= 15 ? 1.2 : (combo >= 6 ? 1.1 : 1));
    gainUlt((e.isBoss ? 1.4 : 2.8) * comboMult);

    const ls = runMods.lifesteal + (player && player.berserkTimer > 0 ? 0.12 : 0);
    if (player && ls > 0) {
      player.hp = Math.min(player.maxHp, player.hp + val * ls);
    }

    if (e.type === 'doom' && e.hp > 0) {
      const ratio = e.hp / e.maxHp;
      if (ratio < 0.66 && e.phase === 1) {
        e.phase = 2;
        showWaveBanner('DESTINO FASE 2: LEGIÃO DE LATVÉRIA!');
        AudioFX.bossWarn();
        spawnLightFlash(e.x, e.y, 220, '#10b981', 0.45);
        for (let i = 0; i < 4; i++) {
          spawnEnemy('doombot', e.x + Math.cos(i * 1.57) * 140, e.y + Math.sin(i * 1.57) * 140);
        }
      } else if (ratio < 0.33 && e.phase === 2) {
        e.phase = 3;
        showWaveBanner('DESTINO FASE 3: DEUS IMPERADOR!');
        AudioFX.ult();
        spawnLightFlash(e.x, e.y, 260, '#facc15', 0.55);
        e.speed *= 1.25;
      }
    }

    if (e.hp <= 0) {
      const diffCfg = DIFFICULTIES[selectedDifficulty] || DIFFICULTIES.normal;
      kills++;
      streakCount++;
      streakTimer = 2.4;
      if (streakCount === 3) { spawnText(player.x, player.y - 52, 'TRIPLE KILL!', '#38bdf8', 10); AudioFX.killStreak(); }
      else if (streakCount === 6) { spawnText(player.x, player.y - 52, 'MEGA KILL!', '#facc15', 11); gainUlt(10); AudioFX.killStreak(); }
      else if (streakCount === 10) { showWaveBanner('AVENGERS LEVEL THREAT! (+20% ULT)', 1.8); gainUlt(20); AudioFX.killStreak(); }
      score += Math.round((e.score || 60) * diffCfg.scoreMult);
      // Award Multiverse Shards for Stark Lab!
      const shardGain = e.isBoss ? 45 : 3;
      starkShards += shardGain;
      localStorage.setItem('vd_stark_shards', String(starkShards));
      if (kills >= 25) unlockAchievement('first_blood');
      if (e.isBoss) unlockAchievement('boss_slayer');
      spawnPixels(e.x, e.y, e.isBoss ? '#facc15' : '#10b981', e.isBoss ? 36 : 16, 240, 6);
      spawnLightFlash(e.x, e.y, e.isBoss ? 190 : 95, e.isBoss ? '#facc15' : '#10b981', e.isBoss ? 0.42 : 0.22);
      decals.push({ x: e.x, y: e.y, r: e.isBoss ? 48 : 22, color: e.isBoss ? '#facc15' : '#10b981', kind: 'scorch', life: 6, maxLife: 6 });
      AudioFX.explode();
      camera.shake = Math.max(camera.shake, e.isBoss ? 16 : 5);
      if (e.isBoss) hitStopTimer = 0.055;

      // Always drop XP gem + chance for HP/Ult orb
      pickups.push({ x: e.x + (Math.random() - 0.5) * 18, y: e.y + (Math.random() - 0.5) * 18, kind: 'xp', val: e.isBoss ? 90 : 22, life: 18 });
      if (Math.random() < (e.isBoss ? 1 : 0.22)) {
        pickups.push({ x: e.x, y: e.y, kind: Math.random() < 0.65 ? 'hp' : 'ult', life: 14 });
      }
    }
  }

  function damagePlayer(amount) {
    if (!player || player.invuln > 0 || player.hp <= 0 || devState.godMode || player.downed) return;
    let dmg = Math.round(amount * (player.giantTimer > 0 ? 0.5 : 1));
    if (player.shield > 0) {
      const absorbed = Math.min(player.shield, dmg);
      player.shield -= absorbed;
      dmg -= absorbed;
    }
    if (dmg > 0) {
      player.hp = Math.max(0, player.hp - dmg);
      player.hitFlash = 0.16;
      AudioFX.hurt();
      spawnText(player.x, player.y - 26, `-${dmg}`, '#ef4444', 9);
      camera.shake = Math.max(camera.shake, 7);
    } else {
      spawnText(player.x, player.y - 26, 'BLOQ', '#38bdf8', 8);
    }
    if (player.hp <= 0) {
      if (SquadNet.isHost() && remotePlayers.size > 0) {
        player.downed = true;
        player.reviveProg = 0;
        spawnText(player.x, player.y - 36, 'CAÍDO!', '#ef4444', 11);
        checkSquadWipe();
      } else if (!SquadNet.isClient()) {
        endGame(false);
      }
    }
  }

  function damageRemotePlayer(rp, amount) {
    if (!rp || rp.downed || rp.hp <= 0) return;
    rp.hp = Math.max(0, rp.hp - Math.round(amount));
    rp.hitFlash = 0.16;
    if (rp.hp <= 0) {
      rp.downed = true;
      rp.reviveProg = 0;
      spawnText(rp.x, rp.y - 36, `${rp.name} CAÍDO!`, '#ef4444', 9);
      checkSquadWipe();
    }
  }

  function checkSquadWipe() {
    if (!SquadNet.isHost()) return;
    const hostAlive = player && !player.downed && player.hp > 0;
    let anyRemoteAlive = false;
    remotePlayers.forEach(rp => { if (!rp.downed && rp.hp > 0) anyRemoteAlive = true; });
    if (!hostAlive && !anyRemoteAlive) {
      endGame(false);
    }
  }

  // ==================== UNIQUE BASIC ATTACKS ====================
  function fireBasicAttack() {
    if (!player || player.cdAtk > 0) return;
    const def = player.def;
    const speedFactor = player.berserkTimer > 0 ? 0.5 : 1;
    player.cdAtk = def.cdAtk * runMods.cdMult * speedFactor;
    const ang = player.angle;
    const atkType = def.atkType || (def.range <= 140 ? 'melee' : 'ranged');

    // Attack body lunge / recoil animation + weapon flash!
    player.atkAnim = 0.16;
    player.atkAnimDir = ang;
    player.atkSwingSign = -(player.atkSwingSign || 1);
    spawnLightFlash(player.x + Math.cos(ang) * 26, player.y + Math.sin(ang) * 26, 46, def.color, 0.1);
    spawnPixels(player.x + Math.cos(ang) * 24, player.y + Math.sin(ang) * 24, def.color, 3, 120, 3);

    if (atkType === 'chainMelee' || atkType === 'clawMelee' || atkType === 'heavyMelee' || atkType === 'melee') {
      AudioFX.slash();
      const rangeBoost = player.giantTimer > 0 ? 1.7 : (player.berserkTimer > 0 ? 1.35 : 1);
      slashes.push({
        x: player.x + Math.cos(ang) * 42,
        y: player.y + Math.sin(ang) * 42,
        r: def.range * 0.76 * rangeBoost,
        ang,
        claw: atkType === 'clawMelee',
        color: player.berserkTimer > 0 ? '#ef4444' : def.color,
        life: 0.18, maxLife: 0.18
      });

      const hitEnemies = [];
      enemies.forEach(e => {
        const dx = e.x - player.x, dy = e.y - player.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= def.range * rangeBoost + e.radius) {
          const ea = Math.atan2(dy, dx);
          let diff = Math.abs(ea - ang);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff < 1.25) {
            damageEnemy(e, def.dmg, def.color);
            hitEnemies.push(e);
            if (atkType === 'heavyMelee' || player.giantTimer > 0) {
              e.x += Math.cos(ea) * 36;
              e.y += Math.sin(ea) * 36;
              resolveCollisions(e);
            }
          }
        }
      });

      if (atkType === 'chainMelee' && hitEnemies.length > 0) {
        const origin = hitEnemies[0];
        let jumps = 0;
        enemies.forEach(other => {
          if (other !== origin && other.hp > 0 && jumps < 2 && Math.hypot(other.x - origin.x, other.y - origin.y) < 200) {
            jumps++;
            lightningArcs.push({ x1: origin.x, y1: origin.y, x2: other.x, y2: other.y, color: '#38bdf8', life: 0.18, maxLife: 0.18 });
            damageEnemy(other, def.dmg * 0.58, '#38bdf8');
          }
        });
      }
    } else if (atkType === 'elasticWhip') {
      // Mr. Fantastic real stretching elastic arm with giant fist!
      AudioFX.slash();
      elasticArms.push({
        ang,
        maxLen: def.range,
        fistSize: 15,
        bend: (Math.random() - 0.5) * 34,
        life: 0.24,
        maxLife: 0.24
      });
      const ex = player.x + Math.cos(ang) * def.range;
      const ey = player.y + Math.sin(ang) * def.range;
      slashes.push({ x: ex, y: ey, r: 30, ring: true, color: '#38bdf8', life: 0.15, maxLife: 0.15 });
      enemies.forEach(e => {
        if (distPointToSegment(e.x, e.y, player.x, player.y, ex, ey) <= e.radius + 18) {
          damageEnemy(e, def.dmg, '#38bdf8');
          e.x += Math.cos(ang) * 24;
          e.y += Math.sin(ang) * 24;
          resolveCollisions(e);
        }
      });
    } else if (atkType === 'forcePushWave') {
      // Invisible Woman translucent pushing force wave!
      AudioFX.shoot();
      projectiles.push({
        from: 'player', kind: 'forceWave',
        x: player.x + Math.cos(ang) * 22, y: player.y + Math.sin(ang) * 22,
        vx: Math.cos(ang) * 640, vy: Math.sin(ang) * 640,
        r: 18, dmg: def.dmg, color: '#7dd3fc', knockback: 55, pierce: 2, hitSet: new Set(), life: 0.55
      });
    } else if (atkType === 'flameStream') {
      // Human Torch rapid twin fireballs + flame sparks!
      AudioFX.shoot();
      for (let f = -1; f <= 1; f += 2) {
        const a = ang + f * 0.07;
        projectiles.push({
          from: 'player', kind: 'flame',
          x: player.x + Math.cos(a) * 18, y: player.y + Math.sin(a) * 18,
          vx: Math.cos(a) * 680, vy: Math.sin(a) * 680,
          r: 8, dmg: def.dmg * 0.65, color: '#f97316', explosive: 48, pierce: 0, life: 0.52
        });
      }
    } else if (atkType === 'ringStrike') {
      // Shang-Chi golden Ten Rings projectile!
      AudioFX.shoot();
      projectiles.push({
        from: 'player', kind: 'ringShot',
        x: player.x + Math.cos(ang) * 20, y: player.y + Math.sin(ang) * 20,
        vx: Math.cos(ang) * 740, vy: Math.sin(ang) * 740,
        r: 11, dmg: def.dmg, color: '#facc15', pierce: 2, hitSet: new Set(), life: 0.52
      });
    } else if (atkType === 'pymDisc') {
      // Ant-Man growing Pym Particle disc!
      AudioFX.shoot();
      projectiles.push({
        from: 'player', kind: 'pymDisc',
        x: player.x + Math.cos(ang) * 20, y: player.y + Math.sin(ang) * 20,
        vx: Math.cos(ang) * 580, vy: Math.sin(ang) * 580,
        r: 7, maxR: 22, dmg: def.dmg, color: '#ef4444', explosive: 64, pierce: 0, life: 0.65
      });
    } else if (atkType === 'daggerThrow') {
      // Loki twin emerald daggers in a crisp V!
      AudioFX.shoot();
      [-0.1, 0.1].forEach(off => {
        const a = ang + off;
        projectiles.push({
          from: 'player', kind: 'dagger',
          x: player.x + Math.cos(a) * 18, y: player.y + Math.sin(a) * 18,
          vx: Math.cos(a) * 760, vy: Math.sin(a) * 760,
          r: 7, dmg: def.dmg * 0.64, color: '#10b981', pierce: 1, hitSet: new Set(), life: 0.55
        });
      });
    } else if (atkType === 'metalShard') {
      // Magneto spinning metallic shard with purple magnetic aura!
      AudioFX.shoot();
      projectiles.push({
        from: 'player', kind: 'shard',
        x: player.x + Math.cos(ang) * 20, y: player.y + Math.sin(ang) * 20,
        vx: Math.cos(ang) * 780, vy: Math.sin(ang) * 780,
        r: 9, dmg: def.dmg, color: '#c084fc', pierce: 3, hitSet: new Set(), life: 0.6
      });
    } else if (atkType === 'tridentThrust') {
      // Namor golden spear thrust + turquoise water jet!
      AudioFX.slash();
      const ex = player.x + Math.cos(ang) * 165, ey = player.y + Math.sin(ang) * 165;
      beams.push({ x1: player.x, y1: player.y, x2: ex, y2: ey, color: '#facc15', width: 8, life: 0.15, maxLife: 0.15 });
      projectiles.push({
        from: 'player', kind: 'waterJet',
        x: player.x + Math.cos(ang) * 35, y: player.y + Math.sin(ang) * 35,
        vx: Math.cos(ang) * 690, vy: Math.sin(ang) * 690,
        r: 11, dmg: def.dmg * 0.7, color: '#22d3ee', pierce: 2, hitSet: new Set(), life: 0.35
      });
      enemies.forEach(e => {
        if (distPointToSegment(e.x, e.y, player.x, player.y, ex, ey) <= e.radius + 16) damageEnemy(e, def.dmg * 0.75, '#facc15');
      });
    } else if (atkType === 'phaseMelee') {
      // Ghost quantum phase strike with red/cyan glitch distortion!
      AudioFX.slash();
      slashes.push({ x: player.x + Math.cos(ang) * 38, y: player.y + Math.sin(ang) * 38, r: 78, ang, color: '#ef4444', life: 0.16, maxLife: 0.16 });
      slashes.push({ x: player.x + Math.cos(ang) * 44, y: player.y + Math.sin(ang) * 44, r: 72, ang, color: '#38bdf8', life: 0.14, maxLife: 0.14 });
      afterimages.push({ sprite: SPRITES[def.id], x: player.x + Math.cos(ang) * 14, y: player.y + Math.sin(ang) * 14, facingLeft: player.facingLeft, color: '#38bdf8', life: 0.18 });
      enemies.forEach(e => {
        const dx = e.x - player.x, dy = e.y - player.y;
        if (Math.hypot(dx, dy) <= def.range + e.radius) {
          let diff = Math.abs(Math.atan2(dy, dx) - ang);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff < 1.3) damageEnemy(e, def.dmg, '#38bdf8');
        }
      });
    } else if (atkType === 'repulsorBlast') {
      // Iron Man Concussive Blue Repulsor Blast with hand ring flash & knockback!
      AudioFX.shoot();
      slashes.push({ x: player.x + Math.cos(ang) * 24, y: player.y + Math.sin(ang) * 24, r: 24, ring: true, color: '#38bdf8', life: 0.12, maxLife: 0.12 });
      projectiles.push({
        from: 'player', kind: 'repulsor',
        x: player.x + Math.cos(ang) * 22, y: player.y + Math.sin(ang) * 22,
        vx: Math.cos(ang) * 790, vy: Math.sin(ang) * 790,
        r: 9, dmg: def.dmg, color: '#38bdf8', knockback: 38, explosive: 42, pierce: 0, life: 0.56
      });
    } else if (atkType === 'trickArrow') {
      // Hawkeye Drawn Piercing Arrow!
      AudioFX.shoot();
      projectiles.push({
        from: 'player', kind: 'arrow',
        x: player.x + Math.cos(ang) * 20, y: player.y + Math.sin(ang) * 20,
        vx: Math.cos(ang) * 840, vy: Math.sin(ang) * 840,
        r: 8, dmg: def.dmg, color: '#a855f7', pierce: 3, hitSet: new Set(), life: 0.62
      });
    } else if (atkType === 'widowBite') {
      // Black Widow Electric Stinger Pulses (micro-slow!)
      AudioFX.shoot();
      [-1, 1].forEach(side => {
        const pxOff = -Math.sin(ang) * 9 * side, pyOff = Math.cos(ang) * 9 * side;
        projectiles.push({
          from: 'player', kind: 'stinger',
          x: player.x + Math.cos(ang) * 18 + pxOff, y: player.y + Math.sin(ang) * 18 + pyOff,
          vx: Math.cos(ang) * 760, vy: Math.sin(ang) * 760,
          r: 6, dmg: def.dmg * 0.62, color: '#38bdf8', slow: 0.9, pierce: 0, life: 0.48
        });
      });
    } else if (atkType === 'minigunBurst') {
      // War Machine 3-Round Shoulder Minigun Tracer Burst!
      AudioFX.shoot();
      for (let b = -1; b <= 1; b++) {
        const a = ang + b * 0.09 + (Math.random() - 0.5) * 0.04;
        projectiles.push({
          from: 'player', kind: 'tracer',
          x: player.x + Math.cos(a) * 20, y: player.y + Math.sin(a) * 20,
          vx: Math.cos(a) * 830, vy: Math.sin(a) * 830,
          r: 4.5, dmg: def.dmg * 0.56, color: '#facc15', pierce: 0, life: 0.5
        });
      }
    } else if (atkType === 'elementBlasters') {
      // Star-Lord Alternating Fire (explosive) & Ice (freezing) Dual Blasters!
      AudioFX.shoot();
      player.elemToggle = !player.elemToggle;
      const isIce = player.elemToggle;
      [-1, 1].forEach(side => {
        const pxOff = -Math.sin(ang) * 10 * side, pyOff = Math.cos(ang) * 10 * side;
        projectiles.push({
          from: 'player', kind: isIce ? 'iceBolt' : 'flame',
          x: player.x + Math.cos(ang) * 18 + pxOff, y: player.y + Math.sin(ang) * 18 + pyOff,
          vx: Math.cos(ang) * 740, vy: Math.sin(ang) * 740,
          r: 7, dmg: def.dmg * 0.64, color: isIce ? '#38bdf8' : '#f97316',
          slow: isIce ? 2.2 : 0, explosive: isIce ? 0 : 44, pierce: 0, life: 0.52
        });
      });
    } else if (atkType === 'plasmaCannon') {
      // Rocket Heavy Plasma Orb + Recoil Kick!
      AudioFX.explode();
      projectiles.push({
        from: 'player', kind: 'plasmaOrb',
        x: player.x + Math.cos(ang) * 24, y: player.y + Math.sin(ang) * 24,
        vx: Math.cos(ang) * 620, vy: Math.sin(ang) * 620,
        r: 12, dmg: def.dmg, color: '#38bdf8', explosive: 72, pierce: 0, life: 0.65
      });
      player.x -= Math.cos(ang) * 10; player.y -= Math.sin(ang) * 10;
      resolveCollisions(player);
    } else if (atkType === 'dragonfang') {
      // Valkyrie Wide Sword Slash + Forward Crescent Energy Wave!
      AudioFX.slash();
      slashes.push({ x: player.x + Math.cos(ang) * 42, y: player.y + Math.sin(ang) * 42, r: 95, ang, color: '#e2e8f0', life: 0.19, maxLife: 0.19 });
      projectiles.push({
        from: 'player', kind: 'forceWave',
        x: player.x + Math.cos(ang) * 32, y: player.y + Math.sin(ang) * 32,
        vx: Math.cos(ang) * 680, vy: Math.sin(ang) * 680,
        r: 16, dmg: def.dmg * 0.65, color: '#38bdf8', pierce: 2, hitSet: new Set(), life: 0.34
      });
      enemies.forEach(e => {
        const dx = e.x - player.x, dy = e.y - player.y;
        if (Math.hypot(dx, dy) <= 105 + e.radius) {
          let diff = Math.abs(Math.atan2(dy, dx) - ang);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff < 1.3) damageEnemy(e, def.dmg * 0.72, '#e2e8f0');
        }
      });
    } else if (atkType === 'shieldRicochetBasic') {
      // Sam Wilson Basic Attack: Throws Vibranium Shield (1.75s CD), ricochets 2-3 times to nearest unhit enemy, then disappears!
      AudioFX.skill();
      const maxBounces = Math.random() < 0.5 ? 2 : 3;
      projectiles.push({
        from: 'player',
        kind: 'samBasicShield',
        shape: 'shield',
        x: player.x + Math.cos(ang) * 22,
        y: player.y + Math.sin(ang) * 22,
        vx: Math.cos(ang) * 760,
        vy: Math.sin(ang) * 760,
        r: 15,
        dmg: def.dmg,
        color: '#38bdf8',
        bouncesLeft: maxBounces,
        hitSet: new Set(),
        life: 1.5
      });
    } else if (atkType === 'shieldPistol') {
      // John Walker: close shield bash + tactical pistol round!
      AudioFX.shoot();
      slashes.push({ x: player.x + Math.cos(ang) * 34, y: player.y + Math.sin(ang) * 34, r: 62, ang, color: '#dc2626', life: 0.14, maxLife: 0.14 });
      enemies.forEach(e => {
        if (Math.hypot(e.x - player.x, e.y - player.y) <= 82 + e.radius) {
          damageEnemy(e, def.dmg * 0.65, '#dc2626');
          const pa = Math.atan2(e.y - player.y, e.x - player.x);
          e.x += Math.cos(pa) * 28; e.y += Math.sin(pa) * 28;
          resolveCollisions(e);
        }
      });
      projectiles.push({
        from: 'player', x: player.x + Math.cos(ang) * 20, y: player.y + Math.sin(ang) * 20,
        vx: Math.cos(ang) * 780, vy: Math.sin(ang) * 780,
        r: 6, dmg: def.dmg * 0.85, color: '#facc15', pierce: 0, life: 0.48
      });
    } else if (atkType === 'twinShot') {
      AudioFX.shoot();
      const perpX = -Math.sin(ang) * 10, perpY = Math.cos(ang) * 10;
      [-1, 1].forEach(side => {
        projectiles.push({
          from: 'player',
          x: player.x + Math.cos(ang) * 18 + perpX * side,
          y: player.y + Math.sin(ang) * 18 + perpY * side,
          vx: Math.cos(ang) * 750, vy: Math.sin(ang) * 750,
          r: 5.5, dmg: def.dmg * 0.62, color: def.color, pierce: 0, life: def.range / 750 + 0.12
        });
      });
    } else if (atkType === 'beamShot') {
      AudioFX.shoot();
      const ex = player.x + Math.cos(ang) * def.range;
      const ey = player.y + Math.sin(ang) * def.range;
      beams.push({ x1: player.x, y1: player.y, x2: ex, y2: ey, color: def.color, width: 7, life: 0.14, maxLife: 0.14 });
      enemies.forEach(e => {
        if (distPointToSegment(e.x, e.y, player.x, player.y, ex, ey) <= e.radius + 10) damageEnemy(e, def.dmg, def.color);
      });
    } else if (atkType === 'webShot') {
      AudioFX.shoot();
      projectiles.push({
        from: 'player', kind: 'web',
        x: player.x + Math.cos(ang) * 20, y: player.y + Math.sin(ang) * 20,
        vx: Math.cos(ang) * 720, vy: Math.sin(ang) * 720,
        r: 7, dmg: def.dmg, color: '#f8fafc', slow: 2.2, pierce: 0, life: 0.55
      });
    } else if (atkType === 'explosiveShot') {
      AudioFX.shoot();
      projectiles.push({
        from: 'player', kind: def.id === 'gambit' ? 'card' : 'orb',
        x: player.x + Math.cos(ang) * 20, y: player.y + Math.sin(ang) * 20,
        vx: Math.cos(ang) * 660, vy: Math.sin(ang) * 660,
        r: 7, dmg: def.dmg, color: def.color, explosive: 58, pierce: 0, life: def.range / 660 + 0.1
      });
    } else if (atkType === 'pierceLine') {
      AudioFX.shoot();
      projectiles.push({
        from: 'player',
        x: player.x + Math.cos(ang) * 20, y: player.y + Math.sin(ang) * 20,
        vx: Math.cos(ang) * 730, vy: Math.sin(ang) * 730,
        r: 8, dmg: def.dmg, color: def.color, pierce: 2, hitSet: new Set(), life: def.range / 730 + 0.15
      });
    } else {
      AudioFX.shoot();
      projectiles.push({
        from: 'player',
        x: player.x + Math.cos(ang) * 20, y: player.y + Math.sin(ang) * 20,
        vx: Math.cos(ang) * 680, vy: Math.sin(ang) * 680,
        r: 7, dmg: def.dmg, color: def.color, pierce: 0, life: def.range / 680 + 0.15
      });
    }
  }

  // ==================== UNIQUE SKILL Q ====================
  function triggerSkillQ() {
    if (!player || player.cdQ > 0) return;
    const def = player.def;
    player.cdQ = def.qCd * runMods.cdMult;
    const ang = player.angle;
    AudioFX.skill();

    if (def.qType === 'boomerang' || def.qType === 'ricochetShield') {
      const shape = def.id === 'johnwalker' ? 'usShield'
        : (def.id === 'sam' || def.id === 'redguardian' ? 'shield'
          : (def.id === 'thor' ? 'axe' : (def.id === 'steve' ? 'hammer' : 'ring')));
      projectiles.push({
        from: 'player',
        kind: def.qType === 'ricochetShield' ? 'ricochet' : 'boomerang',
        shape,
        x: player.x + Math.cos(ang) * 22, y: player.y + Math.sin(ang) * 22,
        vx: Math.cos(ang) * 740, vy: Math.sin(ang) * 740,
        r: 16, dmg: def.dmg * 1.85, color: def.color,
        pierce: 99, bouncesLeft: 5, returning: false, outTime: 0.46,
        hitSet: new Set(), life: 2.0
      });
      spawnLightFlash(player.x + Math.cos(ang) * 26, player.y + Math.sin(ang) * 26, 85, def.color, 0.2);
    } else if (def.qType === 'elasticSlap') {
      // Mr. Fantastic double sweeping stretched arms with giant fists!
      [-0.55, 0, 0.55].forEach((off, idx) => {
        setTimeout(() => {
          if (!isRunning || isPaused) return;
          const a = ang + off;
          elasticArms.push({ ang: a, maxLen: 295, fistSize: 22, bend: off * 60, life: 0.28, maxLife: 0.28 });
          const ex = player.x + Math.cos(a) * 295, ey = player.y + Math.sin(a) * 295;
          enemies.forEach(e => {
            if (distPointToSegment(e.x, e.y, player.x, player.y, ex, ey) <= e.radius + 26) {
              damageEnemy(e, def.dmg * 1.45, '#38bdf8');
              e.x += Math.cos(a) * 42; e.y += Math.sin(a) * 42;
              resolveCollisions(e);
            }
          });
        }, idx * 75);
      });
    } else if (def.qType === 'orbitals') {
      const count = def.id === 'shangchi' ? 6 : 4;
      spawnOrbitals(count, 88, def.dmg * 0.9, def.color, 6.0, def.id === 'shangchi' ? 'ring' : 'mandala');
      spawnText(player.x, player.y - 34, def.id === 'shangchi' ? 'DEZ ANÉIS!' : 'MANDALAS!', def.color, 9);
    } else if (def.qType === 'clusterRock') {
      projectiles.push({
        from: 'player', kind: 'cluster',
        x: player.x + Math.cos(ang) * 24, y: player.y + Math.sin(ang) * 24,
        vx: Math.cos(ang) * 600, vy: Math.sin(ang) * 600,
        r: 18, dmg: def.dmg * 2.1, color: '#ea580c', pierce: 0, life: 0.85
      });
    } else if (def.qType === 'shockCone') {
      slashes.push({ x: player.x + Math.cos(ang) * 70, y: player.y + Math.sin(ang) * 70, r: 140, ang, color: '#cbd5e1', life: 0.26, maxLife: 0.26 });
      camera.shake = Math.max(camera.shake, 9);
      enemies.forEach(e => {
        const dx = e.x - player.x, dy = e.y - player.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 200 + e.radius) {
          const ea = Math.atan2(dy, dx);
          let diff = Math.abs(ea - ang);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff < 0.9) {
            damageEnemy(e, def.dmg * 2.3, '#cbd5e1');
            e.x += Math.cos(ea) * 90; e.y += Math.sin(ea) * 90;
            resolveCollisions(e);
          }
        }
      });
    } else if (def.qType === 'chainBlast') {
      // Jumps between up to 5 enemies!
      const sorted = enemies.slice().sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y)).slice(0, 5);
      let prevX = player.x, prevY = player.y;
      sorted.forEach(e => {
        if (Math.hypot(e.x - prevX, e.y - prevY) < 380) {
          lightningArcs.push({ x1: prevX, y1: prevY, x2: e.x, y2: e.y, color: '#38bdf8', life: 0.28, maxLife: 0.28 });
          damageEnemy(e, def.dmg * 1.9, '#38bdf8');
          e.slowTimer = Math.max(e.slowTimer || 0, 1.8);
          prevX = e.x; prevY = e.y;
        }
      });
    } else if (def.qType === 'twinBeams') {
      const perpX = -Math.sin(ang) * 14, perpY = Math.cos(ang) * 14;
      [-1, 1].forEach(side => {
        const sx = player.x + perpX * side, sy = player.y + perpY * side;
        const ex = sx + Math.cos(ang) * 440, ey = sy + Math.sin(ang) * 440;
        beams.push({ x1: sx, y1: sy, x2: ex, y2: ey, color: def.color, width: 12, life: 0.22, maxLife: 0.22 });
        enemies.forEach(e => {
          if (distPointToSegment(e.x, e.y, sx, sy, ex, ey) <= e.radius + 14) damageEnemy(e, def.dmg * 1.4, def.color);
        });
      });
    } else if (def.qType === 'phaseDash') {
      // Ghost Intangible Quantum Phase Dash!
      const dist = 250, sx = player.x, sy = player.y;
      player.invuln = 0.55;
      for (let i = 1; i <= 6; i++) {
        afterimages.push({
          sprite: SPRITES[def.id], x: sx + Math.cos(ang) * (dist * i / 6), y: sy + Math.sin(ang) * (dist * i / 6),
          facingLeft: player.facingLeft, color: i % 2 === 0 ? '#ef4444' : '#38bdf8', life: 0.34
        });
      }
      player.x += Math.cos(ang) * dist; player.y += Math.sin(ang) * dist;
      resolveCollisions(player);
      spawnText(player.x, player.y - 30, 'FASE!', '#38bdf8', 9);
      enemies.forEach(e => {
        if (distPointToSegment(e.x, e.y, sx, sy, player.x, player.y) <= e.radius + 36) {
          damageEnemy(e, def.dmg * 2.5, '#ef4444');
        }
      });
    } else if (def.qType === 'katanaDash') {
      const dist = 225, sx = player.x, sy = player.y;
      player.invuln = 0.38;
      for (let i = 1; i <= 5; i++) {
        afterimages.push({
          sprite: SPRITES[def.id], x: sx + Math.cos(ang) * (dist * i / 5), y: sy + Math.sin(ang) * (dist * i / 5),
          facingLeft: player.facingLeft, color: def.color, life: 0.28
        });
      }
      player.x += Math.cos(ang) * dist; player.y += Math.sin(ang) * dist;
      resolveCollisions(player);
      beams.push({ x1: sx, y1: sy, x2: player.x, y2: player.y, color: def.color, width: 14, life: 0.22, maxLife: 0.22 });
      // Giant X-Slash visual on destination for Wolverine / Deadpool!
      if (def.id === 'wolverine' || def.id === 'deadpool') {
        beams.push({ x1: player.x - 42, y1: player.y - 42, x2: player.x + 42, y2: player.y + 42, color: def.color, width: 10, life: 0.24, maxLife: 0.24 });
        beams.push({ x1: player.x + 42, y1: player.y - 42, x2: player.x - 42, y2: player.y + 42, color: '#ffffff', width: 8, life: 0.24, maxLife: 0.24 });
        spawnText(player.x, player.y - 34, def.id === 'deadpool' ? 'SLASH!' : 'SNIKT!', def.color, 9);
      }
      enemies.forEach(e => {
        if (distPointToSegment(e.x, e.y, sx, sy, player.x, player.y) <= e.radius + 34) damageEnemy(e, def.dmg * 2.4, def.color);
      });
    } else if (def.qType === 'teleportStrike') {
      let target = null, bestD = Infinity;
      enemies.forEach(e => {
        const d = Math.hypot(e.x - player.x, e.y - player.y);
        if (d < bestD && d < 540) { bestD = d; target = e; }
      });
      spawnPixels(player.x, player.y, '#c084fc', 18, 170, 5);
      spawnText(player.x, player.y - 26, 'BAMF!', '#c084fc', 10);
      if (target) {
        player.x = target.x - Math.cos(player.angle) * 30;
        player.y = target.y - Math.sin(player.angle) * 30;
        resolveCollisions(player);
        player.invuln = 0.35;
        spawnPixels(player.x, player.y, '#a855f7', 18, 190, 5);
        slashes.push({ x: target.x, y: target.y, r: 75, ang: 0, claw: true, color: '#c084fc', life: 0.24, maxLife: 0.24 });
        damageEnemy(target, def.dmg * 2.9, '#c084fc');
      } else {
        player.x += Math.cos(ang) * 190; player.y += Math.sin(ang) * 190;
        resolveCollisions(player);
      }
    } else if (def.qType === 'webSnare') {
      for (let i = -2; i <= 2; i++) {
        const a = ang + i * 0.18;
        projectiles.push({
          from: 'player', kind: 'web',
          x: player.x + Math.cos(a) * 18, y: player.y + Math.sin(a) * 18,
          vx: Math.cos(a) * 660, vy: Math.sin(a) * 660,
          r: 10, dmg: def.dmg * 1.15, color: '#f8fafc', slow: 3.8, pierce: 2, hitSet: new Set(), life: 0.72
        });
      }
    } else if (def.qType === 'flameTornado') {
      for (let i = -2; i <= 2; i++) {
        const a = ang + i * 0.19;
        projectiles.push({
          from: 'player', kind: 'flame',
          x: player.x + Math.cos(a) * 18, y: player.y + Math.sin(a) * 18,
          vx: Math.cos(a) * 650, vy: Math.sin(a) * 650,
          r: 10, dmg: def.dmg * 1.35, color: '#f97316', explosive: 68, leaveFire: true, pierce: 0, life: 0.78
        });
      }
    } else if (def.qType === 'explosiveArrows') {
      for (let i = -2; i <= 2; i++) {
        const a = ang + i * 0.15;
        projectiles.push({
          from: 'player', kind: 'arrow',
          x: player.x + Math.cos(a) * 18, y: player.y + Math.sin(a) * 18,
          vx: Math.cos(a) * 760, vy: Math.sin(a) * 760,
          r: 9, dmg: def.dmg * 1.3, color: '#ef4444', explosive: 68, pierce: 0, life: 0.78
        });
      }
    } else if (def.qType === 'plantMines') {
      for (let i = 0; i < 3; i++) {
        const a = ang + (i - 1) * 0.85;
        mines.push({ x: player.x + Math.cos(a) * 58, y: player.y + Math.sin(a) * 58, r: 85, dmg: def.dmg * 2.4, color: def.color, life: 12 });
      }
      spawnText(player.x, player.y - 30, 'MINAS!', def.color, 9);
    } else if (def.qType === 'homingMissiles') {
      spawnHomingMissiles(5, def.dmg * 1.45, def.color);
    } else if (def.qType === 'cardBarrage') {
      for (let i = -2; i <= 2; i++) {
        const a = ang + i * 0.16;
        projectiles.push({
          from: 'player', kind: def.id === 'gambit' ? 'card' : 'orb',
          x: player.x + Math.cos(a) * 18, y: player.y + Math.sin(a) * 18,
          vx: Math.cos(a) * 680, vy: Math.sin(a) * 680,
          r: 9, dmg: def.dmg * 1.25, color: def.color, explosive: 65, pierce: 0, life: 0.8
        });
      }
    } else if (def.qType === 'magneticPull') {
      const cx = player.x + Math.cos(ang) * 190, cy = player.y + Math.sin(ang) * 190;
      slashes.push({ x: cx, y: cy, r: 175, ring: true, color: '#c084fc', life: 0.35, maxLife: 0.35 });
      spawnLightFlash(cx, cy, 180, '#c084fc', 0.3);
      enemies.forEach(e => {
        if (Math.hypot(e.x - cx, e.y - cy) <= 240) {
          e.x += (cx - e.x) * 0.7; e.y += (cy - e.y) * 0.7;
          resolveCollisions(e);
          damageEnemy(e, def.dmg * 2.1, '#c084fc');
        }
      });
    } else if (def.qType === 'beam') {
      const len = 560, ex = player.x + Math.cos(ang) * len, ey = player.y + Math.sin(ang) * len;
      beams.push({ x1: player.x, y1: player.y, x2: ex, y2: ey, color: def.color, width: 20, life: 0.28, maxLife: 0.28 });
      spawnLightFlash(player.x, player.y, 110, def.color, 0.22);
      camera.shake = Math.max(camera.shake, 7);
      enemies.forEach(e => {
        if (distPointToSegment(e.x, e.y, player.x, player.y, ex, ey) <= e.radius + 22) damageEnemy(e, def.dmg * 2.3, def.color);
      });
    } else {
      for (let i = -2; i <= 2; i++) {
        const a = ang + i * 0.16;
        projectiles.push({
          from: 'player', x: player.x + Math.cos(a) * 18, y: player.y + Math.sin(a) * 18,
          vx: Math.cos(a) * 660, vy: Math.sin(a) * 660,
          r: 8, dmg: def.dmg * 1.2, color: def.color, pierce: 1, hitSet: new Set(), life: 0.72
        });
      }
    }
  }

  // ==================== UNIQUE SKILL E ====================
  function triggerSkillE() {
    if (!player || player.cdE > 0) return;
    const def = player.def;
    player.cdE = def.eCd * runMods.cdMult;
    AudioFX.skill();

    if (def.eType === 'chainBlast') {
      const sorted = enemies.slice().sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y)).slice(0, 5);
      let prevX = player.x, prevY = player.y;
      sorted.forEach(e => {
        if (Math.hypot(e.x - prevX, e.y - prevY) < 380) {
          lightningArcs.push({ x1: prevX, y1: prevY, x2: e.x, y2: e.y, color: '#38bdf8', life: 0.28, maxLife: 0.28 });
          damageEnemy(e, def.dmg * 1.9, '#38bdf8');
          e.slowTimer = Math.max(e.slowTimer || 0, 1.8);
          prevX = e.x; prevY = e.y;
        }
      });
    } else if (def.eType === 'densitySlam') {
      player.stealthTimer = 2.6;
      player.shield = Math.min(200, player.shield + 95);
      spawnExplosion(player.x, player.y, 175, def.dmg * 2.1, '#facc15');
      enemies.forEach(e => { if (Math.hypot(e.x - player.x, e.y - player.y) < 200) e.slowTimer = Math.max(e.slowTimer || 0, 2.5); });
      spawnText(player.x, player.y - 36, 'DENSIDADE!', '#facc15', 9);
    } else if (def.eType === 'elementNova') {
      const heal = Math.round(player.maxHp * 0.24);
      player.hp = Math.min(player.maxHp, player.hp + heal);
      spawnText(player.x, player.y - 36, 'AWESOME MIX!', '#f97316', 10);
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        const isIce = i % 2 === 0;
        projectiles.push({
          from: 'player', kind: isIce ? 'iceBolt' : 'flame',
          x: player.x, y: player.y, vx: Math.cos(a) * 580, vy: Math.sin(a) * 580,
          r: 9, dmg: def.dmg * 1.4, color: isIce ? '#38bdf8' : '#f97316',
          slow: isIce ? 2.8 : 0, explosive: isIce ? 0 : 58, pierce: 0, life: 0.72
        });
      }
    } else if (def.eType === 'pegasusWave') {
      spawnTsunami(player.angle, def.dmg * 2.2, '#e0f2fe');
      spawnLightFlash(player.x, player.y, 140, '#38bdf8', 0.25);
    } else if (def.eType === 'targetedLightning') {
      const targets = enemies.slice().sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y)).slice(0, 5);
      for (let i = 0; i < 5; i++) {
        const tx = targets[i] ? targets[i].x : player.x + Math.cos(i * 1.25) * 140;
        const ty = targets[i] ? targets[i].y : player.y + Math.sin(i * 1.25) * 140;
        spawnSkyLightning(tx, ty, def.dmg * 1.75, def.color, true);
      }
    } else if (def.eType === 'homingMissiles') {
      spawnHomingMissiles(def.id === 'sam' ? 6 : 5, def.dmg * 1.65, def.id === 'sam' ? '#f97316' : def.color);
      spawnLightFlash(player.x, player.y, 100, '#f97316', 0.2);
    } else if (def.eType === 'lightningShield') {
      slashes.push({ x: player.x, y: player.y, r: 170, ring: true, color: '#38bdf8', life: 0.3, maxLife: 0.3 });
      player.shield = Math.min(190, player.shield + 75);
      spawnText(player.x, player.y - 34, 'TROVÃO!', '#38bdf8', 9);
      enemies.forEach(e => {
        if (Math.hypot(e.x - player.x, e.y - player.y) <= 185 + e.radius) {
          damageEnemy(e, def.dmg * 1.9, '#38bdf8');
          e.slowTimer = Math.max(e.slowTimer || 0, 2.0);
        }
      });
    } else if (def.eType === 'vortexZone') {
      const zx = player.x + Math.cos(player.angle) * 155, zy = player.y + Math.sin(player.angle) * 155;
      zones.push({ x: zx, y: zy, r: 135, color: def.color, dmg: def.dmg * 0.85, pull: true, tick: 0, life: 4.8, maxLife: 4.8 });
      spawnLightFlash(zx, zy, 140, def.color, 0.28);
    } else if (def.eType === 'webPull') {
      player.shield = Math.min(180, player.shield + 65);
      player.buffTimer = 5.0;
      enemies.forEach(e => {
        if (Math.hypot(e.x - player.x, e.y - player.y) < 320) {
          beams.push({ x1: player.x, y1: player.y, x2: e.x, y2: e.y, color: '#f8fafc', width: 4, life: 0.2, maxLife: 0.2 });
          e.x += (player.x - e.x) * 0.45; e.y += (player.y - e.y) * 0.45;
          e.slowTimer = Math.max(e.slowTimer || 0, 2.5);
          damageEnemy(e, def.dmg * 1.4, '#f8fafc');
        }
      });
    } else if (def.eType === 'stealthShield' || def.eType === 'stealthZone') {
      player.stealthTimer = 4.0;
      player.shield = Math.min(200, player.shield + 95);
      spawnText(player.x, player.y - 34, 'INVISÍVEL!', def.color, 9);
      if (def.eType === 'stealthZone') {
        zones.push({ x: player.x, y: player.y, r: 130, color: '#a855f7', dmg: def.dmg * 0.85, tick: 0, life: 4.5, maxLife: 4.5 });
      }
    } else if (def.eType === 'flameTrailBuff') {
      player.flameTrailTimer = 4.5;
      player.buffTimer = 4.5;
      spawnText(player.x, player.y - 34, 'EM CHAMAS!', '#f97316', 10);
      spawnLightFlash(player.x, player.y, 150, '#f97316', 0.3);
    } else if (def.eType === 'chargeSlam') {
      const ang = player.angle, dist = 250, sx = player.x, sy = player.y;
      player.invuln = 0.45;
      player.shield = Math.min(200, player.shield + 60);
      for (let i = 1; i <= 5; i++) {
        afterimages.push({ sprite: SPRITES[def.id], x: sx + Math.cos(ang) * (dist * i / 5), y: sy + Math.sin(ang) * (dist * i / 5), facingLeft: player.facingLeft, color: def.color, life: 0.3 });
      }
      player.x += Math.cos(ang) * dist; player.y += Math.sin(ang) * dist;
      resolveCollisions(player);
      spawnExplosion(player.x, player.y, 145, def.dmg * 2.2, def.color);
    } else if (def.eType === 'recoilSpread') {
      for (let i = -2; i <= 2; i++) {
        const a = player.angle + i * 0.17;
        const ex = player.x + Math.cos(a) * 380, ey = player.y + Math.sin(a) * 380;
        beams.push({ x1: player.x, y1: player.y, x2: ex, y2: ey, color: '#ef4444', width: 10, life: 0.2, maxLife: 0.2 });
        enemies.forEach(e => {
          if (distPointToSegment(e.x, e.y, player.x, player.y, ex, ey) <= e.radius + 14) damageEnemy(e, def.dmg * 1.4, '#ef4444');
        });
      }
      player.x -= Math.cos(player.angle) * 110; player.y -= Math.sin(player.angle) * 110;
      resolveCollisions(player);
    } else if (def.eType === 'cryoBomb') {
      const heal = Math.round(player.maxHp * 0.25);
      player.hp = Math.min(player.maxHp, player.hp + heal);
      spawnText(player.x, player.y - 34, `+${heal} HP`, '#4ade80', 9);
      const zx = player.x + Math.cos(player.angle) * 120, zy = player.y + Math.sin(player.angle) * 120;
      zones.push({ x: zx, y: zy, r: 140, color: '#38bdf8', dmg: def.dmg * 0.7, freeze: true, tick: 0, life: 4.5, maxLife: 4.5 });
      spawnLightFlash(zx, zy, 160, '#38bdf8', 0.3);
    } else if (def.eType === 'solarOrbit' || def.eType === 'orbitals') {
      const count = def.id === 'magneto' ? 5 : 3;
      spawnOrbitals(count, 92, def.dmg * 1.0, def.color, 6.8, def.id === 'magneto' ? 'metal' : 'sun');
      player.shield = Math.min(200, player.shield + 65);
    } else if (def.eType === 'plantMines') {
      for (let i = 0; i < 3; i++) {
        const a = player.angle + (i - 1) * 0.85;
        mines.push({ x: player.x + Math.cos(a) * 58, y: player.y + Math.sin(a) * 58, r: 85, dmg: def.dmg * 2.4, color: def.color, life: 12 });
      }
      spawnText(player.x, player.y - 30, 'MINAS!', def.color, 9);
    } else if (def.eType === 'ringBoomerang') {
      projectiles.push({
        from: 'player', kind: 'boomerang', shape: 'ring',
        x: player.x, y: player.y, vx: Math.cos(player.angle) * 760, vy: Math.sin(player.angle) * 760,
        r: 18, dmg: def.dmg * 2.1, color: '#facc15', pierce: 99, returning: false, outTime: 0.45, hitSet: new Set(), life: 1.7
      });
    } else if (def.eType === 'kineticPulse') {
      player.shield = Math.min(200, player.shield + 80);
      spawnExplosion(player.x, player.y, 175, def.dmg * 2.1, '#a855f7');
    } else if (def.eType === 'summonClones') {
      spawnClones(2, def.id, 9.0, '#10b981');
      spawnText(player.x, player.y - 34, 'ILUSÕES!', '#34d399', 9);
    } else if (def.eType === 'chimichanga') {
      const heal = Math.round(player.maxHp * 0.30);
      player.hp = Math.min(player.maxHp, player.hp + heal);
      spawnText(player.x, player.y - 36, 'CHIMICHANGA!', '#facc15', 10);
      for (let i = 0; i < 3; i++) {
        const a = player.angle + (i - 1) * 0.55;
        setTimeout(() => {
          if (isRunning && !isPaused) spawnExplosion(player.x + Math.cos(a) * 140, player.y + Math.sin(a) * 140, 95, def.dmg * 2.0, '#ef4444');
        }, i * 160);
      }
    } else if (def.eType === 'tsunami') {
      spawnTsunami(player.angle, def.dmg * 2.1, '#06b6d4');
    } else if (def.eType === 'healBuff') {
      const heal = Math.round(player.maxHp * 0.32);
      player.hp = Math.min(player.maxHp, player.hp + heal);
      player.buffTimer = 5.0;
      spawnText(player.x, player.y - 34, `+${heal} HP`, '#4ade80', 10);
      spawnPixels(player.x, player.y, '#4ade80', 18, 150, 4);
    } else {
      spawnExplosion(player.x, player.y, 170, def.dmg * 2.0, def.color);
    }
  }

  function triggerDash() {
    if (!player || player.cdDash > 0) return;
    player.cdDash = 2.5 * runMods.cdMult;
    player.invuln = 0.34;
    AudioFX.dash();
    let dx = 0, dy = 0;
    if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) dx += 1;
    if (dx === 0 && dy === 0) { dx = Math.cos(player.angle); dy = Math.sin(player.angle); }
    else { const l = Math.hypot(dx, dy); dx /= l; dy /= l; }
    for (let i = 0; i < 4; i++) {
      afterimages.push({ sprite: SPRITES[player.def.id], x: player.x + dx * i * 26, y: player.y + dy * i * 26, facingLeft: player.facingLeft, color: player.def.color, life: 0.24 - i * 0.03 });
    }
    player.x += dx * 142; player.y += dy * 142;
    resolveCollisions(player);
    spawnPixels(player.x, player.y, player.def.color, 10, 140, 4);
  }

  // ==================== UNIQUE ULTIMATES (R) ====================
  function triggerUltimate() {
    if (!player || player.ult < 100) return;
    const def = player.def;
    player.ult = 0;
    ultFlash = 1.0;
    player.invuln = 0.9;
    AudioFX.ult();
    hitStopTimer = 0.045;
    camera.shake = Math.max(camera.shake, 18);

    // Team-Up Ultimate Finisher Bonus if AI Ally or Online Squadmate is nearby!
    let teamUpNear = ally && ally.hp > 0 && Math.hypot(ally.x - player.x, ally.y - player.y) < 260;
    remotePlayers.forEach(rp => { if (!rp.downed && Math.hypot(rp.x - player.x, rp.y - player.y) < 260) teamUpNear = true; });
    if (teamUpNear) {
      spawnExplosion(player.x, player.y, 260, def.dmg * 2.5, '#38bdf8');
      showWaveBanner(`ATAQUE COMBINADO! ${def.name}: ${def.rName.toUpperCase()}!`, 2.2);
    } else {
      showWaveBanner(`${def.name}: ${def.rName.toUpperCase()}!`, 2.0);
    }

    const rt = def.rType;
    if (rt === 'bifrost') {
      spawnOrbitals(4, 105, def.dmg * 1.2, '#38bdf8', 7.0, 'orb');
      spawnSkyLightning(player.x, player.y, def.dmg * 3.5, '#facc15', true);
      for (let i = 0; i < 12; i++) {
        setTimeout(() => {
          if (!isRunning || isPaused) return;
          const t = enemies[i % Math.max(1, enemies.length)];
          const tx = t ? t.x : player.x + (Math.random() - 0.5) * 480;
          const ty = t ? t.y : player.y + (Math.random() - 0.5) * 380;
          spawnSkyLightning(tx, ty, def.dmg * 3.0, '#38bdf8', true);
        }, i * 85);
      }
    } else if (rt === 'avengersAssemble') {
      spawnClones(2, 'thor', 9.0, '#38bdf8');
      player.buffTimer = 6.0;
      player.shield = Math.min(200, player.shield + 90);
      for (let i = 0; i < 8; i++) {
        setTimeout(() => {
          if (!isRunning || isPaused) return;
          const t = enemies[i % Math.max(1, enemies.length)];
          spawnSkyLightning(t ? t.x : player.x + (Math.random() - 0.5) * 420, t ? t.y : player.y + (Math.random() - 0.5) * 320, def.dmg * 2.8, '#60a5fa', true);
        }, i * 100);
      }
    } else if (rt === 'pymArrowRain') {
      // Hawkeye 14 Giant Pym Arrows raining from the sky!
      for (let i = 0; i < 14; i++) {
        setTimeout(() => {
          if (!isRunning || isPaused) return;
          const t = enemies[i % Math.max(1, enemies.length)];
          const tx = t ? t.x + (Math.random() - 0.5) * 40 : player.x + (Math.random() - 0.5) * 480;
          const ty = t ? t.y + (Math.random() - 0.5) * 40 : player.y + (Math.random() - 0.5) * 380;
          skyStrikes.push({ x: tx, y: ty, color: '#a855f7', arrowRain: true, life: 0.32, maxLife: 0.32 });
          spawnExplosion(tx, ty, 95, def.dmg * 2.7, '#a855f7');
        }, i * 75);
      }
    } else if (rt === 'hadronEnforcer') {
      // Rocket Colossal Slow-Moving Plasma Sphere that zaps & detonates in Supernova!
      const a = player.angle;
      projectiles.push({
        from: 'player', kind: 'hadronBall',
        x: player.x + Math.cos(a) * 32, y: player.y + Math.sin(a) * 32,
        vx: Math.cos(a) * 260, vy: Math.sin(a) * 260,
        r: 28, dmg: def.dmg * 5.2, color: '#38bdf8', explosive: 270, pierce: 99, hitSet: new Set(), life: 1.55
      });
      spawnText(player.x, player.y - 40, 'HADRON ENFORCER!', '#38bdf8', 11);
    } else if (rt === 'winterProtocol') {
      // Bucky 3.5s Heavy Minigun + Missile Overdrive!
      player.winterTimer = 3.5;
      player.shield = Math.min(200, player.shield + 80);
      spawnHomingMissiles(6, def.dmg * 2.0, '#cbd5e1');
      spawnText(player.x, player.y - 40, 'LOBO BRANCO!', '#cbd5e1', 11);
    } else if (rt === 'houseParty') {
      // Iron Man House Party Protocol: 3 Autonomous Mark Armors + 12 Stark Missiles + Shield!
      spawnClones(3, 'ironman', 10.0, '#38bdf8');
      player.shield = Math.min(200, player.shield + 100);
      spawnText(player.x, player.y - 42, 'FESTA EM CASA!', '#38bdf8', 11);
      for (let wave = 0; wave < 2; wave++) {
        setTimeout(() => {
          if (isRunning && !isPaused) spawnHomingMissiles(6, def.dmg * 2.1, '#38bdf8');
        }, wave * 240);
      }
    } else if (rt === 'missileBarrage') {
      if (def.id === 'sam') spawnClones(1, 'sam', 8.0, '#38bdf8');
      slashes.push({ x: player.x, y: player.y, r: 230, ring: true, color: '#38bdf8', life: 0.35, maxLife: 0.35 });
      for (let wave = 0; wave < 3; wave++) {
        setTimeout(() => {
          if (isRunning && !isPaused) spawnHomingMissiles(6, def.dmg * 2.3, '#f97316');
        }, wave * 220);
      }
    } else if (rt === 'timeFreeze') {
      slashes.push({ x: player.x, y: player.y, r: 420, ring: true, color: '#10b981', life: 0.5, maxLife: 0.5 });
      enemies.forEach(e => { e.slowTimer = 5.5; });
      spawnText(player.x, player.y - 42, 'TEMPO PARADO!', '#10b981', 11);
      for (let i = 0; i < 8; i++) {
        setTimeout(() => {
          if (!isRunning || isPaused) return;
          const t = enemies[i % Math.max(1, enemies.length)];
          if (t) spawnSkyLightning(t.x, t.y, def.dmg * 3.0, '#f59e0b', true);
        }, i * 110);
      }
    } else if (rt === 'webStorm') {
      enemies.forEach(e => {
        if (Math.hypot(e.x - player.x, e.y - player.y) < 420) {
          e.slowTimer = 4.5;
          damageEnemy(e, def.dmg * 3.2, '#f8fafc');
        }
      });
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16;
        projectiles.push({ from: 'player', kind: 'web', x: player.x, y: player.y, vx: Math.cos(a) * 680, vy: Math.sin(a) * 680, r: 10, dmg: def.dmg * 1.8, color: '#f8fafc', slow: 4.0, pierce: 3, hitSet: new Set(), life: 0.8 });
      }
    } else if (rt === 'elasticSpin') {
      player.elasticSpinTimer = 2.6;
      player.buffTimer = 3.0;
    } else if (rt === 'implosion') {
      slashes.push({ x: player.x, y: player.y, r: 380, ring: true, color: def.color, life: 0.45, maxLife: 0.45 });
      enemies.forEach(e => {
        if (Math.hypot(e.x - player.x, e.y - player.y) < 460) {
          e.x += (player.x - e.x) * 0.72;
          e.y += (player.y - e.y) * 0.72;
          resolveCollisions(e);
        }
      });
      setTimeout(() => {
        if (isRunning && !isPaused) spawnExplosion(player.x, player.y, 290, def.dmg * 4.8, def.color);
      }, 220);
    } else if (rt === 'supernova') {
      [180, 290, 410].forEach((rad, idx) => {
        setTimeout(() => {
          if (isRunning && !isPaused) spawnExplosion(player.x, player.y, rad, def.dmg * 2.5, idx === 2 ? '#fde047' : '#f97316');
        }, idx * 240);
      });
    } else if (rt === 'tripleQuake') {
      player.shield = Math.min(200, player.shield + 90);
      [170, 260, 360].forEach((rad, idx) => {
        setTimeout(() => {
          if (isRunning && !isPaused) spawnExplosion(player.x, player.y, rad, def.dmg * 2.4, def.color);
        }, idx * 250);
      });
    } else if (rt === 'berserk') {
      player.berserkTimer = 5.5;
      player.hp = Math.min(player.maxHp, player.hp + 85);
      spawnText(player.x, player.y - 42, 'BERSERKER!', '#facc15', 11);
      spawnExplosion(player.x, player.y, 180, def.dmg * 2.5, '#facc15');
    } else if (rt === 'megaBeam') {
      player.megaBeamTimer = 2.4;
    } else if (rt === 'multiTeleport') {
      const hits = (def.id === 'nightcrawler' || def.id === 'ghost') ? 6 : 4;
      for (let i = 0; i < hits; i++) {
        setTimeout(() => {
          if (!isRunning || isPaused || enemies.length === 0) return;
          const t = enemies[Math.floor(Math.random() * enemies.length)];
          if (!t) return;
          spawnPixels(player.x, player.y, def.color, 16, 180, 5);
          player.x = t.x + (Math.random() - 0.5) * 40;
          player.y = t.y + (Math.random() - 0.5) * 40;
          resolveCollisions(player);
          player.invuln = 0.45;
          const tag = def.id === 'nightcrawler' ? 'BAMF!' : (def.id === 'ghost' ? 'FASE!' : 'CRIT!');
          spawnText(player.x, player.y - 30, tag, def.id === 'ghost' ? '#ef4444' : def.color, 10);
          slashes.push({ x: t.x, y: t.y, r: 85, ang: Math.random() * 6, claw: true, color: def.id === 'ghost' ? '#38bdf8' : def.color, life: 0.25, maxLife: 0.25 });
          damageEnemy(t, def.dmg * 3.1, def.color);
        }, i * 160);
      }
    } else if (rt === 'solarStar') {
      player.solarStarTimer = 2.6;
      player.shield = Math.min(200, player.shield + 90);
    } else if (rt === 'mineRing') {
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        mines.push({ x: player.x + Math.cos(a) * 110, y: player.y + Math.sin(a) * 110, r: 95, dmg: def.dmg * 2.8, color: '#38bdf8', life: 12 });
      }
      spawnExplosion(player.x, player.y, 170, def.dmg * 2.2, '#38bdf8');
    } else if (rt === 'cardSpiral') {
      const isCard = def.id === 'gambit';
      for (let i = 0; i < 20; i++) {
        setTimeout(() => {
          if (!isRunning || isPaused) return;
          const a = i * 0.62;
          projectiles.push({
            from: 'player', kind: isCard ? 'card' : 'orb',
            x: player.x, y: player.y, vx: Math.cos(a) * 680, vy: Math.sin(a) * 680,
            r: 10, dmg: def.dmg * 2.0, color: def.color, explosive: 72, pierce: 0, life: 0.9
          });
        }, i * 45);
      }
    } else if (rt === 'giantMode') {
      player.giantTimer = 6.5;
      player.shield = Math.min(200, player.shield + 120);
      spawnText(player.x, player.y - 52, 'MODO GIGANTE!', '#ef4444', 12);
      spawnExplosion(player.x, player.y, 210, def.dmg * 2.5, '#ef4444');
    } else if (rt === 'yggdrasil') {
      spawnClones(4, 'loki', 10.0, '#10b981');
      for (let i = 0; i < 8; i++) {
        setTimeout(() => {
          if (!isRunning || isPaused) return;
          const t = enemies[i % Math.max(1, enemies.length)];
          spawnSkyLightning(t ? t.x : player.x + (Math.random() - 0.5) * 440, t ? t.y : player.y + (Math.random() - 0.5) * 340, def.dmg * 2.8, '#10b981', true);
        }, i * 95);
      }
    } else if (rt === 'fourthWall') {
      enemies.forEach(e => { e.slowTimer = 4.5; });
      const jokes = ['MAX EFFORT!', 'PEW PEW!', 'NERFADO!', 'BOOM!', '4ª PAREDE!'];
      for (let i = 0; i < 16; i++) {
        setTimeout(() => {
          if (!isRunning || isPaused) return;
          const a = (Math.PI * 2 * i) / 16 + Math.random() * 0.2;
          projectiles.push({ from: 'player', x: player.x, y: player.y, vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, r: 8, dmg: def.dmg * 2.2, color: '#ef4444', explosive: 70, life: 0.9 });
          if (i % 3 === 0) spawnText(player.x + (Math.random() - 0.5) * 180, player.y + (Math.random() - 0.5) * 140, jokes[i % jokes.length], '#facc15', 10);
        }, i * 65);
      }
    } else if (rt === 'oceanFury') {
      [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(a => spawnTsunami(a, def.dmg * 3.0, '#06b6d4'));
      for (let i = 0; i < 6; i++) {
        setTimeout(() => {
          if (!isRunning || isPaused) return;
          const t = enemies[i % Math.max(1, enemies.length)];
          spawnExplosion(t ? t.x : player.x + (Math.random() - 0.5) * 380, t ? t.y : player.y + (Math.random() - 0.5) * 320, 110, def.dmg * 2.2, '#22d3ee');
        }, i * 130);
      }
    } else {
      spawnExplosion(player.x, player.y, 340, def.dmg * 4.5, '#facc15');
    }
  }

  // ==================== ENEMIES & WAVES ====================
  function spawnEnemy(type, x, y, scaleMult = 1) {
    const def = ENEMY_TYPES[type] || ENEMY_TYPES.doombot;
    const diffCfg = DIFFICULTIES[selectedDifficulty] || DIFFICULTIES.normal;
    const squadScale = SquadNet.isHost() ? (1 + remotePlayers.size * 0.45) : 1;
    const hp = Math.round(def.hp * scaleMult * diffCfg.hpMult * squadScale);
    enemies.push({
      type, name: def.name, x, y, hp, maxHp: hp, speed: Math.round(def.speed * diffCfg.spdMult),
      dmg: Math.round(def.dmg * (0.85 + scaleMult * 0.15) * diffCfg.dmgMult),
      radius: def.radius, isBoss: !!def.isBoss, ranged: !!def.ranged,
      bomber: !!def.bomber, twin: !!def.twin, caster: !!def.caster, score: def.score,
      phase: 1, atkCd: 1.0 + Math.random(), specialCd: 3.0, slowTimer: 0,
      walkT: Math.random() * 10, facingLeft: false, hitFlash: 0
    });
  }

  function spawnWave() {
    const scaleMult = selectedMode === 'story' ? (1 + chapterIdx * 0.14) : (1 + (endlessWave - 1) * 0.15);
    const count = selectedMode === 'story' ? (5 + chapterIdx * 2 + waveInChapter * 2) : (6 + endlessWave * 2);
    const pool = ['doombot', 'doombot_gunner', 'void_stalker', 'chitauri_bomber', 'ultron_heavy', 'void_mage'];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 420 + Math.random() * 340;
      const sx = Math.max(80, Math.min(ARENA_W - 80, player.x + Math.cos(ang) * dist));
      const sy = Math.max(80, Math.min(ARENA_H - 80, player.y + Math.sin(ang) * dist));
      spawnEnemy(pool[Math.floor(Math.random() * pool.length)], sx, sy, scaleMult);
    }

    // Spawn 1 Stark Supply Crate per wave!
    if (crates.length < 2) {
      crates.push({
        x: 260 + Math.random() * (ARENA_W - 520),
        y: 240 + Math.random() * (ARENA_H - 480),
        life: 35
      });
    }

    if (selectedMode === 'story') {
      const ch = STORY_CHAPTERS[chapterIdx];
      showWaveBanner(`CAPÍTULO ${ch.chapter} • ONDA ${waveInChapter}/${ch.waves}`);
      if (waveInChapter === ch.waves) {
        spawnEnemy(ch.boss, ARENA_W / 2, 240, 1 + chapterIdx * 0.08);
        if (ch.chapter === 4) spawnEnemy('morriga', ARENA_W / 2 + 160, 260, 0.9);
        AudioFX.bossWarn();
        showWaveBanner(`CHEFE: ${ch.bossTitle}!`, 3.2);
      }
      } else if (selectedMode === 'bossrush') {
        const br = BOSS_RUSH_ORDER[bossRushIdx] || BOSS_RUSH_ORDER[0];
        buildArena(br.arena);
        spawnEnemy(br.boss, ARENA_W / 2, 240, 1 + bossRushIdx * 0.08);
        if (br.extra) spawnEnemy(br.extra, ARENA_W / 2 + 160, 260, 0.9);
        AudioFX.bossWarn();
        showWaveBanner(`BOSS RUSH • ${br.title}`, 3.0);
      } else if (selectedMode === 'training') {
        for (let i = 0; i < 6; i++) {
          spawnEnemy(['doombot', 'ultron_heavy', 'void_stalker'][i % 3], ARENA_W / 2 + (i - 2.5) * 140, 380, 1.2);
        }
        showWaveBanner('SALA DE PERIGO • TREINO LIVRE (ULT 4X!)', 2.5);
      } else {
        showWaveBanner(`ARENA INFINITA • ONDA ${endlessWave}`);
      if (endlessWave % 3 === 0) {
        const bossKeys = ['sentinel', 'ultron', 'malcora', 'vespera', 'morriga', 'thanos', 'doom'];
        const bKey = bossKeys[(Math.floor(endlessWave / 3) - 1) % bossKeys.length];
        spawnEnemy(bKey, ARENA_W / 2, 240, scaleMult * 0.9);
        AudioFX.bossWarn();
        showWaveBanner(`CHEFE NA ARENA: ${ENEMY_TYPES[bKey].name}!`, 3.2);
      }
    }

    if (runMods.bonusShield > 0 && player) {
      player.shield = Math.min(200, player.shield + runMods.bonusShield);
    }
  }

  function spawnAlly(heroId) {
    if (!allyEnabled) {
      ally = null;
      document.getElementById('hudAllyBadge').classList.add('hidden');
      return;
    }
    const def = HEROES.find(h => h.id === heroId) || HEROES[1];
    ally = { def, x: player.x - 70, y: player.y + 40, hp: 260, maxHp: 260, cdAtk: 0.4, walkT: 0, facingLeft: false };
    const badge = document.getElementById('hudAllyBadge');
    const syn = TEAM_SYNERGIES[player.def.team];
    badge.textContent = syn ? `ALIADO: ${def.name} • ${syn.label.split(' ')[1]}` : `ALIADO: ${def.name}`;
    badge.classList.remove('hidden');
  }

  // ==================== STORY & UPGRADES ====================
  function openStoryBriefing() {
    isPaused = true;
    const ch = STORY_CHAPTERS[chapterIdx];
    document.getElementById('storyChapterTag').textContent = `CAPÍTULO ${ch.chapter} / ${STORY_CHAPTERS.length}`;
    document.getElementById('storyTitle').textContent = ch.title;
    document.getElementById('storyDesc').textContent = ch.desc;
    document.getElementById('storyBossHint').textContent = `CHEFE: ${ch.bossTitle}`;
    document.getElementById('storyModal').classList.remove('hidden');
  }

  function startChapter() {
    const ch = STORY_CHAPTERS[chapterIdx];
    enemies = []; projectiles = []; elasticArms = []; orbitals = []; clones = []; mines = []; waves = [];
    zones = []; beams = []; lightningArcs = []; telegraphs = [];
    particles = []; slashes = []; afterimages = []; floatingTexts = [];
    pickups = []; crates = []; skyStrikes = []; decals = []; lightFlashes = []; ultFlash = 0;

    buildArena(ch.arena);
    player.x = ARENA_W / 2;
    player.y = ARENA_H / 2 + 180;
    player.hp = Math.min(player.maxHp, player.hp + Math.round(player.maxHp * 0.35));
    spawnAlly(player.def.partnerId);
    waveInChapter = 1;
    pendingTransition = false;
    isPaused = false;
    spawnWave();
  }

  function openUpgradeModal(onComplete) {
    isPaused = true;
    const modal = document.getElementById('upgradeModal');
    const container = document.getElementById('upgradeCards');
    container.innerHTML = '';
    const shuffled = UPGRADE_POOL.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    shuffled.forEach(up => {
      const btn = document.createElement('button');
      btn.className = 'pixel-box bg-slate-900 hover:bg-emerald-950 border-2 border-slate-600 hover:border-amber-400 p-4 text-left transition flex flex-col justify-between';
      btn.innerHTML = `<div><div class="font-pixel text-[9px] text-amber-300 mb-2">${up.name}</div><p class="text-sm text-slate-300">${up.desc}</p></div><div class="mt-4 font-pixel text-[8px] text-emerald-400">SELECIONAR &gt;</div>`;
      btn.onclick = () => {
        up.apply(runMods);
        if (up.id === 'hp') { player.maxHp += 65; player.hp = Math.min(player.maxHp, player.hp + 65); player.shield = Math.min(200, player.shield + 50); }
        if (up.id === 'vs_bible') syncPermanentBibleOrbitals();
        // Check Mythic Evolution (Lv 3!)
        if (up.id.startsWith('vs_')) {
          const pKey = up.id.replace('vs_', '');
          if (runMods.vsPowers[pKey] === 3 && VS_EVOLUTIONS[pKey]) {
            const evo = VS_EVOLUTIONS[pKey];
            AudioFX.evolution();
            showWaveBanner(`EVOLUÇÃO MÍTICA: ${evo.name}!`, 2.8);
            unlockAchievement('mythic_evo');
          }
        }
        const activeVsCount = Object.values(runMods.vsPowers).filter(v => v > 0).length;
        if (activeVsCount >= 3) unlockAchievement('archmage');
        updateVsPowersHUD();
        AudioFX.pickup();
        modal.classList.add('hidden');
        isPaused = false;
        onComplete();
      };
      container.appendChild(btn);
    });
    modal.classList.remove('hidden');
  }

  // ==================== UPDATE LOOP ====================
  function update(dt) {
    animClock += dt;
    if (!isRunning || isPaused || !player) return;

    // Cinematic Hit-Stop freeze frame
    if (hitStopTimer > 0) {
      hitStopTimer -= dt;
      return;
    }

    runTime += dt;
    // Dynamic BGM: Switch to Boss Music when a Boss is alive!
    AudioFX.setBossMusic(enemies.some(e => e.isBoss));

    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 0;
    }
    if (streakTimer > 0) {
      streakTimer -= dt;
      if (streakTimer <= 0) streakCount = 0;
    }

    player.cdAtk = devState.noCd ? 0 : Math.max(0, player.cdAtk - dt);
    player.cdQ = devState.noCd ? 0 : Math.max(0, player.cdQ - dt);
    player.cdE = devState.noCd ? 0 : Math.max(0, player.cdE - dt);
    player.cdDash = devState.noCd ? 0 : Math.max(0, player.cdDash - dt);
    player.invuln = Math.max(0, player.invuln - dt);
    player.hitFlash = Math.max(0, player.hitFlash - dt);
    player.atkAnim = Math.max(0, (player.atkAnim || 0) - dt);
    player.buffTimer = Math.max(0, player.buffTimer - dt);
    player.giantTimer = activeSpells.giant ? 99 : Math.max(0, (player.giantTimer || 0) - dt);
    player.berserkTimer = Math.max(0, (player.berserkTimer || 0) - dt);
    player.stealthTimer = Math.max(0, (player.stealthTimer || 0) - dt);
    player.flameTrailTimer = Math.max(0, (player.flameTrailTimer || 0) - dt);
    player.megaBeamTimer = Math.max(0, (player.megaBeamTimer || 0) - dt);
    player.solarStarTimer = Math.max(0, (player.solarStarTimer || 0) - dt);
    player.elasticSpinTimer = Math.max(0, (player.elasticSpinTimer || 0) - dt);
    player.winterTimer = Math.max(0, (player.winterTimer || 0) - dt);
    player.overdriveTimer = Math.max(0, (player.overdriveTimer || 0) - dt);
    player.frenzyTimer = Math.max(0, (player.frenzyTimer || 0) - dt);
    if (player.frenzyTimer > 0) {
      player.cdQ = Math.max(0, player.cdQ - dt * 0.8);
      player.cdE = Math.max(0, player.cdE - dt * 0.8);
      player.cdDash = Math.max(0, player.cdDash - dt * 0.8);
    }

    // Channeled Ultimates Tick (Mega Beam, Solar Star, Elastic Spin)
    channelTick -= dt;
    if (channelTick <= 0) {
      channelTick = 0.14;
      if (player.megaBeamTimer > 0) {
        const ex = player.x + Math.cos(player.angle) * 680;
        const ey = player.y + Math.sin(player.angle) * 680;
        camera.shake = Math.max(camera.shake, 5);
        enemies.forEach(e => {
          if (distPointToSegment(e.x, e.y, player.x, player.y, ex, ey) <= e.radius + 36) {
            damageEnemy(e, player.def.dmg * 0.95, '#ef4444');
          }
        });
      }
      if (player.solarStarTimer > 0) {
        for (let b = 0; b < 8; b++) {
          const a = animClock * 1.8 + (Math.PI * 2 * b) / 8;
          const ex = player.x + Math.cos(a) * 390, ey = player.y + Math.sin(a) * 390;
          enemies.forEach(e => {
            if (distPointToSegment(e.x, e.y, player.x, player.y, ex, ey) <= e.radius + 16) {
              damageEnemy(e, player.def.dmg * 0.72, '#fde047');
            }
          });
        }
      }
      if (player.elasticSpinTimer > 0) {
        enemies.forEach(e => {
          if (Math.hypot(e.x - player.x, e.y - player.y) <= 200 + e.radius) {
            damageEnemy(e, player.def.dmg * 0.95, '#38bdf8');
          }
        });
      }
      if (player.winterTimer > 0) {
        AudioFX.shoot();
        for (let s = -1; s <= 1; s++) {
          const a = player.angle + s * 0.12 + (Math.random() - 0.5) * 0.05;
          projectiles.push({ from: 'player', kind: 'tracer', x: player.x, y: player.y, vx: Math.cos(a) * 860, vy: Math.sin(a) * 860, r: 5, dmg: player.def.dmg * 0.95, color: '#facc15', pierce: 1, hitSet: new Set(), life: 0.55 });
        }
      }
    }

    // Flame Trail (Human Torch)
    if (player.flameTrailTimer > 0) {
      trailTimer -= dt;
      if (trailTimer <= 0) {
        trailTimer = 0.18;
        zones.push({ x: player.x, y: player.y + 10, r: 44, color: '#f97316', dmg: player.def.dmg * 0.65, tick: 0, life: 2.2, maxLife: 2.2 });
      }
    }

    // Movement (disabled if downed in Squad Co-op)
    let mx = 0, my = 0;
    if (!player.downed) {
      if (keys['KeyW'] || keys['ArrowUp']) my -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) my += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
      if (Math.hypot(touchMove.x, touchMove.y) > 0.1) { mx = touchMove.x; my = touchMove.y; }
    }

    const spdMult = runMods.spdMult
      * devState.spdMult
      * ((activeSpells.jupiter || activeSpells.mars) ? 1.25 : 1)
      * (player.buffTimer > 0 ? 1.24 : 1)
      * (player.frenzyTimer > 0 ? 1.25 : 1)
      * (player.berserkTimer > 0 ? 1.32 : 1)
      * (player.stealthTimer > 0 ? 1.28 : 1)
      * (player.flameTrailTimer > 0 ? 1.38 : 1);

    player.moving = false;
    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      mx /= len; my /= len;
      player.x += mx * player.def.speed * spdMult * dt;
      player.y += my * player.def.speed * spdMult * dt;
      resolveCollisions(player);
      player.moving = true;
      player.walkT += dt * 10;
      stepTimer += dt;
      if (stepTimer >= (player.giantTimer > 0 ? 0.28 : 0.16)) {
        stepTimer = 0;
        if (player.giantTimer > 0) {
          // Giant-Man seismic footsteps!
          slashes.push({ x: player.x, y: player.y + 18, r: 105, ring: true, color: '#ef4444', life: 0.22, maxLife: 0.22 });
          camera.shake = Math.max(camera.shake, 5);
          enemies.forEach(e => {
            if (Math.hypot(e.x - player.x, e.y - player.y) <= 110 + e.radius) damageEnemy(e, player.def.dmg * 0.8, '#ef4444');
          });
        } else {
          particles.push({
            x: player.x + (Math.random() - 0.5) * 14, y: player.y + 18,
            vx: -mx * 24 + (Math.random() - 0.5) * 16, vy: -my * 24 - 10,
            size: 3, color: '#94a3b8', life: 0.26, maxLife: 0.26
          });
        }
      }
      if (touchEnabled && !touchAtkHeld) { player.angle = Math.atan2(my, mx); player.facingLeft = mx < 0; }
    }

    if (!touchEnabled) {
      const wx = mouse.x + camera.x - canvas.width / 2;
      const wy = mouse.y + camera.y - canvas.height / 2;
      player.angle = Math.atan2(wy - player.y, wx - player.x);
      player.facingLeft = wx < player.x;
    } else if (touchAtkHeld && enemies.length > 0) {
      let best = enemies[0], bestD = Infinity;
      enemies.forEach(e => { const d = Math.hypot(e.x - player.x, e.y - player.y); if (d < bestD) { bestD = d; best = e; } });
      player.angle = Math.atan2(best.y - player.y, best.x - player.x);
      player.facingLeft = best.x < player.x;
    }

    if ((mouse.down || touchAtkHeld) && !player.downed) {
      if (!SquadNet.isClient()) fireBasicAttack();
    }

    // ==================== CLIENT ONLINE MODE (SEND INPUTS, SKIP HOST SIMULATION) ====================
    if (SquadNet.isClient()) {
      clientInputTimer -= dt;
      if (clientInputTimer <= 0) {
        clientInputTimer = 0.033; // ~30Hz
        SquadNet.clientSendInput({
          x: Math.round(player.x),
          y: Math.round(player.y),
          angle: Number(player.angle.toFixed(2)),
          facingLeft: player.facingLeft,
          moving: player.moving,
          atk: !!(mouse.down || touchAtkHeld) && !player.downed
        });
      }
      // Smooth local VFX & camera for client
      for (let i = particles.length - 1; i >= 0; i--) { const pt = particles[i]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; if (pt.life <= 0) particles.splice(i, 1); }
      for (let i = floatingTexts.length - 1; i >= 0; i--) { const ft = floatingTexts[i]; ft.y += ft.vy * dt; ft.life -= dt; if (ft.life <= 0) floatingTexts.splice(i, 1); }
      for (let i = slashes.length - 1; i >= 0; i--) { slashes[i].life -= dt; if (slashes[i].life <= 0) slashes.splice(i, 1); }
      embers.forEach(em => { em.x += em.vx * dt; em.y += em.vy * dt; if (em.y < 0) { em.y = ARENA_H; em.x = Math.random() * ARENA_W; } });
      fogWisps.forEach(fw => { fw.x += fw.vx * dt; fw.y += fw.vy * dt; if (fw.x > ARENA_W + fw.r) fw.x = -fw.r; });
      waveBanner = Math.max(0, waveBanner - dt);
      camera.x += (player.x - camera.x) * Math.min(1, dt * 8);
      camera.y += (player.y - camera.y) * Math.min(1, dt * 8);
      camera.x = Math.max(canvas.width / 2, Math.min(ARENA_W - canvas.width / 2, camera.x));
      camera.y = Math.max(canvas.height / 2, Math.min(ARENA_H - canvas.height / 2, camera.y));
      updateHUD();
      updateSquadHUD();
      return;
    }

    // ==================== HOST SQUAD CO-OP LOGIC (REMOTE ATTACKS & REVIVE) ====================
    if (SquadNet.isHost() && remotePlayers.size > 0) {
      remotePlayers.forEach(rp => {
        rp.hitFlash = Math.max(0, (rp.hitFlash || 0) - dt);
        rp.cdAtk = Math.max(0, (rp.cdAtk || 0) - dt);
        if (rp.moving && !rp.downed) rp.walkT = (rp.walkT || 0) + dt * 10;

        // Remote player basic attack simulation on Host
        if (rp.atkHeld && !rp.downed && rp.cdAtk <= 0) {
          const rDef = rp.def;
          rp.cdAtk = Math.max(0.22, rDef.cdAtk);
          const a = rp.angle || 0;
          projectiles.push({
            from: 'player',
            x: rp.x + Math.cos(a) * 20, y: rp.y + Math.sin(a) * 20,
            vx: Math.cos(a) * 700, vy: Math.sin(a) * 700,
            r: 8, dmg: rDef.dmg, color: rDef.color, pierce: 1, hitSet: new Set(), life: 0.65
          });
        }

        // Revive check: Host revives downed remote player
        if (rp.downed && !player.downed && Math.hypot(player.x - rp.x, player.y - rp.y) < 75) {
          rp.reviveProg = (rp.reviveProg || 0) + dt;
          if (rp.reviveProg >= 2.0) {
            rp.downed = false; rp.hp = Math.round(rp.maxHp * 0.65); rp.reviveProg = 0;
            spawnText(rp.x, rp.y - 34, `${rp.name} REVIVIDO!`, '#4ade80', 10);
            AudioFX.levelUp();
          }
        }
        // Revive check: Remote player revives downed Host
        if (player.downed && !rp.downed && Math.hypot(player.x - rp.x, player.y - rp.y) < 75) {
          player.reviveProg = (player.reviveProg || 0) + dt;
          if (player.reviveProg >= 2.0) {
            player.downed = false; player.hp = Math.round(player.maxHp * 0.65); player.reviveProg = 0;
            spawnText(player.x, player.y - 34, 'REVIVIDO!', '#4ade80', 11);
            AudioFX.levelUp();
          }
        }
      });
    }

    if (player.ult >= 100 && Math.random() < 0.28) {
      particles.push({
        x: player.x + (Math.random() - 0.5) * 34, y: player.y + 16,
        vx: (Math.random() - 0.5) * 18, vy: -48 - Math.random() * 34,
        size: 3, color: '#facc15', life: 0.45, maxLife: 0.45
      });
    }

    // ==================== VAMPIRE SURVIVORS AUTO-POWERS LOOP ====================
    const vp = runMods.vsPowers;
    if (vp.garlic > 0) {
      vsTimers.garlic -= dt;
      if (vsTimers.garlic <= 0) {
        const evolved = vp.garlic >= 3;
        vsTimers.garlic = evolved ? 0.32 : 0.45;
        const gRad = (evolved ? 145 : 105) + vp.garlic * 18;
        enemies.forEach(e => {
          const d = Math.hypot(e.x - player.x, e.y - player.y);
          if (d <= gRad + e.radius) {
            damageEnemy(e, (evolved ? 24 : 14) + vp.garlic * 8, '#38bdf8');
            const pa = Math.atan2(e.y - player.y, e.x - player.x);
            e.x += Math.cos(pa) * (evolved ? 22 : 14); e.y += Math.sin(pa) * (evolved ? 22 : 14);
            resolveCollisions(e);
          }
        });
        if (evolved) {
          // Mythic Arc Reactor vaporizes enemy shots inside aura!
          for (let j = projectiles.length - 1; j >= 0; j--) {
            if (projectiles[j].from === 'enemy' && Math.hypot(projectiles[j].x - player.x, projectiles[j].y - player.y) <= gRad) {
              spawnPixels(projectiles[j].x, projectiles[j].y, '#38bdf8', 4, 90, 3);
              projectiles.splice(j, 1);
            }
          }
        }
      }
    }
    if (vp.lightning > 0 && enemies.length > 0) {
      vsTimers.lightning -= dt;
      if (vsTimers.lightning <= 0) {
        const evolved = vp.lightning >= 3;
        vsTimers.lightning = Math.max(0.6, (evolved ? 1.5 : 2.2) - (vp.lightning - 1) * 0.3);
        const bolts = evolved ? 3 : Math.min(vp.lightning, 3);
        for (let k = 0; k < bolts; k++) {
          const t = enemies[Math.floor(Math.random() * enemies.length)];
          if (t) spawnSkyLightning(t.x, t.y, (evolved ? 48 : 32) + vp.lightning * 14, evolved ? '#facc15' : '#60a5fa', true);
        }
      }
    }
    if (vp.wand > 0 && enemies.length > 0) {
      vsTimers.wand -= dt;
      if (vsTimers.wand <= 0) {
        const evolved = vp.wand >= 3;
        vsTimers.wand = Math.max(0.32, (evolved ? 0.6 : 0.9) - (vp.wand - 1) * 0.12);
        let best = enemies[0], bestD = Infinity;
        enemies.forEach(e => { const d = Math.hypot(e.x - player.x, e.y - player.y); if (d < bestD) { bestD = d; best = e; } });
        if (best) {
          const baseA = Math.atan2(best.y - player.y, best.x - player.x);
          const shots = evolved ? 3 : 1;
          for (let s = 0; s < shots; s++) {
            const off = (s - (shots - 1) / 2) * 0.16;
            projectiles.push({ from: 'player', kind: evolved ? 'missile' : undefined, x: player.x, y: player.y, vx: Math.cos(baseA + off) * 680, vy: Math.sin(baseA + off) * 680, speed: 560, r: 7, dmg: 22 + vp.wand * 10, color: '#ef4444', explosive: evolved ? 55 : 0, pierce: 0, life: 1.0 });
          }
        }
      }
    }
    if (vp.water > 0 && enemies.length > 0) {
      vsTimers.water -= dt;
      if (vsTimers.water <= 0) {
        const evolved = vp.water >= 3;
        vsTimers.water = Math.max(1.3, 3.0 - (vp.water - 1) * 0.35);
        const t = enemies[Math.floor(Math.random() * enemies.length)];
        if (t) zones.push({ x: t.x, y: t.y, r: (evolved ? 115 : 85) + vp.water * 14, color: '#f97316', dmg: (evolved ? 24 : 16) + vp.water * 9, pull: evolved, tick: 0, life: 4.0, maxLife: 4.0 });
      }
    }
    if (vp.axe > 0) {
      vsTimers.axe -= dt;
      if (vsTimers.axe <= 0) {
        vsTimers.axe = Math.max(0.8, 1.75 - (vp.axe - 1) * 0.22);
        for (let k = 0; k < Math.min(vp.axe, 3); k++) {
          projectiles.push({
            from: 'player', kind: 'arcAxe', shape: 'axe',
            x: player.x, y: player.y - 10,
            vx: (Math.random() - 0.5) * 320 + Math.cos(player.angle) * 160,
            vy: -420 - Math.random() * 120,
            r: 15, dmg: 30 + vp.axe * 12, color: '#34d399', pierce: 5, hitSet: new Set(), life: 1.5
          });
        }
      }
    }

    // Orbitals Update (damage enemies + block enemy shots!)
    for (let i = orbitals.length - 1; i >= 0; i--) {
      const ob = orbitals[i];
      ob.life -= dt;
      ob.angle += ob.speed * dt;
      ob.hitCd = Math.max(0, ob.hitCd - dt);
      const ox = player.x + Math.cos(ob.angle) * ob.radius;
      const oy = player.y + Math.sin(ob.angle) * ob.radius;
      if (ob.hitCd <= 0) {
        for (let j = 0; j < enemies.length; j++) {
          const e = enemies[j];
          if (Math.hypot(e.x - ox, e.y - oy) <= e.radius + 18) {
            damageEnemy(e, ob.dmg, ob.color);
            ob.hitCd = 0.28;
            break;
          }
        }
      }
      // Destroy enemy projectiles that touch orbitals
      for (let j = projectiles.length - 1; j >= 0; j--) {
        const p = projectiles[j];
        if (p.from === 'enemy' && Math.hypot(p.x - ox, p.y - oy) <= 22) {
          spawnPixels(p.x, p.y, ob.color, 5, 90, 3);
          projectiles.splice(j, 1);
        }
      }
      if (ob.life <= 0) orbitals.splice(i, 1);
    }

    // Clones Update (Loki illusions / Steve spectral avengers / Sam Redwing)
    for (let i = clones.length - 1; i >= 0; i--) {
      const cl = clones[i];
      cl.life -= dt;
      cl.cdAtk -= dt;
      let target = null, bestD = 460;
      enemies.forEach(e => { const d = Math.hypot(e.x - cl.x, e.y - cl.y); if (d < bestD) { bestD = d; target = e; } });
      if (target) {
        cl.facingLeft = target.x < cl.x;
        if (cl.cdAtk <= 0) {
          cl.cdAtk = 0.55;
          const a = Math.atan2(target.y - cl.y, target.x - cl.x);
          projectiles.push({ from: 'player', x: cl.x, y: cl.y, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620, r: 6, dmg: 24, color: cl.color, pierce: 0, life: 0.7 });
        }
      }
      if (cl.life <= 0) clones.splice(i, 1);
    }

    // Mines Update
    for (let i = mines.length - 1; i >= 0; i--) {
      const m = mines[i];
      m.life -= dt;
      let triggered = false;
      for (let j = 0; j < enemies.length; j++) {
        if (Math.hypot(enemies[j].x - m.x, enemies[j].y - m.y) <= enemies[j].radius + 36) {
          triggered = true; break;
        }
      }
      if (triggered || m.life <= 0) {
        if (triggered) spawnExplosion(m.x, m.y, m.r, m.dmg, m.color);
        mines.splice(i, 1);
      }
    }

    // Tsunami Waves Update
    for (let i = waves.length - 1; i >= 0; i--) {
      const wv = waves[i];
      wv.x += wv.vx * dt; wv.y += wv.vy * dt; wv.life -= dt;
      enemies.forEach(e => {
        if (!wv.hitSet.has(e) && Math.hypot(e.x - wv.x, e.y - wv.y) <= wv.width * 0.55 + e.radius) {
          wv.hitSet.add(e);
          damageEnemy(e, wv.dmg, wv.color);
          e.x += Math.cos(wv.ang) * 75; e.y += Math.sin(wv.ang) * 75;
          resolveCollisions(e);
        }
      });
      if (wv.life <= 0) waves.splice(i, 1);
    }

    // Ally AI
    if (ally && ally.hp > 0) {
      ally.cdAtk = Math.max(0, ally.cdAtk - dt);
      let target = null, bestD = Infinity;
      enemies.forEach(e => { const d = Math.hypot(e.x - ally.x, e.y - ally.y); if (d < bestD) { bestD = d; target = e; } });
      const destX = target && bestD < 420 ? target.x : player.x - 75;
      const destY = target && bestD < 420 ? target.y : player.y + 35;
      const dx = destX - ally.x, dy = destY - ally.y, dist = Math.hypot(dx, dy);
      if (dist > 75) {
        ally.x += (dx / dist) * 195 * dt; ally.y += (dy / dist) * 195 * dt;
        ally.walkT += dt * 9; ally.facingLeft = dx < 0;
        resolveCollisions(ally);
      }
      if (target && bestD < 320 && ally.cdAtk <= 0) {
        ally.cdAtk = 0.72;
        const a = Math.atan2(target.y - ally.y, target.x - ally.x);
        projectiles.push({ from: 'player', x: ally.x, y: ally.y, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, r: 6, dmg: 18, color: '#e879f9', pierce: 0, life: 0.65 });
      }
    }

    // Enemies AI
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.hp <= 0) { enemies.splice(i, 1); continue; }
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.atkCd = Math.max(0, e.atkCd - dt);
      e.specialCd = Math.max(0, e.specialCd - dt);
      e.slowTimer = Math.max(0, (e.slowTimer || 0) - dt);

      // Stealth confuses enemies
      if (player.stealthTimer > 0) continue;

      const dx = player.x - e.x, dy = player.y - e.y, dist = Math.hypot(dx, dy) || 1;
      e.facingLeft = dx < 0;
      const curSpeed = e.slowTimer > 0 ? e.speed * 0.25 : e.speed;
      const keepDist = e.ranged ? 220 : 28;
      if (dist > keepDist) {
        e.x += (dx / dist) * curSpeed * dt;
        e.y += (dy / dist) * curSpeed * dt;
        e.walkT += dt * 8;
        resolveCollisions(e);
      }

      if (e.bomber && dist <= e.radius + 36) {
        // Chitauri Bomber kamikaze blast!
        slashes.push({ x: e.x, y: e.y, r: 90, ring: true, color: '#f97316', life: 0.25, maxLife: 0.25 });
        spawnPixels(e.x, e.y, '#f97316', 18, 220, 5);
        AudioFX.explode();
        damagePlayer(e.dmg);
        e.hp = 0;
        continue;
      } else if (e.caster && dist < 440 && e.atkCd <= 0 && e.slowTimer <= 0.1) {
        // Void Mage conjures ground telegraph!
        e.atkCd = 3.2;
        telegraphs.push({ x: player.x, y: player.y, r: 58, dmg: e.dmg, color: '#f472b6', life: 1.0, maxLife: 1.0 });
      } else if (e.ranged && dist < 480 && e.atkCd <= 0 && e.slowTimer <= 0.1) {
        e.atkCd = e.isBoss ? (e.phase === 3 ? 0.85 : 1.25) : 1.8;
        const baseA = Math.atan2(dy, dx);
        const shots = e.isBoss ? (e.phase >= 2 ? 5 : 3) : (e.twin ? 2 : 1);
        for (let s = 0; s < shots; s++) {
          const offset = (s - (shots - 1) / 2) * 0.22;
          projectiles.push({
            from: 'enemy', x: e.x, y: e.y,
            vx: Math.cos(baseA + offset) * (e.isBoss ? 360 : 300),
            vy: Math.sin(baseA + offset) * (e.isBoss ? 360 : 300),
            r: e.isBoss ? 9 : 6, dmg: e.dmg,
            color: e.type === 'doom' ? (e.phase === 3 ? '#facc15' : '#10b981') : '#ef4444', life: 2.2
          });
        }
      } else if (!e.ranged && dist <= e.radius + 24 && e.atkCd <= 0) {
        e.atkCd = 0.95;
        damagePlayer(e.dmg);
      }

      // UNIQUE BOSS SPECIAL PATTERNS!
      if (e.isBoss && e.specialCd <= 0 && e.slowTimer <= 0.1) {
        e.specialCd = e.phase === 3 ? 2.5 : 3.6;
        if (e.type === 'ultron') {
          const a = Math.atan2(player.y - e.y, player.x - e.x);
          const ex = e.x + Math.cos(a) * 520, ey = e.y + Math.sin(a) * 520;
          beams.push({ x1: e.x, y1: e.y, x2: ex, y2: ey, color: '#ef4444', width: 16, life: 0.3, maxLife: 0.3 });
          if (distPointToSegment(player.x, player.y, e.x, e.y, ex, ey) <= 30) damagePlayer(e.dmg * 1.2);
          for (let k = 0; k < 6; k++) {
            const ra = animClock + (Math.PI * 2 * k) / 6;
            projectiles.push({ from: 'enemy', x: e.x, y: e.y, vx: Math.cos(ra) * 320, vy: Math.sin(ra) * 320, r: 8, dmg: e.dmg * 0.85, color: '#ef4444', life: 2.0 });
          }
          if (enemies.length < 8) spawnEnemy('doombot', e.x + 80, e.y + 40, 0.85);
        } else if (e.type === 'thanos') {
          player.x += (e.x - player.x) * 0.2; player.y += (e.y - player.y) * 0.2;
          resolveCollisions(player);
          spawnText(e.x, e.y - 36, 'MANOPLA DO INFINITO!', '#facc15', 9);
          for (let k = 0; k < 10; k++) {
            const ra = animClock + (Math.PI * 2 * k) / 10;
            projectiles.push({ from: 'enemy', x: e.x, y: e.y, vx: Math.cos(ra) * 310, vy: Math.sin(ra) * 310, r: 9, dmg: e.dmg * 0.9, color: '#a855f7', life: 2.2 });
          }
          for (let k = 0; k < 3; k++) {
            telegraphs.push({ x: player.x + (Math.random() - 0.5) * 160, y: player.y + (Math.random() - 0.5) * 160, r: 74, dmg: e.dmg * 1.35, color: '#f97316', life: 0.95, maxLife: 0.95 });
          }
        } else if (e.type === 'vespera' || e.type === 'morriga' || e.type === 'malcora') {
          // Witch Bullet-Hell Ring + Fire/Void Telegraph
          const col = e.type === 'malcora' ? '#f97316' : (e.type === 'vespera' ? '#c084fc' : '#34d399');
          for (let k = 0; k < 8; k++) {
            const a = animClock + (Math.PI * 2 * k) / 8;
            projectiles.push({ from: 'enemy', x: e.x, y: e.y, vx: Math.cos(a) * 280, vy: Math.sin(a) * 280, r: 8, dmg: e.dmg * 0.85, color: col, life: 2.2 });
          }
          telegraphs.push({ x: player.x, y: player.y, r: 72, dmg: e.dmg * 1.3, color: col, life: 0.95, maxLife: 0.95 });
        } else if (e.type === 'doom') {
          // Doctor Doom Multi-Phase Signature Attacks!
          const count = e.phase === 3 ? 12 : (e.phase === 2 ? 8 : 0);
          const col = e.phase === 3 ? '#facc15' : '#10b981';
          for (let k = 0; k < count; k++) {
            const a = animClock + (Math.PI * 2 * k) / count;
            projectiles.push({ from: 'enemy', x: e.x, y: e.y, vx: Math.cos(a) * 330, vy: Math.sin(a) * 330, r: 9, dmg: e.dmg * 0.9, color: col, life: 2.2 });
          }
          const strikes = e.phase === 3 ? 3 : 1;
          for (let k = 0; k < strikes; k++) {
            telegraphs.push({ x: player.x + (Math.random() - 0.5) * 150, y: player.y + (Math.random() - 0.5) * 150, r: 72, dmg: e.dmg * 1.35, color: col, life: 0.9, maxLife: 0.9 });
          }
        } else {
          // Sentinel Prime: laser sweep + 2 targeted sky strikes
          for (let k = 0; k < 2; k++) {
            telegraphs.push({ x: player.x + (Math.random() - 0.5) * 130, y: player.y + (Math.random() - 0.5) * 130, r: 68, dmg: e.dmg * 1.3, color: '#ef4444', life: 0.95, maxLife: 0.95 });
          }
        }
      }
    }

    // Projectiles (Boomerang, Ricochet Shield, Cluster Rock, Homing Missiles)
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];

      if (p.kind === 'boomerang' || (p.kind === 'ricochet' && p.returning)) {
        p.outTime -= dt;
        if (p.outTime <= 0 && !p.returning) {
          p.returning = true;
          p.hitSet = new Set();
        }
        if (p.returning && player) {
          const dx = player.x - p.x, dy = player.y - p.y, dist = Math.hypot(dx, dy);
          if (dist < 32) { projectiles.splice(i, 1); continue; }
          p.vx = (dx / dist) * 860; p.vy = (dy / dist) * 860;
        }
      } else if (p.kind === 'missile') {
        let best = null, bestD = 560;
        enemies.forEach(e => { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bestD) { bestD = d; best = e; } });
        if (best) {
          const desired = Math.atan2(best.y - p.y, best.x - p.x);
          const cur = Math.atan2(p.vy, p.vx);
          let diff = desired - cur;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const nextA = cur + Math.max(-7.5 * dt, Math.min(7.5 * dt, diff));
          p.vx = Math.cos(nextA) * p.speed; p.vy = Math.sin(nextA) * p.speed;
        }
        if (Math.random() < 0.65) {
          particles.push({ x: p.x, y: p.y, vx: -p.vx * 0.12, vy: -p.vy * 0.12, size: 3, color: Math.random() < 0.5 ? '#f97316' : '#cbd5e1', life: 0.22, maxLife: 0.22 });
        }
      }

      if (p.kind === 'boomerang' && p.shape === 'axe' && Math.random() < 0.25 && enemies.length > 0) {
        // Thor Stormbreaker arcs lightning to nearby enemies while flying!
        const near = enemies.find(e => Math.hypot(e.x - p.x, e.y - p.y) < 170);
        if (near) {
          lightningArcs.push({ x1: p.x, y1: p.y, x2: near.x, y2: near.y, color: '#38bdf8', life: 0.14, maxLife: 0.14 });
          damageEnemy(near, p.dmg * 0.32, '#38bdf8');
        }
      }
      if (p.kind === 'hadronBall') {
        if (Math.random() < 0.45 && enemies.length > 0) {
          const near = enemies.find(e => Math.hypot(e.x - p.x, e.y - p.y) < 220);
          if (near) {
            lightningArcs.push({ x1: p.x, y1: p.y, x2: near.x, y2: near.y, color: '#38bdf8', life: 0.16, maxLife: 0.16 });
            damageEnemy(near, p.dmg * 0.22, '#38bdf8');
          }
        }
        if (p.life <= dt * 1.5) {
          spawnExplosion(p.x, p.y, 270, p.dmg, '#38bdf8');
          projectiles.splice(i, 1);
          continue;
        }
      }
      if (p.kind === 'pymDisc') {
        p.r = Math.min(p.maxR || 22, p.r + 30 * dt);
      } else if (p.kind === 'arcAxe') {
        p.vy += 680 * dt; // Parabolic Vampire Survivors Axe gravity!
      } else if (p.kind === 'flame' && Math.random() < 0.6) {
        particles.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 40, vy: -30, size: 4, color: '#fde047', life: 0.18, maxLife: 0.18 });
      }
      const projSpdFactor = (activeSpells.jupiter || activeSpells.mars) ? 0.65 : 1;
      p.x += p.vx * projSpdFactor * dt; p.y += p.vy * projSpdFactor * dt; p.life -= dt;
      const isReturnable = p.kind === 'boomerang' || p.kind === 'ricochet';
      const hitWall = p.x < 24 || p.x > ARENA_W - 24 || p.y < 24 || p.y > ARENA_H - 24 || (!isReturnable && pointHitsObstacle(p.x, p.y));
      if (p.life <= 0 || hitWall) {
        if (p.explosive && hitWall) spawnExplosion(p.x, p.y, p.explosive, p.dmg * 0.85, p.color);
        else spawnPixels(p.x, p.y, p.color, 4, 90, 3);
        projectiles.splice(i, 1);
        continue;
      }

      if (p.from === 'player') {
        let removed = false;
        for (let j = 0; j < enemies.length; j++) {
          const e = enemies[j];
          if (p.hitSet && p.hitSet.has(e)) continue;
          if (Math.hypot(e.x - p.x, e.y - p.y) <= e.radius + p.r) {
            if (p.kind === 'cluster') {
              // Thing's Boulder splits into 5 rock shards!
              spawnExplosion(p.x, p.y, 75, p.dmg, '#ea580c');
              for (let s = 0; s < 5; s++) {
                const sa = (Math.PI * 2 * s) / 5;
                projectiles.push({ from: 'player', x: p.x, y: p.y, vx: Math.cos(sa) * 480, vy: Math.sin(sa) * 480, r: 8, dmg: p.dmg * 0.55, color: '#fb923c', explosive: 48, life: 0.45 });
              }
              projectiles.splice(i, 1); removed = true; break;
            }
            if (p.explosive) {
              spawnExplosion(p.x, p.y, p.explosive, p.dmg, p.color);
              if (p.leaveFire) zones.push({ x: p.x, y: p.y, r: 58, color: '#f97316', dmg: p.dmg * 0.4, tick: 0, life: 3.0, maxLife: 3.0 });
              projectiles.splice(i, 1); removed = true; break;
            }
            damageEnemy(e, p.dmg, p.color);
            if (p.knockback) {
              const ka = Math.atan2(p.vy, p.vx);
              e.x += Math.cos(ka) * p.knockback;
              e.y += Math.sin(ka) * p.knockback;
              resolveCollisions(e);
            }
            if (p.slow) {
              e.slowTimer = Math.max(e.slowTimer || 0, p.slow);
              spawnText(e.x, e.y - e.radius - 10, 'PRESO!', '#f8fafc', 7);
            }
            if (p.hitSet) p.hitSet.add(e);

            if (p.kind === 'samBasicShield') {
              // Ricochet to nearest unhit enemy; disappears after 2-3 ricochets (or if no unhit target nearby)!
              if (p.bouncesLeft > 0) {
                let next = null, bestD = 380;
                enemies.forEach(o => {
                  if (o !== e && o.hp > 0 && !p.hitSet.has(o)) {
                    const d = Math.hypot(o.x - p.x, o.y - p.y);
                    if (d < bestD) { bestD = d; next = o; }
                  }
                });
                if (next) {
                  p.bouncesLeft--;
                  const a = Math.atan2(next.y - p.y, next.x - p.x);
                  p.vx = Math.cos(a) * 800;
                  p.vy = Math.sin(a) * 800;
                  p.life = Math.max(p.life, 0.7);
                  spawnPixels(p.x, p.y, '#38bdf8', 6, 120, 3);
                  break;
                }
              }
              spawnPixels(p.x, p.y, '#f8fafc', 10, 140, 4);
              projectiles.splice(i, 1);
              removed = true;
              break;
            }

            if (p.kind === 'ricochet' && !p.returning) {
              p.bouncesLeft--;
              let next = null, bestD = 340;
              enemies.forEach(o => {
                if (o !== e && o.hp > 0 && !p.hitSet.has(o)) {
                  const d = Math.hypot(o.x - p.x, o.y - p.y);
                  if (d < bestD) { bestD = d; next = o; }
                }
              });
              if (next && p.bouncesLeft > 0) {
                const a = Math.atan2(next.y - p.y, next.x - p.x);
                p.vx = Math.cos(a) * 820; p.vy = Math.sin(a) * 820;
              } else {
                p.returning = true;
              }
              break;
            }

            if (p.pierce > 0) { p.pierce--; }
            else { projectiles.splice(i, 1); removed = true; break; }
          }
        }
        if (removed) continue;
      } else {
        if (Math.hypot(player.x - p.x, player.y - p.y) <= 22 + p.r) {
          damagePlayer(p.dmg);
          projectiles.splice(i, 1);
          continue;
        }
        if (SquadNet.isHost() && remotePlayers.size > 0) {
          let hitRp = false;
          remotePlayers.forEach(rp => {
            if (!hitRp && !rp.downed && Math.hypot(rp.x - p.x, rp.y - p.y) <= 22 + p.r) {
              damageRemotePlayer(rp, p.dmg);
              hitRp = true;
            }
          });
          if (hitRp) { projectiles.splice(i, 1); continue; }
        }
      }
    }

    // Zones (pull / freeze / burn)
    for (let i = zones.length - 1; i >= 0; i--) {
      const z = zones[i];
      z.life -= dt; z.tick -= dt;
      if (z.tick <= 0) {
        z.tick = 0.4;
        enemies.forEach(e => {
          if (Math.hypot(e.x - z.x, e.y - z.y) <= z.r + e.radius) {
            damageEnemy(e, z.dmg, z.color);
            if (z.pull) { e.x += (z.x - e.x) * 0.22; e.y += (z.y - e.y) * 0.22; }
            if (z.freeze) { e.slowTimer = Math.max(e.slowTimer || 0, 2.2); }
          }
        });
      }
      if (z.life <= 0) zones.splice(i, 1);
    }

    for (let i = telegraphs.length - 1; i >= 0; i--) {
      const t = telegraphs[i];
      t.life -= dt;
      if (t.life <= 0) { spawnSkyLightning(t.x, t.y, t.dmg, t.color, false); telegraphs.splice(i, 1); }
    }

    // Interactive Arena Hazards (Void Portals & Explosive Barrels/Crystals)
    portalCooldown = Math.max(0, portalCooldown - dt);
    hazards.forEach(hz => {
      if (hz.kind === 'portal' && portalCooldown <= 0 && Math.hypot(player.x - hz.x, player.y - hz.y) < hz.r + 12) {
        portalCooldown = 1.6;
        spawnPixels(player.x, player.y, hz.color, 16, 180, 4);
        player.x = hz.tx; player.y = hz.ty;
        spawnPixels(player.x, player.y, hz.color, 18, 190, 4);
        spawnText(player.x, player.y - 34, 'PORTAL!', hz.color, 9);
        AudioFX.dash();
      } else if (hz.kind === 'barrel') {
        if (hz.respawn > 0) {
          hz.respawn -= dt;
        } else {
          // Check if any player projectile hits the explosive barrel/crystal!
          for (let j = projectiles.length - 1; j >= 0; j--) {
            const p = projectiles[j];
            if (p.from === 'player' && Math.hypot(p.x - hz.x, p.y - hz.y) <= hz.r + p.r) {
              hz.respawn = 16;
              spawnExplosion(hz.x, hz.y, 175, player.def.dmg * 3.8, hz.color);
              spawnText(hz.x, hz.y - 26, 'BOOM!', '#facc15', 11);
              projectiles.splice(j, 1);
              break;
            }
          }
        }
      }
    });

    // Stark Supply Crates Pickup (Super Power-Ups + Global XP Magnet!)
    for (let i = crates.length - 1; i >= 0; i--) {
      const cr = crates[i];
      cr.life -= dt;
      if (Math.hypot(player.x - cr.x, player.y - cr.y) <= 44) {
        AudioFX.levelUp();
        spawnPixels(cr.x, cr.y, '#facc15', 22, 220, 5);
        spawnLightFlash(cr.x, cr.y, 160, '#facc15', 0.35);
        const roll = Math.floor(Math.random() * 4);
        if (roll === 0) {
          player.overdriveTimer = 8.0;
          showWaveBanner('CÁPSULA STARK: OVERDRIVE 2X DANO (8s)!', 2.0);
        } else if (roll === 1) {
          // Global XP Vacuum!
          pickups.forEach(pk => { if (pk.kind === 'xp') { pk.vacuum = true; } });
          showWaveBanner('CÁPSULA STARK: ÍMÃ GLOBAL DE XP!', 2.0);
        } else if (roll === 2) {
          player.shield = Math.min(200, player.shield + 120);
          player.hp = Math.min(player.maxHp, player.hp + Math.round(player.maxHp * 0.4));
          showWaveBanner('CÁPSULA STARK: ESCUDO VIBRANIUM + CURA!', 2.0);
        } else {
          player.frenzyTimer = 8.0;
          showWaveBanner('CÁPSULA STARK: FRENESI QUÂNTICO (8s)!', 2.0);
        }
        crates.splice(i, 1);
        continue;
      }
      if (cr.life <= 0) crates.splice(i, 1);
    }

    for (let i = pickups.length - 1; i >= 0; i--) {
      const pk = pickups[i];
      pk.life -= dt;
      if (activeSpells.jupiter) pk.y = Math.min(ARENA_H - 40, pk.y + 42 * dt);
      if (activeSpells.mars) pk.y = Math.max(40, pk.y - 42 * dt);
      const magnetRange = pk.vacuum ? 9999 : (95 * (runMods.magnetMult || 1) * ((activeSpells.jupiter || activeSpells.mars) ? 2 : 1));
      const distP = Math.hypot(player.x - pk.x, player.y - pk.y);
      if (distP < magnetRange && distP > 1) {
        const pullSpd = pk.vacuum ? 620 : 340;
        pk.x += ((player.x - pk.x) / distP) * pullSpd * dt;
        pk.y += ((player.y - pk.y) / distP) * pullSpd * dt;
      }
      if (distP <= 38) {
        if (pk.kind === 'xp') {
          AudioFX.xp();
          gainXp(pk.val || 22);
        } else if (pk.kind === 'hp') {
          AudioFX.pickup();
          player.hp = Math.min(player.maxHp, player.hp + 45);
          spawnText(player.x, player.y - 28, '+45 HP', '#4ade80', 9);
        } else {
          AudioFX.pickup();
          gainUlt(22);
          spawnText(player.x, player.y - 28, '+ULT', '#facc15', 9);
        }
        pickups.splice(i, 1); continue;
      }
      if (pk.life <= 0) pickups.splice(i, 1);
    }

    for (let i = elasticArms.length - 1; i >= 0; i--) { elasticArms[i].life -= dt; if (elasticArms[i].life <= 0) elasticArms.splice(i, 1); }
    for (let i = slashes.length - 1; i >= 0; i--) { slashes[i].life -= dt; if (slashes[i].life <= 0) slashes.splice(i, 1); }
    for (let i = beams.length - 1; i >= 0; i--) { beams[i].life -= dt; if (beams[i].life <= 0) beams.splice(i, 1); }
    for (let i = lightningArcs.length - 1; i >= 0; i--) { lightningArcs[i].life -= dt; if (lightningArcs[i].life <= 0) lightningArcs.splice(i, 1); }
    for (let i = skyStrikes.length - 1; i >= 0; i--) { skyStrikes[i].life -= dt; if (skyStrikes[i].life <= 0) skyStrikes.splice(i, 1); }
    for (let i = afterimages.length - 1; i >= 0; i--) { afterimages[i].life -= dt; if (afterimages[i].life <= 0) afterimages.splice(i, 1); }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      if (activeSpells.jupiter) pt.vy += 260 * dt;
      if (activeSpells.mars) pt.vy -= 260 * dt;
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) { const ft = floatingTexts[i]; ft.y += ft.vy * dt; ft.life -= dt; if (ft.life <= 0) floatingTexts.splice(i, 1); }
    for (let i = decals.length - 1; i >= 0; i--) { decals[i].life -= dt; if (decals[i].life <= 0) decals.splice(i, 1); }
    for (let i = lightFlashes.length - 1; i >= 0; i--) { lightFlashes[i].life -= dt; if (lightFlashes[i].life <= 0) lightFlashes.splice(i, 1); }

    embers.forEach(em => { em.x += em.vx * dt; em.y += em.vy * dt; if (em.y < 0) { em.y = ARENA_H; em.x = Math.random() * ARENA_W; } if (em.x < 0) em.x = ARENA_W; if (em.x > ARENA_W) em.x = 0; });
    fogWisps.forEach(fw => { fw.x += fw.vx * dt; fw.y += fw.vy * dt; if (fw.x > ARENA_W + fw.r) fw.x = -fw.r; if (fw.y < -fw.r) fw.y = ARENA_H + fw.r; if (fw.y > ARENA_H + fw.r) fw.y = -fw.r; });

    ultFlash = Math.max(0, ultFlash - dt * 1.4);
    waveBanner = Math.max(0, waveBanner - dt);

    camera.x += (player.x - camera.x) * Math.min(1, dt * 8);
    camera.y += (player.y - camera.y) * Math.min(1, dt * 8);
    camera.x = Math.max(canvas.width / 2, Math.min(ARENA_W - canvas.width / 2, camera.x));
    camera.y = Math.max(canvas.height / 2, Math.min(ARENA_H - canvas.height / 2, camera.y));
    camera.shake = Math.max(0, camera.shake - dt * 28);

    if (enemies.length === 0 && !pendingTransition) {
      // Auto-revive fallen squadmates on wave clear!
      if (player.downed) { player.downed = false; player.hp = Math.round(player.maxHp * 0.6); }
      remotePlayers.forEach(rp => { if (rp.downed) { rp.downed = false; rp.hp = Math.round(rp.maxHp * 0.6); } });
      pendingTransition = true;
      if (selectedMode === 'story') {
        const ch = STORY_CHAPTERS[chapterIdx];
        if (waveInChapter < ch.waves) {
          waveInChapter++;
          setTimeout(() => { if (isRunning) { pendingTransition = false; spawnWave(); } }, 900);
        } else if (chapterIdx + 1 >= STORY_CHAPTERS.length) {
          endGame(true);
        } else {
          openUpgradeModal(() => { chapterIdx++; openStoryBriefing(); });
        }
      } else if (selectedMode === 'bossrush') {
        if (bossRushIdx + 1 >= BOSS_RUSH_ORDER.length) {
          unlockAchievement('boss_rush_win');
          endGame(true);
        } else {
          openUpgradeModal(() => {
            bossRushIdx++;
            player.hp = Math.min(player.maxHp, player.hp + Math.round(player.maxHp * 0.45));
            pendingTransition = false;
            spawnWave();
          });
        }
      } else {
        endlessWave++;
        if (endlessWave >= 5) unlockAchievement('survivor_5');
        if (endlessWave % 2 === 1) {
          openUpgradeModal(() => { pendingTransition = false; spawnWave(); });
        } else {
          setTimeout(() => { if (isRunning) { pendingTransition = false; spawnWave(); } }, 900);
        }
      }
    }
    // Host Broadcasts Authoritative World State to Squad (~25Hz)
    if (SquadNet.isHost() && remotePlayers.size > 0) {
      netSyncTimer -= dt;
      if (netSyncTimer <= 0) {
        netSyncTimer = 0.04;
        const playersPack = [
          { id: SquadNet.getMyId(), name: document.getElementById('squadNickInput')?.value || 'Host', heroId: player.def.id, x: Math.round(player.x), y: Math.round(player.y), hp: Math.ceil(player.hp), maxHp: player.maxHp, shield: Math.ceil(player.shield), facingLeft: player.facingLeft, moving: player.moving, downed: !!player.downed }
        ];
        remotePlayers.forEach((rp, pid) => {
          playersPack.push({ id: pid, name: rp.name, heroId: rp.def.id, x: Math.round(rp.x), y: Math.round(rp.y), hp: Math.ceil(rp.hp), maxHp: rp.maxHp, shield: 0, facingLeft: rp.facingLeft, moving: rp.moving, downed: !!rp.downed });
        });
        SquadNet.hostSendState({
          arena: selectedArena,
          score, kills, chapterIdx, endlessWave,
          waveBannerText, waveBanner: Number(waveBanner.toFixed(2)),
          players: playersPack,
          enemies: enemies.slice(0, 60).map(e => ({ type: e.type, name: e.name, x: Math.round(e.x), y: Math.round(e.y), hp: Math.ceil(e.hp), maxHp: e.maxHp, isBoss: e.isBoss, phase: e.phase, radius: e.radius, facingLeft: e.facingLeft, hitFlash: e.hitFlash > 0 })),
          projectiles: projectiles.slice(0, 80).map(p => ({ x: Math.round(p.x), y: Math.round(p.y), vx: Math.round(p.vx), vy: Math.round(p.vy), r: p.r, color: p.color, kind: p.kind, shape: p.shape }))
        });
      }
    }

    updateHUD();
    updateSquadHUD();
  }

  function updateSquadHUD() {
    const el = document.getElementById('squadHudList');
    if (!el) return;
    if (!SquadNet.isOnline() || remotePlayers.size === 0) {
      el.classList.add('hidden');
      return;
    }
    el.classList.remove('hidden');
    let html = `<div class="font-pixel text-[7px] text-cyan-300 mb-1">SQUAD ONLINE (${remotePlayers.size + 1}/5)</div>`;
    remotePlayers.forEach(rp => {
      const pct = Math.max(0, Math.min(100, (rp.hp / rp.maxHp) * 100));
      html += `
        <div class="flex items-center justify-between gap-2">
          <span class="truncate font-bold ${rp.downed ? 'text-red-400' : 'text-cyan-100'}">${rp.name} <span class="text-slate-400 text-[10px]">(${rp.def.name})</span></span>
          <span class="font-pixel text-[7px] ${rp.downed ? 'text-red-400' : 'text-emerald-300'}">${rp.downed ? 'CAÍDO' : Math.ceil(rp.hp)}</span>
        </div>
        <div class="h-1.5 bg-slate-800 overflow-hidden"><div class="h-full ${rp.downed ? 'bg-red-500' : 'bg-cyan-400'}" style="width:${pct}%"></div></div>
      `;
    });
    el.innerHTML = html;
  }

  // ==================== HUD UPDATE ====================
  function updateHUD() {
    if (!player) return;
    document.getElementById('hudHpText').textContent = `${Math.ceil(player.hp)} / ${player.maxHp}${player.shield > 0 ? ` (+${Math.ceil(player.shield)})` : ''}`;
    document.getElementById('hudHpBar').style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    document.getElementById('hudShieldBar').style.width = `${Math.min(100, (player.shield / player.maxHp) * 100)}%`;

    const ultPct = Math.floor(player.ult);
    document.getElementById('hudUltText').textContent = `${ultPct}%`;
    document.getElementById('hudUltBar').style.width = `${ultPct}%`;
    document.getElementById('hudLevelText').textContent = `NV ${player.level}`;
    document.getElementById('hudXpText').textContent = `${Math.floor(player.xp)} / ${player.xpNext} XP`;
    document.getElementById('hudXpBar').style.width = `${Math.min(100, (player.xp / player.xpNext) * 100)}%`;
    document.getElementById('hudScore').textContent = score;
    document.getElementById('hudKills').textContent = kills;
    document.getElementById('hudWaveLabel').textContent = selectedMode === 'story'
      ? `CAP ${chapterIdx + 1}/${STORY_CHAPTERS.length}`
      : (selectedMode === 'bossrush' ? `BOSS ${bossRushIdx + 1}/${BOSS_RUSH_ORDER.length}` : `ONDA ${endlessWave}`);

    // Combo Box Update
    const cBox = document.getElementById('comboBox');
    if (combo >= 2 && comboTimer > 0) {
      cBox.classList.remove('hidden');
      const rank = combo >= 40 ? 'SS' : (combo >= 25 ? 'S' : (combo >= 15 ? 'A' : (combo >= 8 ? 'B' : 'C')));
      const bonusTxt = combo >= 30 ? '+35% ULT' : (combo >= 15 ? '+20% ULT' : (combo >= 6 ? '+10% ULT' : 'AQUECENDO'));
      document.getElementById('comboRank').textContent = rank;
      document.getElementById('comboCount').textContent = `${combo}x COMBO`;
      document.getElementById('comboBonus').textContent = bonusTxt;
      document.getElementById('comboBar').style.width = `${Math.min(100, (comboTimer / 3.2) * 100)}%`;
    } else {
      cBox.classList.add('hidden');
    }

    const setCd = (idOv, idTxt, idTouch, cur, max) => {
      const pct = max > 0 ? Math.min(100, (cur / max) * 100) : 0;
      const ov = document.getElementById(idOv);
      if (ov) ov.style.height = `${pct}%`;
      const txt = cur > 0.05 ? cur.toFixed(1) : 'OK';
      document.getElementById(idTxt).textContent = txt;
      document.getElementById(idTouch).textContent = txt;
    };

    const atkMax = player.def.cdAtk * runMods.cdMult;
    const ovAtk = document.getElementById('cdOverlayAtk');
    const txtAtk = document.getElementById('cdTextAtk');
    if (ovAtk && txtAtk) {
      ovAtk.style.height = atkMax > 0.35 ? `${Math.min(100, (player.cdAtk / atkMax) * 100)}%` : '0%';
      txtAtk.textContent = (atkMax > 0.35 && player.cdAtk > 0.05) ? player.cdAtk.toFixed(1) : 'OK';
    }
    setCd('cdOverlayQ', 'cdTextQ', 'tCdTextQ', player.cdQ, player.def.qCd * runMods.cdMult);
    setCd('cdOverlayE', 'cdTextE', 'tCdTextE', player.cdE, player.def.eCd * runMods.cdMult);
    setCd('cdOverlaySpace', 'cdTextSpace', 'tCdTextSpace', player.cdDash, 2.5 * runMods.cdMult);

    document.getElementById('cdTextR').textContent = ultPct >= 100 ? 'OK!' : `${ultPct}%`;
    document.getElementById('tCdTextR').textContent = ultPct >= 100 ? 'OK!' : `${ultPct}%`;
    document.getElementById('slotR').classList.toggle('ult-ready', ultPct >= 100);
    document.getElementById('touchR').classList.toggle('ult-ready', ultPct >= 100);

    const boss = enemies.find(e => e.isBoss);
    const bossHud = document.getElementById('bossHud');
    if (boss) {
      bossHud.classList.remove('hidden');
      document.getElementById('bossName').textContent = boss.name;
      document.getElementById('bossPhase').textContent = boss.type === 'doom' ? `FASE ${boss.phase}/3` : 'CHEFE';
      document.getElementById('bossHpBar').style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    } else {
      bossHud.classList.add('hidden');
    }

    // Active Temporary Buff Timers HUD
    const buffEl = document.getElementById('activeBuffsStrip');
    if (buffEl) {
      const buffs = [];
      if (player.overdriveTimer > 0) buffs.push({ txt: `2X DANO ${player.overdriveTimer.toFixed(1)}s`, col: 'border-amber-400 text-amber-200' });
      if (player.frenzyTimer > 0) buffs.push({ txt: `FRENESI ${player.frenzyTimer.toFixed(1)}s`, col: 'border-cyan-400 text-cyan-200' });
      if (player.berserkTimer > 0) buffs.push({ txt: `BERSERK ${player.berserkTimer.toFixed(1)}s`, col: 'border-red-400 text-red-200' });
      if (player.giantTimer > 0 && player.giantTimer < 50) buffs.push({ txt: `GIGANTE ${player.giantTimer.toFixed(1)}s`, col: 'border-orange-400 text-orange-200' });
      if (player.stealthTimer > 0) buffs.push({ txt: `INVISÍVEL ${player.stealthTimer.toFixed(1)}s`, col: 'border-purple-400 text-purple-200' });
      if (buffs.length === 0) { buffEl.classList.add('hidden'); buffEl.innerHTML = ''; }
      else {
        buffEl.classList.remove('hidden');
        buffEl.innerHTML = buffs.map(b => `<span class="pixel-box bg-slate-950/90 border ${b.col} px-1.5 py-0.5 font-pixel text-[7px]">${b.txt}</span>`).join('');
      }
    }
  }

  // ==================== RENDER ====================
  function render() {
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, 0, w, h);
    if (!isRunning || !player) return;

    const shakeX = camera.shake > 0 ? (Math.random() - 0.5) * camera.shake : 0;
    const shakeY = camera.shake > 0 ? (Math.random() - 0.5) * camera.shake : 0;

    ctx.save();
    if (activeSpells.spin) {
      ctx.translate(w / 2, h / 2);
      ctx.rotate(Math.sin(animClock * 0.9) * 0.08);
      ctx.translate(-w / 2, -h / 2);
    }
    ctx.translate(Math.round(w / 2 - camera.x + shakeX), Math.round(h / 2 - camera.y + shakeY));

    if (floorCanvas) ctx.drawImage(floorCanvas, 0, 0);

    // Center Multiverse Seal
    ctx.save();
    ctx.translate(ARENA_W / 2, ARENA_H / 2);
    const sealCol = selectedArena === 'xmansion' ? '#38bdf8' : (selectedArena === 'void' ? '#c084fc' : '#10b981');
    ctx.strokeStyle = sealCol;
    ctx.globalAlpha = 0.22 + 0.14 * Math.sin(animClock * 3.2);
    ctx.lineWidth = 3;
    ctx.rotate(animClock * 0.22);
    ctx.beginPath(); ctx.arc(0, 0, 142, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(-96, -96, 192, 192);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-96, -96, 192, 192);
    ctx.restore();

    // Arena Dynamic Braziers / Crystals
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    torches.forEach((t, idx) => {
      const flick = 0.85 + 0.15 * Math.sin(animClock * 9 + idx * 1.7);
      const gr = ctx.createRadialGradient(t.x, t.y, 4, t.x, t.y, 115 * flick);
      gr.addColorStop(0, t.color + '88'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(t.x, t.y, 115 * flick, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(t.x, t.y - 3 + Math.sin(animClock * 14 + idx) * 2, 5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    // Decals
    decals.forEach(dc => {
      ctx.save();
      ctx.globalAlpha = Math.min(0.42, (dc.life / dc.maxLife) * 0.45);
      ctx.fillStyle = '#020617';
      ctx.beginPath(); ctx.ellipse(Math.round(dc.x), Math.round(dc.y + 8), dc.r, dc.r * 0.65, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = dc.color; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    });

    // Enhanced HD-2D Zones (Rotating Runes / Cryo Crystals / Vortex Spirals!)
    zones.forEach(z => {
      ctx.save();
      ctx.translate(z.x, z.y);
      ctx.globalAlpha = 0.22 + 0.08 * Math.sin(animClock * 8);
      const zg = ctx.createRadialGradient(0, 0, 8, 0, 0, z.r);
      zg.addColorStop(0, z.color); zg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = zg;
      ctx.beginPath(); ctx.arc(0, 0, z.r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = z.color; ctx.lineWidth = 3;
      ctx.rotate(animClock * (z.pull ? -2.2 : 1.4));
      ctx.setLineDash([14, 10]);
      ctx.beginPath(); ctx.arc(0, 0, z.r, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      if (z.freeze) {
        // Cryo snowflake cross
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
        for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-z.r * 0.65, 0); ctx.lineTo(z.r * 0.65, 0); ctx.stroke(); }
      }
      ctx.restore();
    });

    // Enhanced Proximity Mines with Radar Ring!
    mines.forEach(m => {
      ctx.save();
      const pulse = 0.5 + 0.5 * Math.sin(animClock * 14);
      ctx.strokeStyle = m.color; ctx.globalAlpha = 0.28 + pulse * 0.25; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(m.x, m.y, 26 + pulse * 10, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(m.x, m.y, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = m.color; ctx.beginPath(); ctx.arc(m.x, m.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    });

    // Enhanced Curved Tsunami / Pegasus Energy Waves with Foam Crest!
    waves.forEach(wv => {
      ctx.save();
      ctx.translate(wv.x, wv.y);
      ctx.rotate(wv.ang);
      const wg = ctx.createLinearGradient(-22, 0, 18, 0);
      wg.addColorStop(0, 'rgba(6, 182, 212, 0)');
      wg.addColorStop(0.6, wv.color + 'bb');
      wg.addColorStop(1, '#ffffff');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(-22, -wv.width / 2);
      ctx.quadraticCurveTo(26, 0, -22, wv.width / 2);
      ctx.lineTo(6, wv.width / 2);
      ctx.quadraticCurveTo(44, 0, 6, -wv.width / 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    telegraphs.forEach(t => {
      const prog = 1 - (t.life / t.maxLife);
      ctx.save();
      ctx.strokeStyle = t.color; ctx.lineWidth = 3; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = t.color; ctx.globalAlpha = 0.25;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r * prog, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Interactive Arena Hazards Render (Void Portals & Explosive Barrels/Crystals)
    hazards.forEach(hz => {
      if (hz.kind === 'portal') {
        ctx.save();
        ctx.translate(hz.x, hz.y);
        ctx.rotate(animClock * 2.5);
        ctx.strokeStyle = hz.color; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, hz.r, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = hz.color + '44'; ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.strokeRect(-14, -14, 28, 28);
        ctx.restore();
      } else if (hz.kind === 'barrel' && hz.respawn <= 0) {
        ctx.save();
        ctx.translate(hz.x, hz.y);
        ctx.fillStyle = hz.color;
        ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-4, -4, 8, 8);
        ctx.restore();
      }
    });

    // Stark Supply Crates Render
    crates.forEach(cr => {
      const bob = Math.sin(animClock * 5) * 4;
      ctx.save();
      ctx.translate(Math.round(cr.x), Math.round(cr.y + bob));
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.globalAlpha = 0.5 + 0.35 * Math.sin(animClock * 8);
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0f172a'; ctx.fillRect(-14, -14, 28, 28);
      ctx.fillStyle = '#facc15'; ctx.fillRect(-12, -12, 24, 6);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(-4, -4, 8, 8);
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.strokeRect(-14, -14, 28, 28);
      ctx.restore();
    });

    pickups.forEach(pk => {
      const bob = Math.sin(animClock * 6) * 4;
      ctx.save();
      if (pk.kind === 'xp') {
        ctx.translate(pk.x, pk.y + bob);
        ctx.fillStyle = pk.val >= 50 ? '#facc15' : '#38bdf8';
        ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(6, 0); ctx.lineTo(0, 7); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();
      } else {
        ctx.fillStyle = pk.kind === 'hp' ? '#4ade80' : '#facc15';
        ctx.beginPath(); ctx.arc(pk.x, pk.y + bob, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
    });

    afterimages.forEach(ai => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ai.life * 2.5);
      drawPixelSprite(ctx, ai.sprite, ai.x, ai.y, 2.1, ai.facingLeft, 0, false);
      ctx.restore();
    });

    // Clones
    clones.forEach(cl => {
      ctx.save();
      ctx.globalAlpha = 0.72;
      drawPixelSprite(ctx, SPRITES[cl.heroId], cl.x, cl.y, 2.0, cl.facingLeft, Math.floor(animClock * 8) % 2, false);
      ctx.restore();
    });

    // Y-Sorted Entities
    const renderList = [];
    renderList.push({ kind: 'player', y: player.y, data: player });
    remotePlayers.forEach(rp => renderList.push({ kind: 'remote', y: rp.y, data: rp }));
    if (ally && ally.hp > 0) renderList.push({ kind: 'ally', y: ally.y, data: ally });
    enemies.forEach(e => renderList.push({ kind: 'enemy', y: e.y, data: e }));
    renderList.sort((a, b) => a.y - b.y);

    renderList.forEach(item => {
      if (item.kind === 'enemy') {
        const e = item.data;
        const sc = (e.type === 'doom' || e.type === 'thanos') ? 2.5 : (e.type === 'sentinel' || e.type === 'ultron' ? 2.3 : (e.isBoss ? 2.2 : 2.1));
        const wf = Math.floor(e.walkT) % 2;

        if (e.isBoss) {
          const bCol = e.type === 'doom' ? (e.phase === 3 ? '#facc15' : '#10b981')
            : (e.type === 'thanos' ? '#a855f7' : (e.type === 'ultron' ? '#ef4444' : (e.type === 'malcora' ? '#f97316' : (e.type === 'vespera' ? '#c084fc' : (e.type === 'morriga' ? '#34d399' : '#ef4444')))));
          ctx.save();
          const bGrad = ctx.createRadialGradient(e.x, e.y + 12, 8, e.x, e.y + 12, e.radius + 34);
          bGrad.addColorStop(0, bCol + '55'); bGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = bGrad;
          ctx.beginPath(); ctx.ellipse(Math.round(e.x), Math.round(e.y + 16), e.radius + 32, e.radius * 0.65 + 14, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = bCol; ctx.globalAlpha = 0.55; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(Math.round(e.x), Math.round(e.y + 16), e.radius + 12 + Math.sin(animClock * 7) * 3, (e.radius + 12) * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        drawPixelSprite(ctx, SPRITES[e.type], e.x, e.y, sc, e.facingLeft, wf, e.hitFlash > 0);
        if (e.slowTimer > 0) {
          ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2;
          ctx.strokeRect(e.x - 16, e.y - 16, 32, 32);
        }
        if (!e.isBoss && e.hp < e.maxHp) {
          ctx.fillStyle = '#0f172a'; ctx.fillRect(e.x - 18, e.y - 34, 36, 5);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(e.x - 17, e.y - 33, 34 * (e.hp / e.maxHp), 3);
        }
      } else if (item.kind === 'remote') {
        const rp = item.data;
        ctx.save();
        if (rp.downed) ctx.globalAlpha = 0.45;
        ctx.strokeStyle = rp.downed ? '#4ade80' : '#22d3ee';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(Math.round(rp.x), Math.round(rp.y + 14), 28, 14, 0, 0, Math.PI * 2); ctx.stroke();
        drawPixelSprite(ctx, SPRITES[rp.def.id], rp.x, rp.y, 2.1, rp.facingLeft, rp.moving ? Math.floor(rp.walkT || animClock * 8) % 2 : 0, rp.hitFlash > 0);
        // Squadmate Name & HP Bar
        ctx.globalAlpha = 1;
        ctx.font = '8px "Press Start 2P", monospace'; ctx.textAlign = 'center';
        ctx.fillStyle = '#000000'; ctx.fillText(rp.name, Math.round(rp.x) + 1, Math.round(rp.y - 39));
        ctx.fillStyle = rp.downed ? '#f87171' : '#67e8f9'; ctx.fillText(rp.downed ? `${rp.name} (CAÍDO)` : rp.name, Math.round(rp.x), Math.round(rp.y - 40));
        ctx.fillStyle = '#0f172a'; ctx.fillRect(rp.x - 20, rp.y - 34, 40, 5);
        ctx.fillStyle = rp.downed ? '#ef4444' : '#22d3ee'; ctx.fillRect(rp.x - 19, rp.y - 33, 38 * Math.max(0, rp.hp / rp.maxHp), 3);
        ctx.restore();
      } else if (item.kind === 'ally') {
        const al = item.data;
        ctx.save();
        ctx.strokeStyle = '#e879f9'; ctx.globalAlpha = 0.5; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(Math.round(al.x), Math.round(al.y + 14), 24, 12, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        drawPixelSprite(ctx, SPRITES[al.def.id], al.x, al.y, 1.9, al.facingLeft, Math.floor(al.walkT) % 2, false);
      } else {
        ctx.save();
        if (player.stealthTimer > 0) ctx.globalAlpha = 0.35;
        const pScale = player.giantTimer > 0 ? 4.0 : 2.2;
        const auraCol = player.berserkTimer > 0 ? '#ef4444' : player.def.color;
        const auraGrad = ctx.createRadialGradient(player.x, player.y + 14, 6, player.x, player.y + 14, 42 * (player.giantTimer > 0 ? 1.8 : 1));
        auraGrad.addColorStop(0, auraCol + '44'); auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath(); ctx.ellipse(Math.round(player.x), Math.round(player.y + 14), 40 * (player.giantTimer > 0 ? 1.8 : 1), 22 * (player.giantTimer > 0 ? 1.8 : 1), 0, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = auraCol; ctx.globalAlpha = 0.55; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(Math.round(player.x), Math.round(player.y + 8), 32, player.angle - 0.36, player.angle + 0.36); ctx.stroke();
        ctx.globalAlpha = player.stealthTimer > 0 ? 0.35 : 1;

        if (player.ult >= 100) {
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.ellipse(Math.round(player.x), Math.round(player.y + 14), 38 + Math.sin(animClock * 10) * 3, 20 + Math.sin(animClock * 10) * 2, 0, 0, Math.PI * 2); ctx.stroke();
        }
        if (player.shield > 0) {
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.globalAlpha = 0.65;
          ctx.beginPath(); ctx.arc(Math.round(player.x), Math.round(player.y), 30 * (player.giantTimer > 0 ? 1.7 : 1), 0, Math.PI * 2); ctx.stroke();
        }
        // Vampire Survivors Garlic / Repulsor Field Visual Aura
        if (runMods.vsPowers.garlic > 0) {
          const gRad = 105 + runMods.vsPowers.garlic * 18;
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.globalAlpha = 0.25 + 0.12 * Math.sin(animClock * 8);
          ctx.beginPath(); ctx.arc(Math.round(player.x), Math.round(player.y), gRad, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = 'rgba(56, 189, 248, 0.07)'; ctx.fill();
          ctx.globalAlpha = player.stealthTimer > 0 ? 0.35 : 1;
        }
        const wf = player.moving ? Math.floor(player.walkT) % 2 : 0;
        const atkP = player.atkAnim > 0 ? Math.sin((player.atkAnim / 0.16) * Math.PI) : 0;
        const lungeX = atkP * Math.cos(player.atkAnimDir || player.angle) * 11;
        const lungeY = atkP * Math.sin(player.atkAnimDir || player.angle) * 11;
        ctx.save();
        ctx.translate(Math.round(player.x + lungeX), Math.round(player.y + lungeY));
        if (atkP > 0) ctx.rotate(atkP * 0.22 * (player.atkSwingSign || 1));
        drawPixelSprite(ctx, SPRITES[getHeroSpriteKey(player.def.id)], 0, 0, pScale, player.facingLeft, wf, player.hitFlash > 0);
        ctx.restore();
        ctx.restore();
      }
    });

    // Orbitals Render
    orbitals.forEach(ob => {
      const ox = player.x + Math.cos(ob.angle) * ob.radius;
      const oy = player.y + Math.sin(ob.angle) * ob.radius;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(animClock * 8);
      if (ob.shape === 'ring' || ob.shape === 'mandala') {
        ctx.strokeStyle = ob.color; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
        if (ob.shape === 'mandala') ctx.strokeRect(-8, -8, 16, 16);
      } else {
        ctx.fillStyle = ob.color; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });

    // Elastic Stretched Arms (Mr. Fantastic)
    function drawElasticArm(x1, y1, x2, y2, fistR, bend) {
      const mx = (x1 + x2) / 2 - Math.sin(Math.atan2(y2 - y1, x2 - x1)) * bend;
      const my = (y1 + y2) / 2 + Math.cos(Math.atan2(y2 - y1, x2 - x1)) * bend;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(x2 - (x2 - mx) * 0.14, y2 - (y2 - my) * 0.14, fistR * 0.72, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f1c27d';
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x2, y2, fistR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    elasticArms.forEach(arm => {
      const prog = 1 - (arm.life / arm.maxLife);
      const ext = prog < 0.45 ? (prog / 0.45) : (1 - (prog - 0.45) / 0.55);
      const len = Math.max(12, arm.maxLen * ext);
      const ex = player.x + Math.cos(arm.ang) * len;
      const ey = player.y + Math.sin(arm.ang) * len;
      drawElasticArm(player.x, player.y, ex, ey, arm.fistSize, arm.bend * ext);
    });

    if (player.elasticSpinTimer > 0) {
      for (let b = 0; b < 4; b++) {
        const a = animClock * 13 + (Math.PI * b) / 2;
        drawElasticArm(player.x, player.y, player.x + Math.cos(a) * 195, player.y + Math.sin(a) * 195, 18, 28);
      }
    }

    // Projectiles Render (with Motion Trails!)
    projectiles.forEach(p => {
      // Dynamic motion trail behind projectile
      const spd = Math.hypot(p.vx, p.vy);
      if (spd > 80) {
        ctx.save();
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = 0.36;
        ctx.lineWidth = Math.max(3, p.r * 0.9);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.042, p.y - p.vy * 0.042);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(Math.round(p.x), Math.round(p.y));
      if (p.kind === 'boomerang' || p.kind === 'ricochet' || p.kind === 'arcAxe' || p.kind === 'samBasicShield') {
        ctx.rotate(animClock * 18);
        if (p.shape === 'shield') {
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
        } else if (p.shape === 'usShield') {
          ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
        } else if (p.shape === 'axe') {
          ctx.fillStyle = '#78350f'; ctx.fillRect(-3, -15, 6, 30);
          ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-10, -14, 20, 10);
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.strokeRect(-10, -14, 20, 10);
        } else if (p.shape === 'hammer') {
          ctx.fillStyle = '#78350f'; ctx.fillRect(-2, -12, 4, 24);
          ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-9, -12, 18, 9);
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.strokeRect(-9, -12, 18, 9);
        } else {
          ctx.strokeStyle = p.color; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (p.kind === 'missile') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-9, -3, 16, 6);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(4, -3, 5, 6);
        ctx.fillStyle = '#f97316'; ctx.fillRect(-13, -2, 5, 4);
      } else if (p.kind === 'card') {
        ctx.rotate(animClock * 16);
        ctx.fillStyle = '#f472b6'; ctx.fillRect(-6, -8, 12, 16);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.strokeRect(-6, -8, 12, 16);
      } else if (p.kind === 'cluster') {
        ctx.fillStyle = '#c2410c'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 3; ctx.stroke();
      } else if (p.kind === 'forceWave') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(-6, 0, p.r, -0.95, 0.95); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(-4, 0, p.r * 0.85, -0.8, 0.8); ctx.stroke();
      } else if (p.kind === 'ringShot') {
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, p.r - 3, 0, Math.PI * 2); ctx.stroke();
      } else if (p.kind === 'pymDisc') {
        ctx.rotate(animClock * 14);
        ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, p.r * 0.35, 0, Math.PI * 2); ctx.fill();
      } else if (p.kind === 'dagger') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#10b981';
        ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-8, -4); ctx.lineTo(-5, 0); ctx.lineTo(-8, 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#a7f3d0'; ctx.fillRect(-4, -1, 10, 2);
      } else if (p.kind === 'shard') {
        ctx.rotate(animClock * 20);
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(8, 0); ctx.lineTo(0, 10); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2; ctx.stroke();
      } else if (p.kind === 'arrow') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-14, -1.5, 24, 3);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(7, -4); ctx.lineTo(7, 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#a855f7'; ctx.fillRect(-16, -3.5, 5, 2); ctx.fillRect(-16, 1.5, 5, 2);
      } else if (p.kind === 'tracer') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#facc15'; ctx.fillRect(-10, -2, 18, 4);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(2, -1, 6, 2);
      } else if (p.kind === 'web') {
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.lineTo(p.r, 0); ctx.moveTo(0, -p.r); ctx.lineTo(0, p.r); ctx.stroke();
      } else if (p.kind === 'iceBolt') {
        ctx.rotate(animClock * 14);
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(7, -4); ctx.lineTo(7, 4); ctx.lineTo(0, 9); ctx.lineTo(-7, 4); ctx.lineTo(-7, -4); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
      } else if (p.kind === 'repulsor') {
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, p.r * 0.5, 0, Math.PI * 2); ctx.fill();
      } else if (p.kind === 'hadronBall') {
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, p.r * 1.4);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#38bdf8'); g.addColorStop(1, 'rgba(2, 132, 199, 0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, p.r * 1.4, 0, Math.PI * 2); ctx.fill();
      } else if (p.kind === 'plasmaOrb') {
        ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, p.r * 0.45, 0, Math.PI * 2); ctx.fill();
      } else if (p.kind === 'waterJet') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#06b6d4'; ctx.fillRect(-14, -5, 24, 10);
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(-6, -2, 16, 4);
      } else {
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, p.r * 0.45, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });

    // Additive VFX Layer
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Channeled Ultimates Visuals (Cyclops Mega Beam, Sentry Solar Star, Reed Elastic Spin)
    if (player.megaBeamTimer > 0) {
      const ex = player.x + Math.cos(player.angle) * 680;
      const ey = player.y + Math.sin(player.angle) * 680;
      ctx.strokeStyle = player.def.id === 'vision' ? '#facc15' : '#ef4444'; ctx.lineWidth = 56 + Math.sin(animClock * 40) * 8;
      ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 22;
      ctx.stroke();
    }
    if (player.solarStarTimer > 0) {
      for (let b = 0; b < 8; b++) {
        const a = animClock * 1.8 + (Math.PI * 2 * b) / 8;
        const ex = player.x + Math.cos(a) * 390, ey = player.y + Math.sin(a) * 390;
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 16;
        ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.stroke();
      }
    }

    lightFlashes.forEach(lf => {
      const al = Math.max(0, lf.life / lf.maxLife);
      const lg = ctx.createRadialGradient(lf.x, lf.y, 4, lf.x, lf.y, lf.r);
      lg.addColorStop(0, lf.color); lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = al * 0.65; ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(Math.round(lf.x), Math.round(lf.y), lf.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    slashes.forEach(sl => {
      const al = Math.max(0, sl.life / sl.maxLife);
      ctx.save();
      ctx.strokeStyle = sl.color; ctx.globalAlpha = al; ctx.lineCap = 'round';
      if (sl.claw) {
        for (let c = -1; c <= 1; c++) {
          ctx.strokeStyle = sl.color; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(sl.x + c * 7, sl.y + c * 7, sl.r * 0.88, sl.ang - 0.85, sl.ang + 0.85); ctx.stroke();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(sl.x + c * 7, sl.y + c * 7, sl.r * 0.88, sl.ang - 0.72, sl.ang + 0.72); ctx.stroke();
        }
      } else if (sl.ring) {
        const rad = sl.r * (1.18 - al * 0.38);
        ctx.lineWidth = 7 * al + 2;
        ctx.beginPath(); ctx.arc(sl.x, sl.y, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(sl.x, sl.y, rad * 0.94, 0, Math.PI * 2); ctx.stroke();
      } else {
        // Crescent sweep with hot white core!
        const sweep = 1.05 * (1.15 - al * 0.2);
        ctx.lineWidth = 14 * al + 3;
        ctx.beginPath(); ctx.arc(sl.x, sl.y, sl.r, sl.ang - sweep, sl.ang + sweep); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4 * al + 1;
        ctx.beginPath(); ctx.arc(sl.x, sl.y, sl.r * 1.02, sl.ang - sweep * 0.8, sl.ang + sweep * 0.8); ctx.stroke();
      }
      ctx.restore();
    });

    // Multi-segment jagged Lightning Arcs!
    lightningArcs.forEach(arc => {
      ctx.globalAlpha = Math.max(0, arc.life / arc.maxLife);
      const drawBolt = (col, lw) => {
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(arc.x1, arc.y1);
        const segs = 4;
        for (let s = 1; s < segs; s++) {
          const t = s / segs;
          ctx.lineTo(arc.x1 + (arc.x2 - arc.x1) * t + (Math.random() - 0.5) * 26, arc.y1 + (arc.y2 - arc.y1) * t + (Math.random() - 0.5) * 26);
        }
        ctx.lineTo(arc.x2, arc.y2); ctx.stroke();
      };
      drawBolt(arc.color, 6);
      drawBolt('#ffffff', 2);
    });

    // 3-Layer Glowing Energy Beams!
    beams.forEach(b => {
      const al = Math.max(0, b.life / b.maxLife);
      ctx.globalAlpha = al * 0.45;
      ctx.strokeStyle = b.color; ctx.lineWidth = b.width * 1.85; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
      ctx.globalAlpha = al;
      ctx.strokeStyle = b.color; ctx.lineWidth = b.width;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, b.width * 0.38);
      ctx.stroke();
    });

    // Multi-segment Jagged Sky Lightning & Giant Pym Arrows!
    skyStrikes.forEach(sk => {
      const al = Math.max(0, sk.life / sk.maxLife);
      ctx.globalAlpha = al;
      if (sk.arrowRain) {
        // Giant Falling Pym Arrow!
        ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(sk.x, sk.y - 260); ctx.lineTo(sk.x, sk.y); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(sk.x, sk.y + 8); ctx.lineTo(sk.x - 14, sk.y - 22); ctx.lineTo(sk.x + 14, sk.y - 22); ctx.closePath(); ctx.fill();
      } else {
        const drawSky = (col, lw) => {
          ctx.strokeStyle = col; ctx.lineWidth = lw;
          ctx.beginPath(); ctx.moveTo(sk.x, sk.y - 520);
          for (let s = 1; s <= 5; s++) {
            ctx.lineTo(sk.x + (Math.random() - 0.5) * 34, sk.y - 520 + s * 96);
          }
          ctx.lineTo(sk.x, sk.y); ctx.stroke();
        };
        drawSky(sk.color, 12);
        drawSky('#ffffff', 4);
      }
    });

    ctx.globalAlpha = 1;
    particles.forEach(pt => { ctx.fillStyle = pt.color; ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size); });
    embers.forEach(em => { ctx.fillStyle = activeSpells.spoopy ? (Math.random() < 0.5 ? '#f97316' : '#a855f7') : em.color; ctx.fillRect(Math.round(em.x), Math.round(em.y), em.size, em.size); });
    ctx.restore();

    fogWisps.forEach(fw => {
      const fg = ctx.createRadialGradient(fw.x, fw.y, 10, fw.x, fw.y, fw.r);
      fg.addColorStop(0, fw.color + '14'); fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(Math.round(fw.x), Math.round(fw.y), fw.r, 0, Math.PI * 2); ctx.fill();
    });

    floatingTexts.forEach(ft => {
      const age = 1 - (ft.life / ft.maxLife);
      const pop = age < 0.18 ? (1 + (0.18 - age) * 2.2) : 1;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (ft.life / ft.maxLife) * 1.6);
      ctx.translate(Math.round(ft.x), Math.round(ft.y)); ctx.scale(pop, pop);
      ctx.font = `${ft.size}px "Press Start 2P", monospace`; ctx.textAlign = 'center';
      ctx.fillStyle = '#000000'; ctx.fillText(ft.txt, 2, 2);
      ctx.fillStyle = ft.color; ctx.fillText(ft.txt, 0, 0);
      ctx.restore();
    });

    ctx.restore();

    // Dynamic Weather Overlay (NYC Rain / Latveria Distant Lightning / Titan Ember Glow!)
    if (selectedArena === 'nyc') {
      ctx.save();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let r = 0; r < 45; r++) {
        const rx = ((r * 137 + animClock * 260) % (w + 100)) - 50;
        const ry = ((r * 97 + animClock * 680) % (h + 60)) - 30;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 22);
      }
      ctx.stroke();
      ctx.restore();
    } else if (selectedArena === 'latveria' && Math.sin(animClock * 1.7) > 0.985) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.09)';
      ctx.fillRect(0, 0, w, h);
    }

    if (ultFlash > 0) {
      ctx.fillStyle = `rgba(250, 204, 21, ${ultFlash * 0.25})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Low-HP Red Danger Vignette Pulse!
    if (player && player.hp / player.maxHp < 0.3 && isRunning) {
      const pulse = 0.16 + 0.12 * Math.sin(animClock * 9);
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.max(w, h) * 0.65);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(220, 38, 38, ${pulse})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    }

    if (waveBanner > 0 && isRunning) {
      const bAlpha = Math.min(1, waveBanner * 1.4);
      ctx.save();
      ctx.globalAlpha = bAlpha;
      ctx.fillStyle = 'rgba(4, 9, 16, 0.78)';
      ctx.fillRect(0, Math.round(h * 0.23 - 26), w, 40);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(0, Math.round(h * 0.23 - 26), w, 2);
      ctx.fillRect(0, Math.round(h * 0.23 + 12), w, 2);
      ctx.font = '14px "Press Start 2P", monospace'; ctx.textAlign = 'center';
      ctx.fillStyle = '#000000'; ctx.fillText(waveBannerText, w / 2 + 2, h * 0.23 + 2);
      ctx.fillStyle = '#facc15'; ctx.fillText(waveBannerText, w / 2, h * 0.23);
      ctx.restore();
    }

    // Offscreen Boss / Nearest Enemy Edge Indicator
    renderOffscreenIndicators(w, h);

    // Custom Tactical Crosshair (Desktop)
    if (!touchEnabled && !isPaused) {
      ctx.save();
      ctx.translate(mouse.x, mouse.y);
      ctx.strokeStyle = player.ult >= 100 ? '#facc15' : player.def.color;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(-6, 0); ctx.moveTo(6, 0); ctx.lineTo(15, 0);
      ctx.moveTo(0, -15); ctx.lineTo(0, -6); ctx.moveTo(0, 6); ctx.lineTo(0, 15); ctx.stroke();
      ctx.restore();
    }

    renderMinimap();
  }

  function renderOffscreenIndicators(w, h) {
    if (!enemies.length) return;
    const target = enemies.find(e => e.isBoss) || enemies[0];
    const sx = target.x - camera.x + w / 2;
    const sy = target.y - camera.y + h / 2;
    if (sx >= 20 && sx <= w - 20 && sy >= 20 && sy <= h - 20) return;

    const ang = Math.atan2(sy - h / 2, sx - w / 2);
    const pad = 42;
    const ix = Math.max(pad, Math.min(w - pad, w / 2 + Math.cos(ang) * (w / 2 - pad)));
    const iy = Math.max(pad, Math.min(h - pad, h / 2 + Math.sin(ang) * (h / 2 - pad)));

    ctx.save();
    ctx.translate(ix, iy);
    ctx.rotate(ang);
    ctx.fillStyle = target.isBoss ? '#ef4444' : '#facc15';
    ctx.globalAlpha = 0.75 + 0.25 * Math.sin(animClock * 10);
    ctx.beginPath();
    ctx.moveTo(14, 0); ctx.lineTo(-10, -9); ctx.lineTo(-6, 0); ctx.lineTo(-10, 9); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }

  function renderMinimap() {
    if (!miniCtx || miniCanvas.offsetParent === null) return;
    const mw = miniCanvas.width, mh = miniCanvas.height, sx = mw / ARENA_W, sy = mh / ARENA_H;
    miniCtx.fillStyle = '#06090e'; miniCtx.fillRect(0, 0, mw, mh);
    miniCtx.fillStyle = '#334155';
    obstacles.forEach(o => miniCtx.fillRect(Math.round(o.x * sx), Math.round(o.y * sy), Math.round(o.w * sx), Math.round(o.h * sy)));
    miniCtx.strokeStyle = 'rgba(148, 163, 184, 0.35)'; miniCtx.lineWidth = 1;
    miniCtx.strokeRect(Math.round((camera.x - canvas.width / 2) * sx), Math.round((camera.y - canvas.height / 2) * sy), Math.round(canvas.width * sx), Math.round(canvas.height * sy));
    enemies.forEach(e => {
      miniCtx.fillStyle = e.isBoss ? (Math.sin(animClock * 12) > 0 ? '#ef4444' : '#facc15') : '#10b981';
      const sz = e.isBoss ? 6 : 3;
      miniCtx.fillRect(Math.round(e.x * sx - sz / 2), Math.round(e.y * sy - sz / 2), sz, sz);
    });
    crates.forEach(cr => { miniCtx.fillStyle = '#facc15'; miniCtx.fillRect(Math.round(cr.x * sx - 3), Math.round(cr.y * sy - 3), 6, 6); });
    if (ally && ally.hp > 0) { miniCtx.fillStyle = '#e879f9'; miniCtx.fillRect(Math.round(ally.x * sx - 2), Math.round(ally.y * sy - 2), 4, 4); }
    remotePlayers.forEach(rp => { miniCtx.fillStyle = '#22d3ee'; miniCtx.fillRect(Math.round(rp.x * sx - 2), Math.round(rp.y * sy - 2), 5, 5); });
    if (player) { miniCtx.fillStyle = '#ffffff'; miniCtx.fillRect(Math.round(player.x * sx - 2), Math.round(player.y * sy - 2), 4, 4); }
  }

  function distPointToSegment(px, py, x1, y1, x2, y2) {
    const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
    if (l2 === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
  }

  // ==================== GAME LIFECYCLE ====================
  function startGame() {
    const def = HEROES.find(h => h.id === selectedHeroId) || HEROES[0];
    score = 0; kills = 0; bestCombo = 0; runTime = 0; combo = 0; comboTimer = 0; streakCount = 0; streakTimer = 0; chapterIdx = 0; waveInChapter = 1; endlessWave = 1; bossRushIdx = 0; pendingTransition = false;
    selectedDifficulty = document.getElementById('difficultySelect') ? document.getElementById('difficultySelect').value : 'normal';
    const syn = allyEnabled ? (TEAM_SYNERGIES[def.team] || { dmgBonus: 0, critBonus: 0, spdBonus: 0, shieldBonus: 0, ultBonus: 0 }) : { dmgBonus: 0, critBonus: 0, spdBonus: 0, shieldBonus: 0, ultBonus: 0 };

    const labHp = (starkLab.hp || 0) * 15;
    const labDmg = (starkLab.dmg || 0) * 0.06;
    const labSpd = (starkLab.spd || 0) * 0.04;
    const labUlt = (starkLab.ult || 0) * 0.10;
    const labMag = (starkLab.magnet || 0) * 0.25;
    const labCrit = (starkLab.crit || 0) * 0.03;

    runMods = {
      dmgMult: 1 + syn.dmgBonus + labDmg, cdMult: 1, spdMult: 1 + syn.spdBonus + labSpd,
      ultMult: (activeSpells.infult ? 1.6 : 1) + syn.ultBonus + labUlt + (selectedMode === 'training' ? 3.0 : 0),
      magnetMult: 1 + labMag,
      lifesteal: 0, critBonus: syn.critBonus + labCrit, bonusHp: labHp, bonusShield: syn.shieldBonus,
      vsPowers: activeSpells.arsenal
        ? { garlic: 1, bible: 1, lightning: 1, wand: 0, water: 0, axe: 0 }
        : { garlic: 0, bible: 0, lightning: 0, wand: 0, water: 0, axe: 0 }
    };
    enemies = []; projectiles = []; elasticArms = []; orbitals = []; clones = []; mines = []; waves = [];
    zones = []; beams = []; lightningArcs = []; telegraphs = [];
    particles = []; slashes = []; afterimages = []; floatingTexts = [];
    pickups = []; crates = []; skyStrikes = []; decals = []; lightFlashes = []; ultFlash = 0;
    ally = null;

    player = {
      def, x: ARENA_W / 2, y: ARENA_H / 2 + 160,
      hp: def.hp + labHp, maxHp: def.hp + labHp, shield: syn.shieldBonus, ult: activeSpells.infult ? 100 : 0,
      level: 1, xp: 0, xpNext: 100,
      angle: -Math.PI / 2, facingLeft: false, moving: false, walkT: 0,
      cdAtk: 0, cdQ: 0, cdE: 0, cdDash: 0,
      invuln: 0.5, hitFlash: 0, buffTimer: 0,
      giantTimer: activeSpells.giant ? 99 : 0, berserkTimer: 0, stealthTimer: 0, flameTrailTimer: 0,
      megaBeamTimer: 0, solarStarTimer: 0, elasticSpinTimer: 0
    };
    if (runMods.vsPowers.bible > 0) syncPermanentBibleOrbitals();
    updateVsPowersHUD();
    AudioFX.startMusic(false);

    // Spawn Online Squad Members (Host)
    remotePlayers.clear();
    if (SquadNet.isHost()) {
      let slot = 0;
      SquadNet.getRoster().forEach(m => {
        if (m.id === SquadNet.getMyId()) return;
        slot++;
        const rDef = HEROES.find(h => h.id === m.heroId) || HEROES[1];
        remotePlayers.set(m.id, {
          id: m.id, name: m.name, def: rDef,
          x: ARENA_W / 2 + (slot % 2 === 0 ? -90 : 90) * Math.ceil(slot / 2),
          y: ARENA_H / 2 + 160,
          hp: rDef.hp, maxHp: rDef.hp, angle: -Math.PI / 2,
          facingLeft: false, moving: false, walkT: 0, cdAtk: 0, atkHeld: false, downed: false, reviveProg: 0, hitFlash: 0
        });
      });
      const startArena = selectedMode === 'story' ? STORY_CHAPTERS[0].arena : document.getElementById('arenaSelect').value;
      SquadNet.hostStartMatch({ mode: selectedMode, arena: startArena, difficulty: selectedDifficulty });
    }

    document.getElementById('hudHeroName').textContent = def.name;
    document.getElementById('hudHeroRole').textContent = `${def.title} • ${def.team}`;
    document.getElementById('skillNameAtk').textContent = def.atkName;
    document.getElementById('skillNameQ').textContent = def.qName;
    document.getElementById('skillNameE').textContent = def.eName;
    document.getElementById('skillNameR').textContent = def.rName;
    document.getElementById('hudAllyBadge').classList.add('hidden');

    const pCanvas = document.getElementById('hudPortrait');
    const pCtx = pCanvas.getContext('2d');
    pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
    drawPixelSprite(pCtx, SPRITES[def.id], 22, 24, 1.35, false, 0, false);

    document.getElementById('startOverlay').classList.add('hidden');
    document.getElementById('endModal').classList.add('hidden');
    document.getElementById('hudOverlay').classList.remove('hidden');
    document.getElementById('btnDevPanel').classList.toggle('hidden', !devState.unlocked);
    if (!devState.unlocked) document.getElementById('devPanel').classList.add('hidden');
    document.getElementById('touchControls').classList.toggle('hidden', !touchEnabled);

    isRunning = true; isPaused = false;
    if (selectedMode === 'story') { buildArena(STORY_CHAPTERS[0].arena); openStoryBriefing(); }
    else if (selectedMode === 'bossrush') { buildArena(BOSS_RUSH_ORDER[0].arena); spawnAlly(player.def.partnerId); spawnWave(); }
    else if (selectedMode === 'training') { buildArena('xmansion'); spawnAlly(player.def.partnerId); spawnWave(); }
    else { buildArena(document.getElementById('arenaSelect').value); spawnAlly(player.def.partnerId); spawnWave(); }
  }

  function togglePause() {
    if (!isRunning) return;
    if (!document.getElementById('storyModal').classList.contains('hidden')) return;
    if (!document.getElementById('upgradeModal').classList.contains('hidden')) return;
    isPaused = !isPaused;
    const modal = document.getElementById('endModal');
    if (isPaused) {
      document.getElementById('endTitle').textContent = 'JOGO PAUSADO';
      document.getElementById('endTitle').className = 'font-pixel text-lg text-emerald-400 mb-2';
      document.getElementById('endSubtitle').textContent = 'O Multiverso aguarda sua decisão.';
      document.getElementById('endStats').innerHTML = `<div>Pontuação: <strong>${score}</strong></div><div>Inimigos Derrotados: <strong>${kills}</strong></div>`;
      document.getElementById('btnResume').classList.remove('hidden');
      modal.classList.remove('hidden');
    } else {
      modal.classList.add('hidden');
    }
  }

  function endGame(victory) {
    isRunning = false; isPaused = true;
    AudioFX.stopMusic();
    if (victory && selectedMode === 'story') unlockAchievement('multiverse_savior');
    if (score > highScore) {
      highScore = score;
      localStorage.setItem('vingadores_doomsday_highscore', String(highScore));
      const hb = document.getElementById('highScoreBadge');
      if (hb) hb.textContent = `RECORDE: ${highScore}`;
    }
    const mins = Math.floor(runTime / 60), secs = Math.floor(runTime % 60);
    const diffLabel = (DIFFICULTIES[selectedDifficulty] || DIFFICULTIES.normal).label;
    const modal = document.getElementById('endModal');
    document.getElementById('endTitle').textContent = victory ? 'MULTIVERSO SALVO!' : 'DERROTA';
    document.getElementById('endTitle').className = victory ? 'font-pixel text-lg text-amber-400 mb-2' : 'font-pixel text-lg text-red-500 mb-2';
    document.getElementById('endSubtitle').textContent = victory ? 'Você derrotou o Doutor Destino e impediu o colapso do Multiverso!' : 'As incursões de Destino prevaleceram. Tente novamente com outro herói!';
    document.getElementById('endStats').innerHTML = `
      <div>Herói: <strong>${player.def.name}</strong> (NV ${player.level}) • ${diffLabel}</div>
      <div>Tempo: <strong>${mins}m ${secs}s</strong> • Melhor Combo: <strong class="text-sky-300">${bestCombo}x</strong></div>
      <div>Inimigos Derrotados: <strong class="text-emerald-400">${kills}</strong></div>
      <div>Pontuação Final: <strong class="text-amber-300">${score}</strong> (Recorde: ${highScore})</div>
    `;
    document.getElementById('btnResume').classList.add('hidden');
    modal.classList.remove('hidden');
  }

  function renderHeroGrid(filter = 'all') {
    const grid = document.getElementById('heroGrid');
    grid.innerHTML = '';
    const q = (document.getElementById('heroSearchInput')?.value || '').trim().toLowerCase();
    const list = HEROES.filter(h => (filter === 'all' || h.team === filter) && (!q || h.name.toLowerCase().includes(q) || h.title.toLowerCase().includes(q) || h.team.toLowerCase().includes(q)));
    list.forEach(h => {
      const card = document.createElement('button');
      card.className = `hero-card pixel-box bg-slate-900/90 border-2 border-slate-700 p-2 flex flex-col items-center gap-1 text-center ${h.id === selectedHeroId ? 'selected' : ''}`;
      const c = document.createElement('canvas');
      c.width = 48; c.height = 48; c.className = 'w-12 h-12';
      drawPixelSprite(c.getContext('2d'), SPRITES[h.id], 24, 25, 1.45, false, 0, false);
      const lbl = document.createElement('div');
      lbl.className = 'font-pixel text-[7px] text-white truncate w-full';
      lbl.textContent = h.name;
      card.appendChild(c); card.appendChild(lbl);
      card.onclick = () => {
        selectedHeroId = h.id;
        AudioFX.pickup();
        updateHeroPreview();
        renderHeroGrid(document.getElementById('teamFilter').value);
        if (SquadNet.isOnline()) SquadNet.updateMyHero(selectedHeroId, document.getElementById('squadNickInput')?.value);
      };
      grid.appendChild(card);
    });
  }

  function updateHeroPreview() {
    const h = HEROES.find(x => x.id === selectedHeroId) || HEROES[0];
    document.getElementById('selHeroTeam').textContent = h.team;
    document.getElementById('selHeroName').textContent = h.name;
    document.getElementById('selHeroTitle').textContent = h.title;
    document.getElementById('statHp').textContent = h.hp;
    document.getElementById('statDmg').textContent = h.dmg;
    document.getElementById('statSpd').textContent = h.speed;
    document.getElementById('statStyle').textContent = h.style;
    const partnerDef = HEROES.find(x => x.id === h.partnerId);
    const spEl = document.getElementById('statPartner');
    if (spEl) spEl.textContent = partnerDef ? partnerDef.name : 'NENHUM';
    document.getElementById('descQName').textContent = h.qName;
    document.getElementById('descQ').textContent = h.qDesc;
    document.getElementById('descEName').textContent = h.eName;
    document.getElementById('descE').textContent = h.eDesc;
    document.getElementById('descRName').textContent = h.rName;
    document.getElementById('descR').textContent = h.rDesc;
    const prev = document.getElementById('previewSprite');
    const pctx = prev.getContext('2d');
    pctx.clearRect(0, 0, prev.width, prev.height);
    drawPixelSprite(pctx, SPRITES[getHeroSpriteKey(h.id)], 36, 38, 2.1, false, 0, false);

    const skinBtn = document.getElementById('btnToggleSkin');
    if (skinBtn) {
      const hasAlt = typeof ALT_SKINS !== 'undefined' && !!ALT_SKINS[h.id];
      skinBtn.classList.toggle('hidden', !hasAlt);
      if (hasAlt) skinBtn.textContent = altSkinSelected.has(h.id) ? 'TRAJE: ALT' : 'TRAJE: PADRÃO';
    }
  }

  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (!isRunning) return;
    if (e.code === 'F9' && devState.unlocked) {
      document.getElementById('devPanel').classList.toggle('hidden');
      return;
    }
    if (e.code === 'Escape') togglePause();
    if (isPaused) return;
    if (e.code === 'KeyQ') { if (SquadNet.isClient()) SquadNet.clientSendAction('q', player.angle); else triggerSkillQ(); }
    if (e.code === 'KeyE') { if (SquadNet.isClient()) SquadNet.clientSendAction('e', player.angle); else triggerSkillE(); }
    if (e.code === 'Space') { e.preventDefault(); triggerDash(); if (SquadNet.isClient()) SquadNet.clientSendAction('dash', player.angle); }
    if (e.code === 'KeyR') { if (SquadNet.isClient()) SquadNet.clientSendAction('r', player.angle); else triggerUltimate(); }
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });
  canvas.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  canvas.addEventListener('mousedown', e => { if (e.button === 0) mouse.down = true; });
  window.addEventListener('mouseup', () => { mouse.down = false; });

  function setModeButtons(mode) {
    selectedMode = mode;
    const onCls = 'pixel-box px-3 py-1.5 border-2 border-emerald-400 bg-emerald-900/70 font-pixel text-[8px] sm:text-[9px] text-white';
    const offCls = 'pixel-box px-3 py-1.5 border-2 border-slate-600 bg-slate-900/80 font-pixel text-[8px] sm:text-[9px] text-slate-300';
    document.getElementById('modeStoryBtn').className = mode === 'story' ? onCls : offCls;
    document.getElementById('modeEndlessBtn').className = mode === 'endless' ? onCls : offCls;
    document.getElementById('modeBossRushBtn').className = mode === 'bossrush'
      ? 'pixel-box px-3 py-1.5 border-2 border-red-400 bg-red-800/85 font-pixel text-[8px] sm:text-[9px] text-white'
      : 'pixel-box px-3 py-1.5 border-2 border-red-500/60 bg-red-950/60 font-pixel text-[8px] sm:text-[9px] text-red-200';
    document.getElementById('modeTrainingBtn').className = mode === 'training'
      ? 'pixel-box px-3 py-1.5 border-2 border-sky-300 bg-sky-800/85 font-pixel text-[8px] sm:text-[9px] text-white'
      : 'pixel-box px-3 py-1.5 border-2 border-sky-500/60 bg-sky-950/60 font-pixel text-[8px] sm:text-[9px] text-sky-200';
  }
  document.getElementById('modeStoryBtn').onclick = () => setModeButtons('story');
  document.getElementById('modeEndlessBtn').onclick = () => setModeButtons('endless');
  document.getElementById('modeBossRushBtn').onclick = () => setModeButtons('bossrush');
  document.getElementById('modeTrainingBtn').onclick = () => setModeButtons('training');

  // Alternate Skin Toggle Button
  const skinToggleBtn = document.getElementById('btnToggleSkin');
  if (skinToggleBtn) {
    skinToggleBtn.onclick = () => {
      if (altSkinSelected.has(selectedHeroId)) altSkinSelected.delete(selectedHeroId);
      else altSkinSelected.add(selectedHeroId);
      AudioFX.pickup();
      updateHeroPreview();
    };
  }

  // Stark Lab Permanent Meta-Upgrades Modal
  function renderStarkLab() {
    document.getElementById('labShardsText').textContent = `${starkShards} FRAGMENTOS`;
    const list = document.getElementById('labList');
    list.innerHTML = '';
    STARK_LAB_UPGRADES.forEach(u => {
      const lv = starkLab[u.id] || 0;
      const cost = Math.round(u.baseCost * (1 + lv * 0.75));
      const maxed = lv >= u.maxLv;
      const canBuy = !maxed && starkShards >= cost;
      const card = document.createElement('div');
      card.className = 'pixel-box bg-slate-900/90 border border-slate-700 p-3 flex flex-col justify-between gap-2';
      card.innerHTML = `
        <div>
          <div class="flex justify-between items-center mb-1">
            <span class="font-pixel text-[8px] text-emerald-300">${u.name}</span>
            <span class="font-pixel text-[7px] text-amber-300">NV ${lv}/${u.maxLv}</span>
          </div>
          <p class="text-xs text-slate-300">${u.desc}</p>
        </div>
        <button class="w-full py-1.5 font-pixel text-[7px] border ${maxed ? 'bg-slate-800 border-slate-600 text-slate-500' : (canBuy ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-300 text-slate-950' : 'bg-slate-800 border-slate-700 text-slate-400')}">
          ${maxed ? 'NÍVEL MÁXIMO' : `MELHORAR (${cost} FRAG.)`}
        </button>
      `;
      card.querySelector('button').onclick = () => {
        if (!canBuy) { AudioFX.hurt(); return; }
        starkShards -= cost;
        starkLab[u.id] = lv + 1;
        localStorage.setItem('vd_stark_shards', String(starkShards));
        localStorage.setItem('vd_stark_lab', JSON.stringify(starkLab));
        AudioFX.levelUp();
        renderStarkLab();
      };
      list.appendChild(card);
    });
  }
  document.getElementById('btnOpenLab').onclick = () => { renderStarkLab(); document.getElementById('labModal').classList.remove('hidden'); };
  document.getElementById('btnCloseLab').onclick = () => document.getElementById('labModal').classList.add('hidden');
  document.getElementById('toggleAllyBtn').onclick = () => {
    allyEnabled = !allyEnabled;
    const btn = document.getElementById('toggleAllyBtn');
    btn.textContent = `ALIADO IA: ${allyEnabled ? 'ON' : 'OFF'}`;
    btn.className = allyEnabled
      ? 'pixel-box px-3 py-1.5 border-2 border-fuchsia-400 bg-fuchsia-950/80 font-pixel text-[8px] sm:text-[9px] text-fuchsia-200'
      : 'pixel-box px-3 py-1.5 border-2 border-slate-600 bg-slate-900/80 font-pixel text-[8px] sm:text-[9px] text-slate-400';
  };
  document.getElementById('teamFilter').onchange = e => renderHeroGrid(e.target.value);
  const searchInput = document.getElementById('heroSearchInput');
  if (searchInput) searchInput.oninput = () => renderHeroGrid(document.getElementById('teamFilter').value);
  const rndBtn = document.getElementById('btnRandomHero');
  if (rndBtn) rndBtn.onclick = () => {
    const pick = HEROES[Math.floor(Math.random() * HEROES.length)];
    selectedHeroId = pick.id;
    AudioFX.pickup();
    updateHeroPreview();
    renderHeroGrid(document.getElementById('teamFilter').value);
    if (SquadNet.isOnline()) SquadNet.updateMyHero(selectedHeroId, document.getElementById('squadNickInput')?.value);
  };
  document.getElementById('btnStartGame').onclick = startGame;
  document.getElementById('btnContinueStory').onclick = () => { document.getElementById('storyModal').classList.add('hidden'); startChapter(); };
  document.getElementById('btnPause').onclick = togglePause;
  document.getElementById('btnResume').onclick = togglePause;
  document.getElementById('btnRestart').onclick = startGame;
  document.getElementById('btnBackMenu').onclick = () => {
    isRunning = false; isPaused = false;
    AudioFX.stopMusic();
    document.getElementById('endModal').classList.add('hidden');
    document.getElementById('hudOverlay').classList.add('hidden');
    document.getElementById('startOverlay').classList.remove('hidden');
  };
  document.getElementById('btnMusic').onclick = () => {
    const on = AudioFX.toggleMusic();
    document.getElementById('btnMusic').textContent = `BGM: ${on ? 'ON' : 'OFF'}`;
  };
  document.getElementById('btnAudio').onclick = () => {
    const on = AudioFX.toggle();
    document.getElementById('btnAudio').textContent = `SOM: ${on ? 'ON' : 'OFF'}`;
  };
  document.getElementById('btnTouchToggle').onclick = () => {
    touchEnabled = !touchEnabled;
    document.getElementById('touchControls').classList.toggle('hidden', !touchEnabled);
    document.getElementById('btnTouchToggle').textContent = touchEnabled ? 'TOUCH: ON' : 'TOUCH: OFF';
  };
  document.getElementById('btnTouchToggle').textContent = touchEnabled ? 'TOUCH: ON' : 'TOUCH: OFF';

  function renderAchievementsModal() {
    const el = document.getElementById('achList');
    document.getElementById('achHeader').textContent = `CONQUISTAS (${unlockedAchievements.size} / ${ACHIEVEMENTS.length})`;
    el.innerHTML = ACHIEVEMENTS.map(a => {
      const done = unlockedAchievements.has(a.id);
      return `
        <div class="pixel-box p-3 border ${done ? 'border-amber-400 bg-amber-950/35' : 'border-slate-700 bg-slate-900/75 opacity-70'}">
          <div class="flex items-center justify-between mb-1">
            <span class="font-pixel text-[8px] ${done ? 'text-amber-300' : 'text-slate-400'}">${a.title}</span>
            <span class="font-pixel text-[7px] ${done ? 'text-emerald-300' : 'text-slate-500'}">${done ? 'OK' : 'LOCK'}</span>
          </div>
          <div class="text-xs text-slate-300">${a.desc}</div>
        </div>
      `;
    }).join('');
  }
  document.getElementById('btnOpenAchievements').onclick = () => {
    renderAchievementsModal();
    document.getElementById('achModal').classList.remove('hidden');
  };
  document.getElementById('btnCloseAch').onclick = () => {
    document.getElementById('achModal').classList.add('hidden');
  };

  const joyBase = document.getElementById('touchJoyBase');
  const joyKnob = document.getElementById('touchJoyKnob');
  if (joyBase) {
    let joyId = null;
    joyBase.addEventListener('touchstart', e => { e.preventDefault(); joyId = e.changedTouches[0].identifier; });
    joyBase.addEventListener('touchmove', e => {
      e.preventDefault();
      for (let t of e.changedTouches) {
        if (t.identifier === joyId) {
          const rect = joyBase.getBoundingClientRect();
          const dx = t.clientX - (rect.left + rect.width / 2), dy = t.clientY - (rect.top + rect.height / 2);
          const maxR = 42, d = Math.min(maxR, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
          touchMove.x = (Math.cos(a) * d) / maxR; touchMove.y = (Math.sin(a) * d) / maxR;
          joyKnob.style.transform = `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px))`;
        }
      }
    });
    const resetJoy = () => { joyId = null; touchMove.x = 0; touchMove.y = 0; joyKnob.style.transform = 'translate(-50%, -50%)'; };
    joyBase.addEventListener('touchend', resetJoy); joyBase.addEventListener('touchcancel', resetJoy);
    document.getElementById('touchQ').addEventListener('touchstart', e => {
      e.preventDefault();
      if (!isRunning || isPaused || !player || player.downed) return;
      autoAimNearestEnemy();
      if (SquadNet.isClient()) SquadNet.clientSendAction('q', player.angle);
      else triggerSkillQ();
    });
    document.getElementById('touchE').addEventListener('touchstart', e => {
      e.preventDefault();
      if (!isRunning || isPaused || !player || player.downed) return;
      autoAimNearestEnemy();
      if (SquadNet.isClient()) SquadNet.clientSendAction('e', player.angle);
      else triggerSkillE();
    });
    document.getElementById('touchSpace').addEventListener('touchstart', e => {
      e.preventDefault();
      if (!isRunning || isPaused || !player || player.downed) return;
      triggerDash();
      if (SquadNet.isClient()) SquadNet.clientSendAction('dash', player.angle);
    });
    document.getElementById('touchR').addEventListener('touchstart', e => {
      e.preventDefault();
      if (!isRunning || isPaused || !player || player.downed) return;
      autoAimNearestEnemy();
      if (SquadNet.isClient()) SquadNet.clientSendAction('r', player.angle);
      else triggerUltimate();
    });
    const tAtk = document.getElementById('touchAtk');
    tAtk.addEventListener('touchstart', e => { e.preventDefault(); touchAtkHeld = true; autoAimNearestEnemy(); });
    tAtk.addEventListener('touchend', () => { touchAtkHeld = false; });
    tAtk.addEventListener('touchcancel', () => { touchAtkHeld = false; });
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTime) / 1000 || 0.016);
    lastTime = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // ==================== VAMPIRE SURVIVORS POWERS & SPELLS UI ====================
  function syncPermanentBibleOrbitals() {
    orbitals = orbitals.filter(o => !o.permBible);
    const lvl = runMods.vsPowers.bible || 0;
    if (lvl <= 0) return;
    const count = 2 + lvl;
    for (let i = 0; i < count; i++) {
      orbitals.push({
        permBible: true,
        angle: (Math.PI * 2 * i) / count,
        radius: 96, speed: 3.6 + lvl * 0.3,
        dmg: 18 + lvl * 8, color: '#facc15', shape: 'ring',
        life: 9999, hitCd: 0
      });
    }
  }

  function updateVsPowersHUD() {
    const strip = document.getElementById('vsPowersStrip');
    if (!strip) return;
    const labels = [
      { key: 'garlic', name: 'REPULSOR', col: 'border-sky-400 text-sky-200' },
      { key: 'bible', name: 'ANÉIS', col: 'border-amber-400 text-amber-200' },
      { key: 'lightning', name: 'TROVÃO', col: 'border-blue-400 text-blue-200' },
      { key: 'wand', name: 'REDWING', col: 'border-red-400 text-red-200' },
      { key: 'water', name: 'CHAMAS', col: 'border-orange-400 text-orange-200' },
      { key: 'axe', name: 'MACHADOS', col: 'border-emerald-400 text-emerald-200' }
    ];
    const active = labels.filter(l => (runMods.vsPowers[l.key] || 0) > 0);
    if (active.length === 0) {
      strip.classList.add('hidden');
      strip.innerHTML = '';
      return;
    }
    strip.classList.remove('hidden');
    strip.innerHTML = active.map(l => {
      const lvl = runMods.vsPowers[l.key];
      const evo = lvl >= 3 && VS_EVOLUTIONS[l.key];
      return `<span class="pixel-box bg-slate-950/90 border ${evo ? 'border-amber-300 text-amber-200' : l.col} px-1.5 py-0.5 font-pixel text-[7px]">${evo ? '★ ' + evo.name : l.name + ' Nv' + lvl}</span>`;
    }).join('');
  }

  function ensureDoomHeroIfUnlocked() {
    if (activeSpells.doomUnlocked && !HEROES.some(h => h.id === 'doom')) {
      HEROES.push(SECRET_DOOM_HERO);
    }
  }

  function castSpellCode(raw) {
    const code = (raw || '').trim().toLowerCase().replace(/\s+/g, '');
    const fb = document.getElementById('spellFeedback');

    // Developer Secret Code unlocks ALL Spells + Developer Control Panel!
    if (code === DEV_SECRET_CODE) {
      devState.unlocked = true;
      AudioFX.ult();
      document.getElementById('btnDevPanel').classList.remove('hidden');
      if (fb) {
        fb.textContent = 'MODO DESENVOLVEDOR ATIVADO! Todos os Spells foram destrancados e o Painel DEV (F9) está liberado!';
        fb.className = 'text-xs font-bold text-amber-300 mb-3 min-h-[18px] shrink-0';
      }
      renderSpellsList();
      return;
    }

    if (!devState.unlocked) {
      AudioFX.hurt();
      if (fb) {
        fb.textContent = 'SPELLS LACRADOS! Digite o código secreto de desenvolvedor para destrancar.';
        fb.className = 'text-xs font-bold text-red-400 mb-3 min-h-[18px] shrink-0';
      }
      return;
    }

    const sp = MARVEL_SPELLS.find(s => s.code === code || s.vsRef === code);
    if (!sp) {
      if (fb) { fb.textContent = 'Código não reconhecido. Clique em um código abaixo ou digite exatamente!'; fb.className = 'text-xs font-bold text-red-400 mb-3 min-h-[18px] shrink-0'; }
      return;
    }
    AudioFX.ult();
    if (sp.kind === 'unlock_doom') {
      activeSpells.doomUnlocked = true;
      localStorage.setItem('vd_spell_doom', '1');
      unlockAchievement('secret_doom');
      ensureDoomHeroIfUnlocked();
      selectedHeroId = 'doom';
      renderHeroGrid(document.getElementById('teamFilter').value);
      updateHeroPreview();
      fb.textContent = 'SEGREDO DESBLOQUEADO: DOUTOR DESTINO agora é jogável!';
    } else if (sp.kind === 'toggle_jupiter') {
      activeSpells.jupiter = !activeSpells.jupiter;
      if (activeSpells.jupiter) activeSpells.mars = false;
      fb.textContent = `Gravidade de Júpiter: ${activeSpells.jupiter ? 'ATIVADA' : 'DESATIVADA'}!`;
    } else if (sp.kind === 'toggle_mars') {
      activeSpells.mars = !activeSpells.mars;
      if (activeSpells.mars) activeSpells.jupiter = false;
      fb.textContent = `Gravidade de Marte: ${activeSpells.mars ? 'ATIVADA' : 'DESATIVADA'}!`;
    } else if (sp.kind === 'toggle_spin') {
      activeSpells.spin = !activeSpells.spin;
      fb.textContent = `Incursão Giratória: ${activeSpells.spin ? 'ATIVADA' : 'DESATIVADA'}!`;
    } else if (sp.kind === 'toggle_spoopy') {
      activeSpells.spoopy = !activeSpells.spoopy;
      fb.textContent = `Temporada Sombria (Halloween): ${activeSpells.spoopy ? 'ATIVADA' : 'DESATIVADA'}!`;
    } else if (sp.kind === 'toggle_infult') {
      activeSpells.infult = !activeSpells.infult;
      fb.textContent = `Joias do Infinito (Ult 100%): ${activeSpells.infult ? 'ATIVADA' : 'DESATIVADA'}!`;
    } else if (sp.kind === 'toggle_giant') {
      activeSpells.giant = !activeSpells.giant;
      fb.textContent = `Modo Gigante Permanente: ${activeSpells.giant ? 'ATIVADO' : 'DESATIVADO'}!`;
    } else if (sp.kind === 'toggle_arsenal') {
      activeSpells.arsenal = !activeSpells.arsenal;
      fb.textContent = `Arsenal dos Vingadores Inicial: ${activeSpells.arsenal ? 'ATIVADO' : 'DESATIVADO'}!`;
    }
    fb.className = 'text-xs font-bold text-emerald-300 mb-3 min-h-[18px] shrink-0';
    renderSpellsList();
  }

  function renderSpellsList() {
    const listEl = document.getElementById('spellsList');
    if (!listEl) return;
    listEl.innerHTML = '';

    if (!devState.unlocked) {
      listEl.innerHTML = `
        <div class="pixel-box bg-slate-900/90 border-2 border-red-500/60 p-6 text-center space-y-2">
          <div class="font-pixel text-xs text-red-400">ACESSO LACRADO</div>
          <p class="text-sm text-slate-300">Os Pergaminhos do Multiverso e o Modo Desenvolvedor estão protegidos por selo arcano.</p>
          <p class="text-xs text-amber-300">Insira o código secreto de desenvolvedor acima para destrancar todos os Spells e liberar o painel DEV (F9).</p>
        </div>
      `;
      return;
    }

    MARVEL_SPELLS.forEach(sp => {
      const isOn = (sp.kind === 'unlock_doom' && activeSpells.doomUnlocked)
        || (sp.kind === 'toggle_jupiter' && activeSpells.jupiter)
        || (sp.kind === 'toggle_mars' && activeSpells.mars)
        || (sp.kind === 'toggle_spin' && activeSpells.spin)
        || (sp.kind === 'toggle_spoopy' && activeSpells.spoopy)
        || (sp.kind === 'toggle_infult' && activeSpells.infult)
        || (sp.kind === 'toggle_giant' && activeSpells.giant)
        || (sp.kind === 'toggle_arsenal' && activeSpells.arsenal);

      const row = document.createElement('div');
      row.className = `pixel-box p-2.5 border ${isOn ? 'border-emerald-400 bg-emerald-950/50' : 'border-slate-700 bg-slate-900/80'} flex items-center justify-between gap-3`;
      row.innerHTML = `
        <div class="min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="font-pixel text-[8px] text-amber-300">${sp.code}</span>
            <span class="text-[11px] text-slate-400">(VS: ${sp.vsRef})</span>
            ${isOn ? '<span class="font-pixel text-[7px] text-emerald-300">[ATIVO]</span>' : ''}
          </div>
          <div class="text-sm font-bold text-white">${sp.title}</div>
          <div class="text-xs text-slate-300">${sp.desc}</div>
        </div>
        <button class="shrink-0 px-2.5 py-1.5 bg-slate-800 hover:bg-amber-500 hover:text-slate-950 border border-slate-500 font-pixel text-[7px] text-amber-200">
          ${isOn ? 'ALTERNAR' : 'USAR'}
        </button>
      `;
      row.querySelector('button').onclick = () => {
        document.getElementById('spellInput').value = sp.code;
        castSpellCode(sp.code);
      };
      listEl.appendChild(row);
    });
  }

  document.getElementById('btnOpenSpells').onclick = () => {
    renderSpellsList();
    document.getElementById('spellsModal').classList.remove('hidden');
  };
  document.getElementById('btnCloseSpells').onclick = () => {
    document.getElementById('spellsModal').classList.add('hidden');
  };
  document.getElementById('btnCastSpell').onclick = () => {
    castSpellCode(document.getElementById('spellInput').value);
  };
  document.getElementById('spellInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') castSpellCode(e.target.value);
  });

  // ==================== DEVELOPER MODE PANEL HANDLERS ====================
  document.getElementById('btnDevPanel').onclick = () => {
    document.getElementById('devPanel').classList.toggle('hidden');
  };
  document.getElementById('btnCloseDev').onclick = () => {
    document.getElementById('devPanel').classList.add('hidden');
  };
  document.getElementById('devGodBtn').onclick = () => {
    devState.godMode = !devState.godMode;
    const b = document.getElementById('devGodBtn');
    b.textContent = `GOD: ${devState.godMode ? 'ON' : 'OFF'}`;
    b.className = devState.godMode
      ? 'px-2 py-1 bg-emerald-700 border border-emerald-300 font-bold text-[11px] text-white'
      : 'px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-600 font-bold text-[11px] text-slate-200';
  };
  document.getElementById('devNoCdBtn').onclick = () => {
    devState.noCd = !devState.noCd;
    const b = document.getElementById('devNoCdBtn');
    b.textContent = `NO CD: ${devState.noCd ? 'ON' : 'OFF'}`;
    b.className = devState.noCd
      ? 'px-2 py-1 bg-sky-700 border border-sky-300 font-bold text-[11px] text-white'
      : 'px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-600 font-bold text-[11px] text-slate-200';
  };
  document.getElementById('devFullUltBtn').onclick = () => {
    if (player) { player.ult = 100; AudioFX.pickup(); }
  };
  document.getElementById('devHealBtn').onclick = () => {
    if (player) { player.hp = player.maxHp; player.shield = 200; AudioFX.pickup(); spawnText(player.x, player.y - 30, 'MAX HP!', '#4ade80', 10); }
  };
  document.getElementById('devNukeBtn').onclick = () => {
    if (!isRunning) return;
    enemies.forEach(e => { e.hp = 0; kills++; score += e.score || 60; spawnPixels(e.x, e.y, '#facc15', 14, 220, 5); });
    enemies = [];
    AudioFX.explode();
    camera.shake = 14;
  };
  document.getElementById('devUpgradeBtn').onclick = () => {
    if (isRunning && !isPaused) openUpgradeModal(() => {});
  };
  document.getElementById('devSpawnBossBtn').onclick = () => {
    if (!isRunning || !player) return;
    const bType = document.getElementById('devBossSelect').value;
    spawnEnemy(bType, Math.max(90, Math.min(ARENA_W - 90, player.x + 220)), Math.max(90, Math.min(ARENA_H - 90, player.y - 120)), 1);
    AudioFX.bossWarn();
    showWaveBanner(`DEV SPAWN: ${ENEMY_TYPES[bType].name}!`, 2.2);
  };
  const dmgSteps = [1, 2, 5, 10];
  document.getElementById('devDmgMultBtn').onclick = () => {
    const idx = (dmgSteps.indexOf(devState.dmgMult) + 1) % dmgSteps.length;
    devState.dmgMult = dmgSteps[idx];
    document.getElementById('devDmgMultBtn').textContent = `DANO: ${devState.dmgMult}x`;
  };
  const spdSteps = [1, 1.5, 2];
  document.getElementById('devSpdMultBtn').onclick = () => {
    const idx = (spdSteps.indexOf(devState.spdMult) + 1) % spdSteps.length;
    devState.spdMult = spdSteps[idx];
    document.getElementById('devSpdMultBtn').textContent = `VEL: ${devState.spdMult}x`;
  };

  ensureDoomHeroIfUnlocked();
  initSprites();

  // ==================== ONLINE SQUAD LOBBY BINDINGS ====================
  function renderSquadRosterUI(roster) {
    const list = document.getElementById('squadRosterList');
    const countBadge = document.getElementById('squadCountBadge');
    const openBtn = document.getElementById('btnOpenSquad');
    const startBtn = document.getElementById('btnStartGame');
    const count = roster.length || 1;
    if (countBadge) countBadge.textContent = `${count} / 5`;
    if (openBtn) openBtn.textContent = SquadNet.isOnline() ? `SQUAD ONLINE (${count}/5)` : 'SQUAD ONLINE (1/5)';

    if (SquadNet.isClient()) {
      startBtn.textContent = 'AGUARDANDO HOST INICIAR...';
      startBtn.disabled = true;
      startBtn.classList.add('opacity-60');
    } else {
      startBtn.textContent = SquadNet.isHost() && count > 1 ? `INICIAR SQUAD (${count} JOGADORES)` : 'INICIAR BATALHA';
      startBtn.disabled = false;
      startBtn.classList.remove('opacity-60');
    }

    if (!list) return;
    if (!SquadNet.isOnline()) {
      const h = HEROES.find(x => x.id === selectedHeroId) || HEROES[0];
      list.innerHTML = `<div class="flex justify-between p-1.5 bg-slate-950 border border-slate-700"><span class="text-white font-bold">1. ${document.getElementById('squadNickInput')?.value || 'Vingador'} (Você)</span><span class="text-emerald-300 font-bold">${h.name}</span></div>`;
      return;
    }
    list.innerHTML = roster.map((m, idx) => {
      const h = HEROES.find(x => x.id === m.heroId) || HEROES[0];
      const isMe = m.id === SquadNet.getMyId();
      return `<div class="flex justify-between items-center p-1.5 bg-slate-950 border ${isMe ? 'border-cyan-400' : 'border-slate-700'}"><span class="text-white font-bold">${idx + 1}. ${m.name} ${m.isHost ? '<span class="text-amber-300 text-[10px]">[HOST]</span>' : ''} ${isMe ? '<span class="text-cyan-300 text-[10px]">(Você)</span>' : ''}</span><span class="text-emerald-300 font-bold">${h.name}</span></div>`;
    }).join('');
  }

  SquadNet.init({
    onStatus: msg => {
      const el = document.getElementById('squadStatusText');
      if (el) el.textContent = msg;
      const inRoom = SquadNet.isOnline();
      document.getElementById('squadRoomBar').classList.toggle('hidden', !inRoom);
      document.getElementById('squadConnectBox').classList.toggle('hidden', inRoom);
      if (inRoom) document.getElementById('squadRoomCodeText').textContent = SquadNet.getRoomCode();
    },
    onRoster: roster => {
      renderSquadRosterUI(roster);
    },
    onStartGame: data => {
      // Client starts match synchronized with Host!
      document.getElementById('squadModal').classList.add('hidden');
      selectedMode = data.mode || 'endless';
      selectedDifficulty = data.difficulty || 'normal';
      const def = HEROES.find(h => h.id === selectedHeroId) || HEROES[0];
      buildArena(data.arena || 'latveria');
      player = {
        def, x: ARENA_W / 2, y: ARENA_H / 2 + 160,
        hp: def.hp, maxHp: def.hp, shield: 0, ult: 0, level: 1, xp: 0, xpNext: 100,
        angle: -Math.PI / 2, facingLeft: false, moving: false, walkT: 0,
        cdAtk: 0, cdQ: 0, cdE: 0, cdDash: 0, invuln: 0.5, hitFlash: 0, buffTimer: 0, downed: false
      };
      document.getElementById('hudHeroName').textContent = def.name;
      document.getElementById('hudHeroRole').textContent = `${def.title} • SQUAD`;
      document.getElementById('skillNameAtk').textContent = def.atkName;
      document.getElementById('skillNameQ').textContent = def.qName;
      document.getElementById('skillNameE').textContent = def.eName;
      document.getElementById('skillNameR').textContent = def.rName;
      const pCanvas = document.getElementById('hudPortrait');
      const pCtx = pCanvas.getContext('2d');
      pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
      drawPixelSprite(pCtx, SPRITES[def.id], 22, 24, 1.35, false, 0, false);
      document.getElementById('startOverlay').classList.add('hidden');
      document.getElementById('endModal').classList.add('hidden');
      document.getElementById('hudOverlay').classList.remove('hidden');
      document.getElementById('touchControls').classList.toggle('hidden', !touchEnabled);
      isRunning = true; isPaused = false;
      AudioFX.startMusic(false);
    },
    onClientInput: (peerId, data) => {
      const rp = remotePlayers.get(peerId);
      if (!rp || rp.downed) return;
      rp.x = Math.max(40, Math.min(ARENA_W - 40, data.x));
      rp.y = Math.max(40, Math.min(ARENA_H - 40, data.y));
      rp.angle = data.angle;
      rp.facingLeft = !!data.facingLeft;
      rp.moving = !!data.moving;
      rp.atkHeld = !!data.atk;
    },
    onClientAction: (peerId, data) => {
      const rp = remotePlayers.get(peerId);
      if (!rp || rp.downed) return;
      const a = data.angle || 0;
      if (data.action === 'q') {
        for (let i = -1; i <= 1; i++) {
          projectiles.push({ from: 'player', x: rp.x, y: rp.y, vx: Math.cos(a + i * 0.2) * 720, vy: Math.sin(a + i * 0.2) * 720, r: 10, dmg: rp.def.dmg * 1.6, color: rp.def.color, pierce: 2, hitSet: new Set(), life: 0.75 });
        }
      } else if (data.action === 'e') {
        spawnExplosion(rp.x, rp.y, 145, rp.def.dmg * 2.0, rp.def.color);
      } else if (data.action === 'r') {
        spawnExplosion(rp.x, rp.y, 260, rp.def.dmg * 3.5, '#facc15');
        showWaveBanner(`${rp.name} USOU ULTIMATE!`, 1.6);
      }
    },
    onWorldState: data => {
      if (!isRunning) return;
      if (data.arena && data.arena !== selectedArena) buildArena(data.arena);
      score = data.score || 0;
      kills = data.kills || 0;
      chapterIdx = data.chapterIdx || 0;
      endlessWave = data.endlessWave || 1;
      if (data.waveBanner > 0.2 && data.waveBannerText) { waveBannerText = data.waveBannerText; waveBanner = data.waveBanner; }

      // Sync enemies & projectiles from Host
      enemies = (data.enemies || []).map(e => Object.assign({ walkT: animClock * 8, hitFlash: e.hitFlash ? 0.1 : 0 }, e));
      projectiles = (data.projectiles || []).map(p => Object.assign({ from: 'player', life: 0.5 }, p));

      // Sync Squadmates & own authoritative HP
      remotePlayers.clear();
      (data.players || []).forEach(pl => {
        if (pl.id === SquadNet.getMyId()) {
          if (player) { player.hp = pl.hp; player.maxHp = pl.maxHp; player.downed = !!pl.downed; }
        } else {
          const rDef = HEROES.find(h => h.id === pl.heroId) || HEROES[0];
          remotePlayers.set(pl.id, Object.assign({ def: rDef, walkT: animClock * 8 }, pl));
        }
      });
    },
    onDisconnect: () => {
      remotePlayers.clear();
      if (isRunning && SquadNet.isClient()) endGame(false);
    }
  });

  document.getElementById('btnOpenSquad').onclick = () => {
    renderSquadRosterUI(SquadNet.getRoster());
    document.getElementById('squadModal').classList.remove('hidden');
  };
  document.getElementById('btnCloseSquad').onclick = () => {
    document.getElementById('squadModal').classList.add('hidden');
  };
  document.getElementById('btnCreateRoom').onclick = () => {
    SquadNet.createRoom(document.getElementById('squadNickInput').value, selectedHeroId);
  };
  document.getElementById('btnJoinRoom').onclick = () => {
    SquadNet.joinRoom(document.getElementById('squadCodeInput').value, document.getElementById('squadNickInput').value, selectedHeroId);
  };
  document.getElementById('btnLeaveRoom').onclick = () => {
    SquadNet.leave();
    remotePlayers.clear();
    renderSquadRosterUI([]);
  };
  document.getElementById('btnCopyCode').onclick = () => {
    navigator.clipboard?.writeText(SquadNet.getRoomCode());
    document.getElementById('squadStatusText').textContent = `Código ${SquadNet.getRoomCode()} copiado!`;
  };
  document.getElementById('btnCopyLink').onclick = () => {
    const url = `${window.location.origin}${window.location.pathname}?sala=${SquadNet.getRoomCode()}`;
    navigator.clipboard?.writeText(url);
    document.getElementById('squadStatusText').textContent = 'Link de convite do Squad copiado!';
  };

  // Auto-open Squad modal if opened via ?sala=DOOM-XXXX invite link
  const urlSala = new URLSearchParams(window.location.search).get('sala');
  if (urlSala) {
    document.getElementById('squadCodeInput').value = urlSala.toUpperCase();
    document.getElementById('squadModal').classList.remove('hidden');
    document.getElementById('squadStatusText').textContent = `Convite recebido para a sala ${urlSala.toUpperCase()}! Clique em ENTRAR.`;
  }

  const hbInit = document.getElementById('highScoreBadge');
  if (hbInit) hbInit.textContent = `RECORDE: ${highScore}`;
  renderHeroGrid();
  updateHeroPreview();
  requestAnimationFrame(loop);
})();
