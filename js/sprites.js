// ==================== HD-2D PROCEDURAL PIXEL SPRITES (32x32) ====================
const SPRITES = {};

function createSpriteFrames(id, look, opts = {}) {
  const frames = [];
  for (let frame = 0; frame < 2; frame++) {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const g = c.getContext('2d');
    const px = (x, y, w, h, col) => {
      g.fillStyle = col;
      g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const L = Object.assign({
      skin: '#f1c27d',
      hair: '#1e293b',
      primary: '#1d4ed8',
      secondary: '#0f172a',
      trim: '#94a3b8',
      cape: null,
      glow: '#38bdf8'
    }, look || {});

    const isBig = opts.big || id === 'thing' || id === 'sentinel' || id === 'beast' || id === 'thanos';
    const by = frame === 1 ? 1 : 0;
    const bx = isBig ? 9 : 11;
    const bw = isBig ? 14 : 10;

    // Ground Contact Shadow
    px(7, 29, 18, 2, 'rgba(0,0,0,0.48)');

    // ==================== BACK ACCESSORIES (WINGS / CAPES / KATANAS / TAIL) ====================
    if (id === 'sam') {
      // Iconic Vibranium Mechanical Wings (open & glowing)
      const wf = frame === 1 ? -1 : 0;
      px(1, by + 7 + wf, 9, 3, '#cbd5e1');
      px(2, by + 10 + wf, 8, 3, '#1d4ed8');
      px(3, by + 13 + wf, 7, 2, '#dc2626');
      px(5, by + 15 + wf, 5, 2, '#38bdf8');
      px(22, by + 7 + wf, 9, 3, '#cbd5e1');
      px(22, by + 10 + wf, 8, 3, '#1d4ed8');
      px(22, by + 13 + wf, 7, 2, '#dc2626');
      px(22, by + 15 + wf, 5, 2, '#38bdf8');
    } else if (id === 'deadpool') {
      // Crossed Katanas on Deadpool's back
      px(7, by + 5, 2, 2, '#94a3b8');
      px(8, by + 7, 2, 2, '#cbd5e1');
      px(9, by + 9, 2, 2, '#94a3b8');
      px(23, by + 5, 2, 2, '#94a3b8');
      px(22, by + 7, 2, 2, '#cbd5e1');
      px(21, by + 9, 2, 2, '#94a3b8');
      // Katana hilts
      px(6, by + 3, 2, 2, '#0f172a');
      px(24, by + 3, 2, 2, '#0f172a');
    } else if (id === 'rocket') {
      // Rocket Raccoon's iconic striped tail!
      px(4, by + 18, 6, 3, '#78350f');
      px(5, by + 18, 2, 3, '#0f172a');
      px(2, by + 16 + frame, 4, 3, '#78350f');
      px(3, by + 16 + frame, 1, 3, '#0f172a');
    } else if (id === 'blackwidow') {
      // Natasha's flowing red hair behind shoulders
      px(9, by + 3, 14, 9, '#b91c1c');
      px(10, by + 10, 12, 3, '#dc2626');
    } else if (id === 'nightcrawler' || id === 'nightcrawler_boss') {
      // Nightcrawler's iconic pointed tail
      px(5, by + 19, 5, 2, '#3b0764');
      px(3, by + 17 + frame, 3, 2, '#3b0764');
      px(2, by + 15 + frame, 2, 2, '#4c1d95');
    }

    // Cape (behind body)
    if (L.cape) {
      px(bx - 2, by + 10, bw + 4, 15, L.cape);
      px(bx - 3, by + 15 + frame, bw + 6, 9, L.cape);
      if (id === 'strange') {
        // High red collar for Cloak of Levitation
        px(9, by + 6, 3, 5, '#dc2626');
        px(20, by + 6, 3, 5, '#dc2626');
        px(10, by + 7, 1, 3, '#facc15');
        px(21, by + 7, 1, 3, '#facc15');
      }
    }

    // ==================== LEGS & BOOTS ====================
    const legL = frame === 0 ? 0 : -1;
    const legR = frame === 0 ? -1 : 0;
    px(bx + 1, by + 20 + legL, 4, 8, L.secondary);
    px(bx + bw - 5, by + 20 + legR, 4, 8, L.secondary);
    px(bx + 1, by + 26 + legL, 4, 3, L.trim);
    px(bx + bw - 5, by + 26 + legR, 4, 3, L.trim);

    // Namor ankle wings
    if (id === 'namor') {
      px(bx - 1, by + 26 + legL, 2, 2, '#f8fafc');
      px(bx + bw - 1, by + 26 + legR, 2, 2, '#f8fafc');
    }

    // ==================== TORSO & UNIQUE SUIT DETAILS ====================
    px(bx, by + 10, bw, 10, L.primary);

    // Belt & Metallic Buckle
    px(bx, by + 18, bw, 2, L.trim);
    px(15, by + 18, 2, 2, '#facc15');

    if (id === 'ironman') {
      // Iron Man Mark 85 Red & Gold Armor + Glowing Arc Reactor + Gold Thighs!
      px(11, by + 10, 10, 9, '#dc2626');
      px(11, by + 14, 2, 4, '#facc15'); px(19, by + 14, 2, 4, '#facc15');
      px(14, by + 11, 4, 4, '#0284c7');
      px(15, by + 12, 2, 2, '#e0f2fe'); // Arc Reactor Core
      px(12, by + 17, 8, 2, '#facc15'); // Gold abs/belt
      px(bx + 1, by + 20 + legL, 4, 3, '#facc15'); // Gold thigh armor
      px(bx + bw - 5, by + 20 + legR, 4, 3, '#facc15');
      px(bx + 1, by + 28, 3, 2, '#38bdf8'); // Boot repulsor glow
      px(bx + bw - 4, by + 28, 3, 2, '#38bdf8');
    } else if (id === 'warmachine') {
      // War Machine Heavy Gunmetal Armor + Red Reactor + Shoulder Minigun!
      px(11, by + 10, 10, 9, '#334155');
      px(12, by + 11, 8, 6, '#475569');
      px(15, by + 12, 2, 2, '#ef4444'); // Red Arc Reactor
      px(12, by + 17, 8, 2, '#94a3b8');
      // Shoulder-mounted Minigun
      px(bx + bw - 2, by + 4, 4, 6, '#64748b');
      px(bx + bw + 1, by + 5, 5, 3, '#cbd5e1');
      px(bx + bw + 5, by + 5, 2, 3, '#0f172a');
    } else if (id === 'vision') {
      // Vision Teal Suit + Golden Diamond Chest + Yellow Gloves/Boots
      px(11, by + 10, 10, 9, '#0f766e');
      px(14, by + 11, 4, 4, '#facc15');
      px(15, by + 12, 2, 2, '#fef08a');
      px(11, by + 17, 10, 2, '#facc15');
    } else if (id === 'blackwidow') {
      // Black Widow Stealth Suit + Red Hourglass Belt + Wrist Stingers
      px(11, by + 10, 10, 9, '#0f172a');
      px(12, by + 11, 1, 6, '#334155'); px(19, by + 11, 1, 6, '#334155');
      px(11, by + 18, 10, 2, '#334155');
      px(15, by + 17, 2, 3, '#ef4444'); // Red Hourglass
    } else if (id === 'hawkeye') {
      // Hawkeye Purple Vest + Diagonal Strap + Quiver of 3 Purple Arrows!
      px(bx - 4, by + 5, 4, 7, '#78350f');
      px(bx - 4, by + 3, 1, 2, '#c084fc'); px(bx - 2, by + 2, 1, 3, '#c084fc'); px(bx - 1, by + 3, 1, 2, '#c084fc');
      px(11, by + 10, 10, 9, '#1e293b');
      px(12, by + 11, 8, 6, '#581c87');
      px(13, by + 11, 2, 2, '#a855f7'); px(15, by + 13, 2, 2, '#a855f7'); px(17, by + 15, 2, 2, '#a855f7');
    } else if (id === 'starlord') {
      // Star-Lord Iconic Open Maroon Leather Coat + Grey Tee + Belt
      px(11, by + 10, 10, 11, '#7f1d1d');
      px(13, by + 10, 6, 8, '#64748b');
      px(12, by + 17, 8, 2, '#451a03');
      px(15, by + 17, 2, 2, '#facc15');
    } else if (id === 'rocket') {
      // Rocket Guardians Orange/Blue Tactical Flight Suit
      px(11, by + 10, 10, 9, '#ea580c');
      px(13, by + 11, 6, 5, '#1d4ed8');
      px(14, by + 12, 4, 2, '#facc15');
    } else if (id === 'valkyrie') {
      // Valkyrie White & Silver Asgardian Armor + Blue Sash
      px(11, by + 10, 10, 9, '#f8fafc');
      px(12, by + 11, 2, 2, '#1d4ed8'); px(14, by + 13, 2, 2, '#1d4ed8'); px(16, by + 15, 2, 2, '#1d4ed8');
      px(11, by + 18, 10, 2, '#94a3b8');
    } else if (id === 'ultron') {
      px(12, by + 11, 8, 7, '#94a3b8');
      px(14, by + 12, 4, 3, '#ef4444');
      px(15, by + 13, 2, 1, '#fca5a5');
    } else if (id === 'thanos') {
      px(bx, by + 10, bw, 9, '#ca8a04');
      px(bx + 2, by + 11, bw - 4, 6, '#1e3a8a');
      px(14, by + 12, 4, 4, '#facc15');
    } else if (id === 'thor') {
      // Asgardian Armor Discs
      px(13, by + 11, 2, 2, '#e2e8f0'); px(17, by + 11, 2, 2, '#e2e8f0');
      px(13, by + 14, 2, 2, '#94a3b8'); px(17, by + 14, 2, 2, '#94a3b8');
      px(15, by + 12, 2, 2, '#38bdf8');
    } else if (id === 'steve') {
      // Steve Rogers Black Nomad Tactical Jacket (NO Captain America uniform, NO star, NO stripes!)
      px(bx, by + 10, bw, 10, '#111827');
      px(13, by + 11, 6, 7, '#1f2937');
      px(15, by + 11, 2, 7, '#0f172a'); // jacket zipper/seam
      px(bx, by + 18, bw, 2, '#1f2937');
      px(15, by + 18, 2, 2, '#475569');
    } else if (id === 'sam') {
      // Sam Wilson White/Blue/Red V-Chest + Star
      px(11, by + 10, 10, 4, '#f8fafc');
      px(13, by + 14, 6, 4, '#1d4ed8');
      px(15, by + 11, 2, 2, '#dc2626');
      px(14, by + 12, 4, 1, '#dc2626');
    } else if (id === 'redguardian') {
      px(15, by + 12, 2, 2, '#ffffff');
      px(14, by + 13, 4, 1, '#ffffff');
    } else if (id === 'johnwalker') {
      // U.S. Agent Dark Tactical Suit with Red/White Stripes & Star
      px(15, by + 11, 2, 2, '#cbd5e1');
      px(12, by + 14, 2, 4, '#dc2626');
      px(15, by + 14, 2, 4, '#f8fafc');
      px(18, by + 14, 2, 4, '#dc2626');
    } else if (id === 'ghost') {
      // Ghost White/Grey Quantum Containment Suit with Red Core Lines
      px(12, by + 11, 8, 6, '#f1f5f9');
      px(14, by + 12, 4, 4, '#334155');
      px(15, by + 13, 2, 2, '#ef4444');
      px(11, by + 15, 2, 2, '#94a3b8'); px(19, by + 15, 2, 2, '#94a3b8');
    } else if (id === 'reed' || id === 'sue' || id === 'johnny') {
      // Fantastic Four Emblem
      px(14, by + 11, 4, 4, '#f8fafc');
      px(15, by + 12, 2, 2, id === 'johnny' ? '#f97316' : '#0284c7');
      if (id === 'johnny') {
        // Flame aura pixels around body
        px(bx - 1, by + 11 + frame, 2, 3, '#fde047');
        px(bx + bw, by + 12 - frame, 2, 3, '#fde047');
      }
    } else if (id === 'tobey' || id === 'tobey_boss') {
      // Spider-Man Webbing & Chest Spider
      px(11, by + 15, 2, 3, '#1d4ed8');
      px(19, by + 15, 2, 3, '#1d4ed8');
      px(15, by + 12, 2, 3, '#0f172a');
      px(13, by + 12, 1, 2, '#0f172a'); px(18, by + 12, 1, 2, '#0f172a');
    } else if (id === 'wolverine') {
      // Classic Yellow & Blue Wolverine Tiger Stripes + Red X Belt
      px(11, by + 12, 3, 1, '#0f172a'); px(18, by + 12, 3, 1, '#0f172a');
      px(11, by + 15, 3, 1, '#0f172a'); px(18, by + 15, 3, 1, '#0f172a');
      px(bx, by + 18, bw, 2, '#dc2626');
      px(15, by + 18, 2, 2, '#facc15');
    } else if (id === 'deadpool') {
      // Deadpool Red/Black Tactical Suit & Round Belt Buckle
      px(11, by + 10, 2, 8, '#0f172a');
      px(19, by + 10, 2, 8, '#0f172a');
      px(13, by + 11, 6, 7, '#dc2626');
      px(12, by + 13, 8, 1, '#1e293b'); // chest harness strap
      px(bx, by + 18, bw, 2, '#451a03'); // brown pouches belt
      px(15, by + 18, 2, 2, '#ef4444'); // Deadpool buckle
    } else if (id === 'cyclops' || id === 'cyclops_boss') {
      // Yellow X-Bandolier across chest
      px(12, by + 10, 2, 2, '#facc15');
      px(14, by + 12, 2, 2, '#facc15');
      px(16, by + 14, 2, 2, '#facc15');
      px(18, by + 16, 2, 2, '#facc15');
      px(15, by + 18, 2, 2, '#ef4444');
    } else if (id === 'rocket') {
      // Rocket Raccoon's iconic striped tail!
      px(4, by + 18, 6, 3, '#78350f');
      px(5, by + 18, 2, 3, '#0f172a');
      px(2, by + 16 + frame, 4, 3, '#78350f');
      px(3, by + 16 + frame, 1, 3, '#0f172a');
    } else if (id === 'blackwidow') {
      // Natasha's flowing red hair behind shoulders
      px(9, by + 3, 14, 9, '#b91c1c');
      px(10, by + 10, 12, 3, '#dc2626');
    } else if (id === 'nightcrawler' || id === 'nightcrawler_boss') {
      // Red & White V-shape chest
      px(12, by + 10, 8, 2, '#dc2626');
      px(13, by + 12, 6, 3, '#dc2626');
      px(14, by + 15, 4, 2, '#dc2626');
      px(15, by + 18, 2, 2, '#ef4444');
    } else if (id === 'thing') {
      // Rocky Cracks + Blue Shorts
      px(11, by + 11, 2, 2, '#9a3412'); px(17, by + 13, 3, 2, '#9a3412');
      px(14, by + 15, 2, 2, '#7c2d12');
      px(bx, by + 18, bw, 4, '#0284c7');
    } else if (id === 'sentry') {
      px(14, by + 11, 4, 4, '#1d4ed8');
      px(15, by + 12, 2, 2, '#fde047');
    } else if (id === 'strange') {
      px(15, by + 10, 2, 2, '#facc15');
      px(15, by + 10, 1, 1, '#10b981');
    } else if (id === 'shuri') {
      // Wakanda Vibranium Necklace
      px(13, by + 10, 6, 2, '#facc15');
      px(14, by + 12, 4, 1, '#c084fc');
    } else if (id === 'shangchi') {
      px(14, by + 11, 4, 6, '#1e293b');
      px(15, by + 12, 2, 4, '#facc15');
    } else if (id === 'doom') {
      px(12, by + 11, 2, 2, '#facc15'); px(18, by + 11, 2, 2, '#facc15');
      px(14, by + 13, 4, 3, '#10b981');
    } else if (id === 'sentinel') {
      px(14, by + 12, 4, 4, '#facc15');
      px(15, by + 13, 2, 2, '#ef4444');
    }

    // ==================== ARMS & SHOULDER PADS ====================
    const leftArmCol = id === 'bucky' ? '#cbd5e1' : L.primary;
    px(bx - 3, by + 10, 3, 9, leftArmCol);
    px(bx + bw, by + 10, 3, 9, L.primary);
    px(bx - 3, by + 10, 3, 3, id === 'wolverine' ? '#1d4ed8' : (id === 'bucky' ? '#94a3b8' : L.trim));
    px(bx + bw, by + 10, 3, 3, id === 'wolverine' ? '#1d4ed8' : L.trim);
    if (id === 'bucky') px(bx - 2, by + 11, 1, 1, '#dc2626'); // Red Star on Metal Arm
    px(bx - 3, by + 18, 3, 2, id === 'bucky' ? '#cbd5e1' : L.skin);
    px(bx + bw, by + 18, 3, 2, L.skin);

    // Shang-Chi Ten Rings on Forearms
    if (id === 'shangchi') {
      px(bx - 3, by + 15, 3, 1, '#facc15');
      px(bx - 3, by + 17, 3, 1, '#facc15');
      px(bx + bw, by + 15, 3, 1, '#facc15');
      px(bx + bw, by + 17, 3, 1, '#facc15');
    }

    // ==================== HEAD, MASKS & HELMETS ====================
    px(11, by + 2, 10, 8, L.skin);
    px(10, by + 1, 12, 3, L.hair);

    if (id === 'ironman') {
      // Classic Iron Man Helmet: Red dome + Gold faceplate + Glowing Cyan Eyes + Chin line
      px(10, by + 1, 12, 9, '#dc2626');
      px(12, by + 2, 8, 7, '#facc15');
      px(14, by + 1, 4, 2, '#dc2626');
      px(12, by + 4, 3, 2, '#38bdf8'); px(17, by + 4, 3, 2, '#38bdf8');
      px(13, by + 4, 1, 1, '#ffffff'); px(18, by + 4, 1, 1, '#ffffff');
      px(14, by + 8, 4, 1, '#991b1b');
    } else if (id === 'warmachine') {
      px(10, by + 1, 12, 9, '#334155');
      px(12, by + 2, 8, 7, '#64748b');
      px(12, by + 4, 3, 2, '#ef4444'); px(17, by + 4, 3, 2, '#ef4444');
      px(14, by + 8, 4, 1, '#0f172a');
    } else if (id === 'vision') {
      // Vision Red Synthezoid Face + Green Temple Plates + Glowing Mind Stone!
      px(10, by + 1, 12, 9, '#0f766e');
      px(12, by + 2, 8, 8, '#b91c1c');
      px(15, by + 2, 2, 2, '#fde047'); // Mind Stone
      px(15, by + 2, 1, 1, '#ffffff');
      px(13, by + 5, 2, 1, '#e0f2fe'); px(17, by + 5, 2, 1, '#e0f2fe');
    } else if (id === 'hawkeye') {
      // Hawkeye Spiky Brown Hair + Purple Tactical Shades!
      px(10, by + 0, 12, 3, '#78350f');
      px(11, by + 4, 10, 2, '#7c3aed');
      px(12, by + 4, 3, 1, '#c084fc'); px(17, by + 4, 3, 1, '#c084fc');
    } else if (id === 'starlord') {
      // Star-Lord Open-Top Helmet: Brown Hair on top + Silver Mask + Glowing Red Eyes + Respirators!
      px(10, by + 0, 12, 3, '#78350f');
      px(11, by + 3, 10, 7, '#64748b');
      px(10, by + 6, 2, 3, '#94a3b8'); px(20, by + 6, 2, 3, '#94a3b8'); // side respirators
      px(12, by + 4, 3, 2, '#ef4444'); px(17, by + 4, 3, 2, '#ef4444');
      px(13, by + 4, 1, 1, '#fca5a5'); px(18, by + 4, 1, 1, '#fca5a5');
    } else if (id === 'rocket') {
      // Rocket Raccoon Detailed Ears + Black Bandit Mask + White Snout!
      px(9, by + 0, 3, 4, '#78350f'); px(10, by + 1, 1, 2, '#fde68a');
      px(20, by + 0, 3, 4, '#78350f'); px(21, by + 1, 1, 2, '#fde68a');
      px(11, by + 2, 10, 8, '#92400e');
      px(11, by + 4, 4, 3, '#0f172a'); px(17, by + 4, 4, 3, '#0f172a');
      px(13, by + 5, 1, 1, '#ffffff'); px(18, by + 5, 1, 1, '#ffffff');
      px(14, by + 7, 4, 3, '#e2e8f0'); px(15, by + 7, 2, 1, '#0f172a'); // white snout + nose
    } else if (id === 'blackwidow') {
      px(10, by + 1, 12, 3, '#dc2626');
      px(10, by + 3, 2, 4, '#dc2626'); px(20, by + 3, 2, 4, '#dc2626');
      px(13, by + 5, 2, 1, '#0f172a'); px(17, by + 5, 2, 1, '#0f172a');
    } else if (id === 'ultron') {
      px(11, by + 1, 10, 9, '#cbd5e1');
      px(12, by + 4, 3, 2, '#ef4444'); px(17, by + 4, 3, 2, '#ef4444');
      px(13, by + 7, 6, 2, '#ef4444');
    } else if (id === 'thanos') {
      px(10, by + 1, 12, 4, '#facc15');
      px(11, by + 4, 10, 6, '#7e22ce');
      px(13, by + 5, 2, 1, '#fde047'); px(17, by + 5, 2, 1, '#fde047');
    } else if (id === 'wolverine') {
      // Iconic Yellow Mask with Black Pointed Wing-Ears!
      px(11, by + 2, 10, 6, '#facc15');
      px(12, by + 7, 8, 3, '#f1c27d'); // exposed jaw
      // Black mask fins going up-outward
      px(8, by + 0, 3, 5, '#0f172a');
      px(9, by + 3, 3, 3, '#0f172a');
      px(21, by + 0, 3, 5, '#0f172a');
      px(20, by + 3, 3, 3, '#0f172a');
      // Fierce white eyes
      px(12, by + 4, 3, 2, '#ffffff');
      px(17, by + 4, 3, 2, '#ffffff');
    } else if (id === 'deadpool') {
      // Iconic Deadpool Full Red Mask with Large Black Eye Patches & White Eyes
      px(11, by + 1, 10, 9, '#dc2626');
      px(11, by + 3, 4, 4, '#0f172a');
      px(17, by + 3, 4, 4, '#0f172a');
      px(12, by + 4, 2, 2, '#ffffff');
      px(18, by + 4, 2, 2, '#ffffff');
    } else if (id === 'tobey' || id === 'tobey_boss') {
      px(11, by + 1, 10, 9, '#dc2626');
      px(11, by + 3, 4, 3, '#0f172a');
      px(17, by + 3, 4, 3, '#0f172a');
      px(12, by + 4, 3, 2, '#ffffff');
      px(17, by + 4, 3, 2, '#ffffff');
    } else if (id === 'steve') {
      // Steve Rogers unmasked (blonde hair + light beard, NO helmet!)
      px(10, by + 1, 12, 3, '#eab308');
      px(10, by + 3, 2, 2, '#ca8a04');
      px(20, by + 3, 2, 2, '#ca8a04');
      px(13, by + 5, 2, 1, '#0f172a');
      px(17, by + 5, 2, 1, '#0f172a');
      px(13, by + 8, 6, 2, '#a16207'); // Nomad beard
    } else if (id === 'johnwalker') {
      // U.S. Agent Black Helmet with Silver/Red "A"
      px(10, by + 1, 12, 5, '#0f172a');
      px(15, by + 2, 2, 2, '#dc2626');
      px(13, by + 5, 2, 1, '#0f172a');
      px(17, by + 5, 2, 1, '#0f172a');
    } else if (id === 'ghost') {
      // Ghost Iconic White Hood + Dark Mask with Multiple Glowing Red Lenses!
      px(10, by + 0, 12, 10, '#f8fafc');
      px(11, by + 2, 10, 7, '#1e293b');
      px(12, by + 3, 2, 2, '#ef4444');
      px(18, by + 3, 2, 2, '#ef4444');
      px(15, by + 4, 2, 2, '#f87171');
      px(13, by + 6, 2, 1, '#ef4444');
      px(17, by + 6, 2, 1, '#ef4444');
    } else if (id === 'sam') {
      // Sam Wilson Red Goggles & Headpiece
      px(10, by + 1, 12, 3, '#f8fafc');
      px(11, by + 4, 10, 2, '#dc2626');
      px(12, by + 4, 3, 1, '#fca5a5');
      px(17, by + 4, 3, 1, '#fca5a5');
    } else if (id === 'loki') {
      // Loki Golden Curved Horns
      px(8, by + 0, 2, 3, '#facc15');
      px(9, by + 2, 3, 2, '#facc15');
      px(22, by + 0, 2, 3, '#facc15');
      px(20, by + 2, 3, 2, '#facc15');
      px(13, by + 5, 2, 1, '#0f172a');
      px(17, by + 5, 2, 1, '#0f172a');
    } else if (id === 'magneto' || id === 'magneto_boss') {
      // Magneto Helmet
      px(10, by + 1, 12, 8, '#7e22ce');
      px(12, by + 4, 8, 5, '#f1c27d');
      px(15, by + 2, 2, 3, '#7e22ce');
      px(13, by + 5, 2, 1, '#0f172a');
      px(17, by + 5, 2, 1, '#0f172a');
    } else if (id === 'shuri') {
      // Black Panther Helmet with Cat Ears
      px(11, by + 1, 10, 9, '#0f172a');
      px(11, by + 0, 2, 2, '#0f172a');
      px(19, by + 0, 2, 2, '#0f172a');
      px(12, by + 4, 3, 2, '#c084fc');
      px(17, by + 4, 3, 2, '#c084fc');
    } else if (id === 'antman') {
      // Ant-Man Helmet + Red Visor + Antennas
      px(10, by + 1, 12, 9, '#94a3b8');
      px(11, by + 0, 1, 2, '#cbd5e1');
      px(20, by + 0, 1, 2, '#cbd5e1');
      px(12, by + 4, 8, 2, '#ef4444');
    } else if (id === 'johnny') {
      // Flaming Head
      px(11, by + 0 + frame, 10, 3, '#fde047');
      px(13, by + 4, 2, 2, '#ffffff');
      px(17, by + 4, 2, 2, '#ffffff');
    } else if (id === 'cyclops' || id === 'cyclops_boss') {
      px(11, by + 4, 10, 2, '#ef4444');
      px(12, by + 4, 8, 1, '#fca5a5');
    } else if (opts.hood || id === 'doom' || id === 'malcora' || id === 'vespera' || id === 'morriga') {
      px(10, by + 1, 12, 9, L.hair);
      px(12, by + 3, 8, 6, id === 'doom' ? '#94a3b8' : L.skin);
      if (id === 'doom' || id === 'doombot' || id === 'doombot_gunner') {
        px(13, by + 5, 2, 1, '#34d399');
        px(17, by + 5, 2, 1, '#34d399');
      }
    } else if (id === 'sentinel') {
      px(12, by + 4, 8, 2, '#facc15');
    } else {
      if (id === 'reed') {
        // Silver temples
        px(10, by + 3, 2, 2, '#cbd5e1');
        px(20, by + 3, 2, 2, '#cbd5e1');
      }
      px(13, by + 5, 2, 1, id === 'gambit' ? '#ef4444' : '#0f172a');
      px(17, by + 5, 2, 1, id === 'gambit' ? '#ef4444' : '#0f172a');
    }

    // ==================== ICONIC WEAPONS IN HANDS ====================
    if (id === 'thanos') {
      px(bx - 5, by + 16, 5, 6, '#facc15');
      px(bx - 4, by + 17, 1, 1, '#a855f7');
      px(bx - 2, by + 17, 1, 1, '#3b82f6');
      px(bx - 4, by + 19, 1, 1, '#ef4444');
      px(bx - 2, by + 19, 1, 1, '#10b981');
    } else if (id === 'hawkeye') {
      // Recurve Bow + Bowstring + Knocked Purple Arrow!
      px(bx + bw + 3, by + 8, 2, 14, '#581c87');
      px(bx + bw + 2, by + 9, 1, 12, '#cbd5e1');
      px(bx + bw + 1, by + 14, 6, 1, '#c084fc');
    } else if (id === 'blackwidow') {
      // Dual Glowing Blue Shock Batons!
      px(bx - 5, by + 15, 2, 6, '#334155'); px(bx - 5, by + 13, 2, 2, '#38bdf8');
      px(bx + bw + 3, by + 15, 2, 6, '#334155'); px(bx + bw + 3, by + 13, 2, 2, '#38bdf8');
    } else if (id === 'valkyrie') {
      // Long Glowing Dragonfang Sword!
      px(bx + bw + 2, by + 3, 2, 16, '#f8fafc');
      px(bx + bw + 3, by + 4, 1, 13, '#38bdf8');
      px(bx + bw + 1, by + 17, 4, 2, '#facc15');
    } else if (id === 'rocket') {
      // Huge Plasma Cannon with Glowing Blue Core!
      px(bx + bw + 1, by + 13, 8, 5, '#334155');
      px(bx + bw + 2, by + 14, 4, 3, '#0284c7');
      px(bx + bw + 7, by + 14, 2, 3, '#7dd3fc');
    } else if (id === 'starlord') {
      // Dual Element Blasters (Left = Ice Blue, Right = Fire Orange!)
      px(bx - 6, by + 16, 4, 2, '#94a3b8'); px(bx - 7, by + 16, 2, 2, '#38bdf8');
      px(bx + bw + 2, by + 16, 4, 2, '#94a3b8'); px(bx + bw + 5, by + 16, 2, 2, '#f97316');
    } else if (id === 'ironman') {
      // Palm Repulsor Glow on both hands!
      px(bx - 4, by + 17, 2, 2, '#38bdf8');
      px(bx + bw + 2, by + 17, 2, 2, '#38bdf8');
    } else if (id === 'thor') {
      // STORMBREAKER (Groot wood handle + massive axe blade + hammer back + lightning)
      px(bx + bw + 2, by + 8, 2, 14, '#78350f');
      px(bx + bw + 1, by + 6, 6, 5, '#cbd5e1');
      px(bx + bw + 5, by + 5, 2, 7, '#f8fafc');
      px(bx + bw + 2, by + 7, 2, 2, '#38bdf8');
    } else if (id === 'steve') {
      // MJOLNIR ONLY (Uru Silver Hammer + Brown Handle + Lightning Glow)
      px(bx + bw + 2, by + 13, 2, 8, '#78350f');
      px(bx + bw, by + 9, 6, 4, '#cbd5e1');
      px(bx + bw + 1, by + 10, 4, 2, '#38bdf8');
    } else if (id === 'sam') {
      // Captain America Shield on left arm + Redwing blaster glow on right
      px(bx - 6, by + 12, 6, 6, '#dc2626');
      px(bx - 5, by + 13, 4, 4, '#f8fafc');
      px(bx - 4, by + 14, 2, 2, '#1d4ed8');
      px(bx + bw + 1, by + 16, 3, 3, '#38bdf8');
    } else if (id === 'wolverine') {
      // 3 Adamantium Claws on BOTH hands!
      px(bx - 6, by + 18, 4, 1, '#e2e8f0');
      px(bx - 6, by + 20, 4, 1, '#cbd5e1');
      px(bx - 6, by + 22, 4, 1, '#e2e8f0');
      px(bx + bw + 2, by + 18, 4, 1, '#e2e8f0');
      px(bx + bw + 2, by + 20, 4, 1, '#cbd5e1');
      px(bx + bw + 2, by + 22, 4, 1, '#e2e8f0');
    } else if (id === 'deadpool') {
      // Dual Pistols / Katana glint
      px(bx - 5, by + 17, 3, 2, '#334155');
      px(bx + bw + 2, by + 17, 3, 2, '#334155');
      px(bx + bw + 4, by + 17, 2, 1, '#facc15');
    } else if (id === 'redguardian') {
      // Red Shield
      px(bx - 6, by + 12, 6, 6, '#dc2626');
      px(bx - 4, by + 14, 2, 2, '#f8fafc');
    } else if (id === 'johnwalker') {
      // U.S. Agent Black/Red/Silver Tactical Shield + Pistol!
      px(bx - 6, by + 12, 6, 6, '#0f172a');
      px(bx - 5, by + 13, 4, 4, '#dc2626');
      px(bx - 4, by + 14, 2, 2, '#cbd5e1');
      px(bx + bw + 2, by + 17, 4, 2, '#475569');
      px(bx + bw + 5, by + 17, 1, 1, '#facc15');
    } else if (id === 'ghost') {
      // Quantum Phase Glitch Trail around hands
      px(bx - 4, by + 16 + frame, 2, 3, '#38bdf8');
      px(bx + bw + 2, by + 16 - frame, 2, 3, '#ef4444');
    } else if (id === 'namor') {
      // Golden Vibranium Spear
      px(bx + bw + 2, by + 4, 2, 20, '#facc15');
      px(bx + bw + 1, by + 3, 4, 3, '#22d3ee');
    } else if (id === 'gambit') {
      // Bo Staff + Glowing Pink Card
      px(bx + bw + 2, by + 5, 2, 20, '#cbd5e1');
      px(bx - 5, by + 16, 3, 4, '#f472b6');
    } else if (id === 'strange') {
      // Eldritch Mandala Ring in hand
      px(bx + bw + 1, by + 15, 4, 4, '#f59e0b');
      px(bx + bw + 2, by + 16, 2, 2, '#fef08a');
    } else if (id === 'bucky') {
      // Tactical Rifle
      px(bx + bw + 1, by + 16, 6, 2, '#475569');
      px(bx + bw + 5, by + 15, 2, 1, '#cbd5e1');
    } else {
      // Default Energy Accent
      px(bx + bw + 1, by + 16, 2, 4, L.glow);
    }

    frames.push(c);
  }
  return frames;
}

function initSprites() {
  HEROES.forEach(h => {
    SPRITES[h.id] = createSpriteFrames(h.id, h.look);
  });

  // Generate Alternate Hero Skins (Symbiote, X-Force, Iron Patriot, God Emperor Doom...)
  if (typeof ALT_SKINS !== 'undefined') {
    Object.keys(ALT_SKINS).forEach(k => {
      SPRITES[k + '_alt'] = createSpriteFrames(k + '_alt', ALT_SKINS[k].look, { hood: k === 'doom', big: k === 'doom' });
    });
  }

  SPRITES.doombot = createSpriteFrames('doombot', {
    skin: '#94a3b8', hair: '#065f46', primary: '#475569', secondary: '#1e293b', trim: '#10b981', cape: '#065f46', glow: '#34d399'
  }, { hood: true });

  SPRITES.doombot_gunner = createSpriteFrames('doombot_gunner', {
    skin: '#cbd5e1', hair: '#0f766e', primary: '#334155', secondary: '#0f172a', trim: '#38bdf8', glow: '#38bdf8'
  }, { hood: true });

  SPRITES.void_stalker = createSpriteFrames('void_stalker', {
    skin: '#4c1d95', hair: '#2e1065', primary: '#581c87', secondary: '#1e1b4b', trim: '#c084fc', glow: '#e879f9'
  });

  SPRITES.chitauri_bomber = createSpriteFrames('chitauri_bomber', {
    skin: '#ca8a04', hair: '#f97316', primary: '#7c2d12', secondary: '#431407', trim: '#fde047', glow: '#f97316'
  });

  SPRITES.ultron_heavy = createSpriteFrames('ultron_heavy', {
    skin: '#94a3b8', hair: '#475569', primary: '#334155', secondary: '#0f172a', trim: '#ef4444', glow: '#ef4444'
  }, { big: true });

  SPRITES.void_mage = createSpriteFrames('void_mage', {
    skin: '#d8b4fe', hair: '#3b0764', primary: '#4c1d95', secondary: '#1e1b4b', trim: '#f472b6', cape: '#6b21a8', glow: '#f472b6'
  }, { hood: true });

  SPRITES.sentinel = createSpriteFrames('sentinel', {
    skin: '#a855f7', hair: '#7e22ce', primary: '#4c1d95', secondary: '#1e1b4b', trim: '#ec4899', glow: '#facc15'
  }, { big: true });

  SPRITES.malcora = createSpriteFrames('malcora', {
    skin: '#fed7aa', hair: '#9a3412', primary: '#7c2d12', secondary: '#431407', trim: '#f97316', cape: '#ea580c', glow: '#fb923c'
  }, { hood: true });

  SPRITES.vespera = createSpriteFrames('vespera', {
    skin: '#e9d5ff', hair: '#581c87', primary: '#4c1d95', secondary: '#1e1b4b', trim: '#c084fc', cape: '#7e22ce', glow: '#e879f9'
  }, { hood: true });

  SPRITES.morriga = createSpriteFrames('morriga', {
    skin: '#a7f3d0', hair: '#064e3b', primary: '#065f46', secondary: '#022c22', trim: '#34d399', cape: '#059669', glow: '#34d399'
  }, { hood: true });

  SPRITES.doom = createSpriteFrames('doom', {
    skin: '#94a3b8', hair: '#047857', primary: '#64748b', secondary: '#1e293b', trim: '#facc15', cape: '#059669', glow: '#10b981'
  }, { hood: true, big: true });

  SPRITES.ultron = createSpriteFrames('ultron', {
    skin: '#cbd5e1', hair: '#94a3b8', primary: '#64748b', secondary: '#1e293b', trim: '#ef4444', glow: '#ef4444'
  }, { big: true });

  SPRITES.thanos = createSpriteFrames('thanos', {
    skin: '#7e22ce', hair: '#facc15', primary: '#ca8a04', secondary: '#1e3a8a', trim: '#facc15', glow: '#a855f7'
  }, { big: true });
}

function drawPixelSprite(ctx, spriteFrames, x, y, scale = 2.1, facingLeft = false, frameIdx = 0, hitFlash = false) {
  if (!spriteFrames || !spriteFrames.length) return;
  const img = spriteFrames[frameIdx % spriteFrames.length];
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (facingLeft) ctx.scale(-1, 1);
  if (hitFlash) {
    ctx.filter = 'brightness(3.2) contrast(1.4)';
  }
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}
