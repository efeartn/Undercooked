// Pixel-Art Sprite Renderer & Procedural Undertale Asset Cache

const spriteCache = new Map();

function createOffscreen(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const octx = c.getContext('2d');
  if (octx) octx.imageSmoothingEnabled = false;
  return c;
}

function drawPixelGrid(grid, palette, scale = 2, cacheKey = null) {
  if (cacheKey && spriteCache.has(cacheKey)) {
    return spriteCache.get(cacheKey);
  }
  if (!grid || !grid.length) return null;
  const h = grid.length;
  const w = grid[0].length;
  const canvas = createOffscreen(w * scale, h * scale);
  if (!canvas) return null;
  const octx = canvas.getContext('2d');
  if (!octx) return null;
  octx.imageSmoothingEnabled = false;

  for (let y = 0; y < h; y++) {
    const row = grid[y];
    let x = 0;
    while (x < w) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') {
        x++;
        continue;
      }
      const color = palette[ch];
      if (!color) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < w && row[x + run] === ch) {
        run++;
      }
      octx.fillStyle = color;
      octx.fillRect(x * scale, y * scale, run * scale, scale);
      x += run;
    }
  }

  if (cacheKey) spriteCache.set(cacheKey, canvas);
  return canvas;
}

function flipGridH(grid) {
  return grid.map((r) => r.split('').reverse().join(''));
}

function flipGridV(grid) {
  return [...grid].reverse();
}

function rotateGrid90CW(grid) {
  const h = grid.length;
  const w = grid[0].length;
  const out = [];
  for (let x = 0; x < w; x++) {
    let row = '';
    for (let y = h - 1; y >= 0; y--) {
      row += grid[y][x];
    }
    out.push(row);
  }
  return out;
}

function rotateGrid90CCW(grid) {
  const h = grid.length;
  const w = grid[0].length;
  const out = [];
  for (let x = w - 1; x >= 0; x--) {
    let row = '';
    for (let y = 0; y < h; y++) {
      row += grid[y][x];
    }
    out.push(row);
  }
  return out;
}

function rotateGrid180(grid) {
  return flipGridH(flipGridV(grid));
}

function composeGrid(baseGrid, overlayRows) {
  const out = baseGrid.map((r) => r.split(''));
  for (const [yStr, rowPattern] of Object.entries(overlayRows)) {
    const y = Number(yStr);
    if (y < 0 || y >= out.length) continue;
    for (let x = 0; x < rowPattern.length && x < out[y].length; x++) {
      const ch = rowPattern[x];
      if (ch !== '~') out[y][x] = ch;
    }
  }
  return out.map((chars) => chars.join(''));
}

function makeWhiteSilhouettePalette(palette) {
  const out = {};
  for (const k of Object.keys(palette)) {
    out[k] = '#ffffff';
  }
  return out;
}

function makeGrazeOutlineGrid(heartGrid) {
  const h = heartGrid.length;
  const w = heartGrid[0].length;
  const pad = 2;
  const outH = h + pad * 2;
  const outW = w + pad * 2;
  const out = Array.from({ length: outH }, () => Array(outW).fill('.'));
  const hasHeart = (gx, gy) => {
    const hx = gx - pad;
    const hy = gy - pad;
    return hx >= 0 && hx < w && hy >= 0 && hy < h && heartGrid[hy][hx] !== '.';
  };
  for (let gy = 0; gy < outH; gy++) {
    for (let gx = 0; gx < outW; gx++) {
      if (hasHeart(gx, gy)) continue;
      const adj4 =
        hasHeart(gx - 1, gy) ||
        hasHeart(gx + 1, gy) ||
        hasHeart(gx, gy - 1) ||
        hasHeart(gx, gy + 1);
      if (adj4) {
        out[gy][gx] = (gx + gy) % 3 === 0 ? 'w' : 'c';
      }
    }
  }
  return out.map((r) => r.join(''));
}

// ============================================================================
// 1. SOUL SPRITES & SHARDS
// ============================================================================

const SOUL_GRID = [
  '..hhrr....rrdd..',
  '.rhhhrr..rrrrdd.',
  'rhhrrrrrrrrrrrdd',
  'rhhrrrrrrrrrrrdd',
  'rhrrrrrrrrrrrrdd',
  'rrrrrrrrrrrrrrdd',
  '.rrrrrrrrrrrrdd.',
  '..rrrrrrrrrrdd..',
  '...rrrrrrrrdd...',
  '....rrrrrrdd....',
  '.....rrrrdd.....',
  '......rrdd......',
  '.......rd.......',
  '................',
  '................',
  '................'
];

const SOUL_YELLOW_GRID = [
  '.......mm.......',
  '......rmmr......',
  '.....rhhrrr.....',
  '....rhhrrrrd....',
  '...rhhrrrrrrd...',
  '..rhhrrrrrrrrd..',
  '.rhhrrrrrrrrrrd.',
  'rhhrrrrrrrrrrrdd',
  'rhhrrrrrrrrrrrdd',
  'rrrrrrrrrrrrrrdd',
  'rrrrrrrrrrrrrrdd',
  '.rrrrrd..rrrrdd.',
  '..rrdd....rrdd..',
  '................',
  '................',
  '................'
];

const SOUL_BROKEN_LEFT = [
  '..rrrr..........',
  '.rrrrrr.........',
  'rrrrrr..........',
  'rrrrrrr.........',
  'rrrrrr..........',
  'rrrrrrr.........',
  '.rrrrr..........',
  '..rrrrr.........',
  '...rrr..........',
  '....rrr.........',
  '.....rr.........',
  '......r.........',
  '.......r........',
  '................',
  '................',
  '................'
];

const SOUL_BROKEN_RIGHT = [
  '..........rrrr..',
  '.........rrrrrr.',
  '........rrrrrrrr',
  '.........rrrrrrr',
  '........rrrrrrrr',
  '.........rrrrrrr',
  '........rrrrrrr.',
  '........rrrrrr..',
  '.........rrrrr..',
  '........rrrr....',
  '.........rrr....',
  '........rr......',
  '........r.......',
  '................',
  '................',
  '................'
];

const SOUL_GRAZE_GRID = makeGrazeOutlineGrid(SOUL_GRID);
const SOUL_GRAZE_YELLOW_GRID = makeGrazeOutlineGrid(SOUL_YELLOW_GRID);

// 28x28 octagonal Green Shield Bar around the 16x16 SOUL (facing UP by default)
const GREEN_SHIELD_UP_GRID = [
  '........cccccccccccc........',
  '......ccggggggggggggcc......',
  '.....cggssssssssssssggc.....',
  '....cgs..............sgc....',
  '...cgs................sgc...',
  '..cgs..................sgc..',
  '.cgs....................sgc.',
  '.ds......................sd.',
  'd..........................d',
  'd..........................d',
  'd..........................d',
  'd..........................d',
  'd..........................d',
  'd..........................d',
  'd..........................d',
  'd..........................d',
  'd..........................d',
  'd..........................d',
  'd..........................d',
  'd..........................d',
  '.d........................d.',
  '.d........................d.',
  '..d......................d..',
  '...d....................d...',
  '....d..................d....',
  '.....d................d.....',
  '......dd............dd......',
  '........dddddddddddd........'
];

const GREEN_SHIELD_GRIDS = {
  up: GREEN_SHIELD_UP_GRID,
  right: rotateGrid90CW(GREEN_SHIELD_UP_GRID),
  down: rotateGrid180(GREEN_SHIELD_UP_GRID),
  left: rotateGrid90CCW(GREEN_SHIELD_UP_GRID)
};

const GREEN_SHIELD_PAL = {
  c: '#96fff4',
  g: '#24eb56',
  s: '#0d993e',
  d: '#155430'
};

const SOUL_SHARD_GRID = [
  '...hh...',
  '...hr...',
  '..hhrr..',
  '..hrrr..',
  '.hhrrrr.',
  '.hrrrrr.',
  'hhrrrrd.',
  'hrrrrdd.',
  '.rrddd..',
  '..dd....'
];

export const SOUL_SKINS = {
  classic: { id: 'classic', name: 'Classic Soul', trim: null, core: null, desc: 'Original red heart. No assembly required.' },
  void_prism: { id: 'void_prism', name: 'Void Prism', trim: '#2ce8f5', altTrim: '#c084fc', desc: 'Cyan and violet edge trim for no plot reason.' },
  golden_dawn: { id: 'golden_dawn', name: 'Golden Dawn', trim: '#ffef3f', altTrim: '#fde047', desc: 'Sunlit hallway trim for menu screenshots.' },
  cyber_cyan: { id: 'cyber_cyan', name: 'Cyber Holo', trim: '#38bdf8', altTrim: '#ffffff', desc: 'Neon border leftover from a different genre.' },
  crimson_flame: { id: 'crimson_flame', name: 'Crimson Flame', trim: '#fb923c', altTrim: '#ef4444', desc: 'Slightly warmer outline for boss fights.' },
  gaster_mono: { id: 'gaster_mono', name: 'Void Mono', trim: '#e2e8f0', altTrim: '#a855f7', desc: 'Found behind an unmarked gray door.' }
};

const SOUL_MODE_PALS = {
  red: { r: '#ff1e1e', h: '#ff8a8a', d: '#b00810' },
  blue: { r: '#0048ff', h: '#78aaff', d: '#002299' },
  green: { r: '#22e646', h: '#9effb0', d: '#0e8f2a' },
  yellow: { r: '#ffef3f', h: '#ffffcc', d: '#c99700' },
  purple: { r: '#d946ef', h: '#f5b8ff', d: '#86198f' },
  cyan: { r: '#2ce8f5', h: '#b8ffff', d: '#0b8ca8' },
  orange: { r: '#ffa024', h: '#ffe099', d: '#b85400' }
};

export function drawSoul(ctx, x, y, mode = 'red', options = {}) {
  const {
    gravity = 'down',
    shieldDir = 'up',
    scale = 1,
    alpha = 1,
    flash = false,
    cracked = false,
    splitOffset = 0,
    grazeFlash = false,
    skin = 'classic',
    dashing = false,
    dashReady = false,
    shieldLockedOut = false
  } = options;

  const palSpec = SOUL_MODE_PALS[mode] || SOUL_MODE_PALS.red;
  const fill = flash ? '#ffffff' : palSpec.r;
  const soulPal = flash
    ? { r: '#ffffff', h: '#ffffff', d: '#ffffff' }
    : palSpec;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(x), Math.round(y));

  if (scale !== 1) ctx.scale(scale, scale);

  // Dash glow / active i-frame aura
  if (dashing && !cracked) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(-10, -9, 20, 18);
    ctx.fillStyle = 'rgba(44, 232, 245, 0.4)';
    ctx.fillRect(-12, -7, 24, 14);
  } else if (dashReady && skin && skin !== 'classic' && SOUL_SKINS[skin]?.trim && !cracked) {
    const sk = SOUL_SKINS[skin];
    const now = typeof performance !== 'undefined' ? performance.now() * 0.006 : 0;
    const pulse = Math.sin(now) > 0 ? sk.trim : (sk.altTrim || sk.trim);
    ctx.save();
    ctx.globalAlpha = alpha * 0.65;
    ctx.fillStyle = pulse;
    ctx.fillRect(-9, -8, 18, 2);
    ctx.fillRect(-9, 6, 18, 2);
    ctx.fillRect(-10, -6, 2, 12);
    ctx.fillRect(8, -6, 2, 12);
    ctx.restore();
  }

  // Green Shield Bar rendered around the SOUL before heart rotation (flashes dim red when multi-key jammed)
  if (mode === 'green') {
    if (shieldLockedOut) {
      ctx.save();
      ctx.strokeStyle = '#ff3838';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      const dirKey = GREEN_SHIELD_GRIDS[shieldDir] ? shieldDir : 'up';
      const shieldSpr = drawPixelGrid(
        GREEN_SHIELD_GRIDS[dirKey],
        GREEN_SHIELD_PAL,
        1,
        `soul-shield-${dirKey}`
      );
      if (shieldSpr) {
        ctx.drawImage(shieldSpr, -14, -14);
      }
    }
  }

  let angle = 0;
  if (mode === 'blue') {
    if (gravity === 'up') angle = Math.PI;
    else if (gravity === 'left') angle = Math.PI / 2;
    else if (gravity === 'right') angle = -Math.PI / 2;
  }
  if (angle !== 0) ctx.rotate(angle);

  if (grazeFlash && !cracked) {
    const grazeGrid = mode === 'yellow' ? SOUL_GRAZE_YELLOW_GRID : SOUL_GRAZE_GRID;
    const grazeSpr = drawPixelGrid(
      grazeGrid,
      { w: '#ffffff', c: '#70f8ff' },
      1,
      `soul-graze-${mode === 'yellow' ? 'y' : 'n'}`
    );
    if (grazeSpr) {
      ctx.drawImage(grazeSpr, -10, -9);
    }
  }

  if (cracked) {
    const pal = { r: fill };
    const leftSpr = drawPixelGrid(SOUL_BROKEN_LEFT, pal, 1, `soul-bl-${fill}`);
    const rightSpr = drawPixelGrid(SOUL_BROKEN_RIGHT, pal, 1, `soul-br-${fill}`);
    if (leftSpr && rightSpr) {
      ctx.drawImage(leftSpr, -8 - splitOffset, -7);
      ctx.drawImage(rightSpr, -8 + splitOffset, -7);
    }
  } else if (mode === 'yellow') {
    const muzzle = flash ? '#ffffff' : '#ffffd4';
    const spr = drawPixelGrid(
      SOUL_YELLOW_GRID,
      { ...soulPal, m: muzzle },
      1,
      `soul-yellow-v2-${flash ? 'f' : mode}`
    );
    if (spr) {
      ctx.drawImage(spr, -8, -7);
    }
  } else {
    const spr = drawPixelGrid(
      SOUL_GRID,
      soulPal,
      1,
      `soul-v2-${flash ? 'f' : (SOUL_MODE_PALS[mode] ? mode : 'red')}`
    );
    if (spr) {
      ctx.drawImage(spr, -8, -7);
    }
    if (mode === 'purple' && !flash) {
      ctx.fillStyle = '#fae8ff';
      ctx.fillRect(-5, -4, 2, 2);
    }
  }

  ctx.restore();
}

export function drawSoulTrail(ctx, trailPoints, mode = 'red', options = {}) {
  if (!trailPoints || !trailPoints.length) return;
  const { gravity = 'down', skin = 'classic' } = options;
  for (let i = 0; i < trailPoints.length; i++) {
    const pt = trailPoints[i];
    if (pt.life <= 0) continue;
    const ratio = Math.max(0, Math.min(1, pt.life / (pt.maxLife || 0.24)));
    drawSoul(ctx, pt.x, pt.y, pt.mode || mode, {
      gravity: pt.gravity || gravity,
      alpha: ratio * 0.42,
      scale: 0.92 + ratio * 0.08,
      flash: Boolean(pt.dashing && i % 2 === 0),
      skin
    });
  }
}

export function drawSoulShard(ctx, x, y, rot, color = '#ff1e1e') {
  const pal = {
    r: color,
    h: '#ffffff',
    d: color === '#ff1e1e' ? '#8c0c0c' : '#555566'
  };
  const spr = drawPixelGrid(SOUL_SHARD_GRID, pal, 1, `soul-shard-${color}`);
  if (!spr) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(rot);
  ctx.drawImage(spr, -4, -5);
  ctx.restore();
}

// ============================================================================
// 2. PLAYER CHARACTER OVERWORLD SPRITE (20x28 Classic Undertale Proportions)
// ============================================================================

export const CHAR_OUTFITS = {
  frisk: {
    id: 'frisk',
    name: 'Frisk (Classic)',
    badgeColor: '#38bdf8',
    desc: 'Blue sweater, two stripes, zero plot twists.',
    pal: {
      K: '#09070d', // crisp outer ink outline
      H: '#542913', // warm chestnut brown hair
      L: '#6e3a1f', // subtle crown highlight
      D: '#301407', // fringe / nape shadow
      S: '#f5cf42', // classic warm yellow skin
      A: '#d9aa2b', // chin / hand shadow
      E: '#1a0c05', // deadpan -_- eyes
      B: '#3252d4', // iconic royal blue sweater
      C: '#2038a0', // sweater edge shade
      P: '#d444b8', // vibrant magenta stripes
      M: '#9c2888', // stripe edge shade
      N: '#222866', // indigo shorts
      I: '#151947', // shorts shadow
      T: '#4d2e1b', // boots
      U: '#2b180d'  // boot sole shadow
    }
  },
  chara: {
    id: 'chara',
    name: 'Chara (Royal)',
    badgeColor: '#4ade80',
    desc: 'Green sweater, single stripe, suspiciously sharp toy knife.',
    pal: {
      K: '#09070d',
      H: '#592e14',
      L: '#754121',
      D: '#331708',
      S: '#ffe0a8',
      A: '#dfb574',
      E: '#b01226',
      B: '#22a652',
      C: '#157538',
      P: '#f2e89c',
      M: '#c4b868',
      N: '#3d281c',
      I: '#24160e',
      T: '#382012',
      U: '#1d0f08'
    }
  },
  kris: {
    id: 'kris',
    name: 'Kris (Dark World)',
    badgeColor: '#2ce8f5',
    desc: 'Wrong Toby Fox game, still looks good in blue.',
    pal: {
      K: '#070912',
      H: '#291711',
      L: '#442b20',
      D: '#140a07',
      S: '#f5d65c',
      A: '#ccab35',
      E: '#ff283a',
      B: '#1e66b8',
      C: '#124280',
      P: '#3de6ff',
      M: '#1ba3c7',
      N: '#1c2345',
      I: '#10152e',
      T: '#303957',
      U: '#191f36'
    }
  },
  twilight: {
    id: 'twilight',
    name: 'Twilight Vessel',
    badgeColor: '#c084fc',
    desc: 'Late-night hood palette for Phase 5 tourists.',
    pal: {
      K: '#06050c',
      H: '#2b2645',
      L: '#47406e',
      D: '#171429',
      S: '#e4e2f2',
      A: '#b7b3cc',
      E: '#2ce8f5',
      B: '#4a2988',
      C: '#2f165c',
      P: '#d946ef',
      M: '#9333ea',
      N: '#1a162e',
      I: '#0e0b1c',
      T: '#282340',
      U: '#141124'
    }
  }
};

// 20x28 Authentic Undertale Frisk Silhouette Facing Down
const FRISK_DOWN_IDLE = [
  '......KKKKKKKK......',
  '....KKHHHHHHHHKK....',
  '...KHHLLLHHHHHHHK...',
  '..KHHHHHHHHHHHHHHK..',
  '..KHHDDDDDDDDDDHHK..',
  '.KHHDDSSSSSSSSDDHHK.',
  '.KHHSSSSSSSSSSSSHHK.',
  '.KHHSSSEESSSSEESHHK.',
  '.KHHSSSSSSSSSSSSHHK.',
  '..KKASSSSSSSSSSAAKK.',
  '....KKKKKKKKKKKK....',
  '...KBBBBBBBBBBBBK...',
  '..KBBBBBBBBBBBBBBK..',
  '..KBBPPPPPPPPPPBBK..',
  '..KBBPPPPPPPPPPBBK..',
  '..KCCBBBBBBBBBBCCK..',
  '..KSSPPPPPPPPPPSSK..',
  '..KSSMMMMMMMMMMSSK..',
  '...KKCCCCCCCCCCKK...',
  '....KNNNNNNNNNNK....',
  '....KNNNNKKNNNNK....',
  '....KNNNK..KNNNK....',
  '....KIIIK..KIIIK....',
  '...KTTTTK..KTTTTK...',
  '...KUUUUK..KUUUUK...',
  '....KKKK....KKKK....',
  '....................',
  '....................'
];

const FRISK_DOWN_STEP_A = [
  '......KKKKKKKK......',
  '....KKHHHHHHHHKK....',
  '...KHHLLLHHHHHHHK...',
  '..KHHHHHHHHHHHHHHK..',
  '..KHHDDDDDDDDDDHHK..',
  '.KHHDDSSSSSSSSDDHHK.',
  '.KHHSSSSSSSSSSSSHHK.',
  '.KHHSSSEESSSSEESHHK.',
  '.KHHSSSSSSSSSSSSHHK.',
  '..KKASSSSSSSSSSAAKK.',
  '....KKKKKKKKKKKK....',
  '...KBBBBBBBBBBBBK...',
  '..KBBBBBBBBBBBBBBK..',
  '..KSSPPPPPPPPPPBBK..',
  '..KSSPPPPPPPPPPBBK..',
  '...KKBBBBBBBBBBCCK..',
  '....KPPPPPPPPPPSSK..',
  '....KMMMMMMMMMMSSK..',
  '....KCCCCCCCCCCKK...',
  '....KNNNNNNNNNNK....',
  '....KNNNNKKNNNNK....',
  '....KNNNK..KIIIK....',
  '....KIIIK..KTTTTK...',
  '...KTTTTK..KUUUUK...',
  '...KUUUUK...KKKK....',
  '....KKKK............',
  '....................',
  '....................'
];

const FRISK_DOWN_STEP_B = composeGrid(flipGridH(FRISK_DOWN_STEP_A), {
  2: FRISK_DOWN_IDLE[2]
});

// 20x28 Facing Up
const FRISK_UP_IDLE = [
  '......KKKKKKKK......',
  '....KKHHHHHHHHKK....',
  '...KHHLLLHHHHHHHK...',
  '..KHHHHHHHHHHHHHHK..',
  '..KHHHHHHHHHHHHHHK..',
  '.KHHHHHHHHHHHHHHHHK.',
  '.KHHHHHHHHHHHHHHHHK.',
  '.KHHDDDDDDDDDDDDHHK.',
  '.KDDDDDDDDDDDDDDDDK.',
  '..KKDDDDDDDDDDDDKK..',
  '....KKKKKKKKKKKK....',
  '...KBBBBBBBBBBBBK...',
  '..KBBBBBBBBBBBBBBK..',
  '..KBBPPPPPPPPPPBBK..',
  '..KBBPPPPPPPPPPBBK..',
  '..KCCBBBBBBBBBBCCK..',
  '..KSSPPPPPPPPPPSSK..',
  '..KSSMMMMMMMMMMSSK..',
  '...KKCCCCCCCCCCKK...',
  '....KNNNNNNNNNNK....',
  '....KNNNNKKNNNNK....',
  '....KNNNK..KNNNK....',
  '....KIIIK..KIIIK....',
  '...KTTTTK..KTTTTK...',
  '...KUUUUK..KUUUUK...',
  '....KKKK....KKKK....',
  '....................',
  '....................'
];

const FRISK_UP_STEP_A = [
  '......KKKKKKKK......',
  '....KKHHHHHHHHKK....',
  '...KHHLLLHHHHHHHK...',
  '..KHHHHHHHHHHHHHHK..',
  '..KHHHHHHHHHHHHHHK..',
  '.KHHHHHHHHHHHHHHHHK.',
  '.KHHHHHHHHHHHHHHHHK.',
  '.KHHDDDDDDDDDDDDHHK.',
  '.KDDDDDDDDDDDDDDDDK.',
  '..KKDDDDDDDDDDDDKK..',
  '....KKKKKKKKKKKK....',
  '...KBBBBBBBBBBBBK...',
  '..KBBBBBBBBBBBBBBK..',
  '..KSSPPPPPPPPPPBBK..',
  '..KSSPPPPPPPPPPBBK..',
  '...KKBBBBBBBBBBCCK..',
  '....KPPPPPPPPPPSSK..',
  '....KMMMMMMMMMMSSK..',
  '....KCCCCCCCCCCKK...',
  '....KNNNNNNNNNNK....',
  '....KNNNNKKNNNNK....',
  '....KNNNK..KIIIK....',
  '....KIIIK..KTTTTK...',
  '...KTTTTK..KUUUUK...',
  '...KUUUUK...KKKK....',
  '....KKKK............',
  '....................',
  '....................'
];

const FRISK_UP_STEP_B = composeGrid(flipGridH(FRISK_UP_STEP_A), {
  2: FRISK_UP_IDLE[2]
});

// 20x28 Facing Right (Left is horizontal flip)
const FRISK_RIGHT_IDLE = [
  '......KKKKKKKK......',
  '....KKHHHHHHHHKK....',
  '...KHHLLLHHHHHHHK...',
  '..KHHHHHHHHHHHHHHK..',
  '..KHHHHHHDDDDDDHHK..',
  '..KHHHHHDDSSSSSSDK..',
  '..KHHHHHHSSSSSSSSK..',
  '..KHHHHHHSSSEEESSK..',
  '..KHHHHDDSSSSSSSSK..',
  '...KKK..KKAAASSSKK..',
  '........KKKKKKKK....',
  '......KBBBBBBBBBK...',
  '.....KBBBBBBBBBBBK..',
  '.....KBBBPPPPPPBBK..',
  '.....KBBBPPPPPPBBK..',
  '.....KCCBBBBBBBBBK..',
  '.....KSSPPPPPPPPBK..',
  '.....KSSMMMMMMMMCK..',
  '......KKCCCCCCCCK...',
  '......KNNNNNNNNK....',
  '......KNNNKKNNNK....',
  '......KNNK..KNNK....',
  '......KIIK..KIIK....',
  '.....KTTTK..KTTTK...',
  '.....KUUUK..KUUUK...',
  '......KKK....KKK....',
  '....................',
  '....................'
];

const FRISK_RIGHT_STEP_A = [
  '......KKKKKKKK......',
  '....KKHHHHHHHHKK....',
  '...KHHLLLHHHHHHHK...',
  '..KHHHHHHHHHHHHHHK..',
  '..KHHHHHHDDDDDDHHK..',
  '..KHHHHHDDSSSSSSDK..',
  '..KHHHHHHSSSSSSSSK..',
  '..KHHHHHHSSSEEESSK..',
  '..KHHHHDDSSSSSSSSK..',
  '...KKK..KKAAASSSKK..',
  '........KKKKKKKK....',
  '......KBBBBBBBBBK...',
  '.....KBBBBBBBBBBBK..',
  '.....KSSPPPPPPPBBK..',
  '.....KSSPPPPPPPBBK..',
  '......KKBBBBBBBBBK..',
  '......KPPPPPPPPPBK..',
  '......KMMMMMMMMMCK..',
  '......KCCCCCCCCKK...',
  '......KNNNNNNNNK....',
  '.....KNNNK..KNNNK...',
  '....KNNNK....KNNNK..',
  '....KIIIK....KIIIK..',
  '...KTTTTK....KTTTTK.',
  '....KKKK......KKKK..',
  '....................',
  '....................',
  '....................'
];

const FRISK_RIGHT_STEP_B = [
  '......KKKKKKKK......',
  '....KKHHHHHHHHKK....',
  '...KHHLLLHHHHHHHK...',
  '..KHHHHHHHHHHHHHHK..',
  '..KHHHHHHDDDDDDHHK..',
  '..KHHHHHDDSSSSSSDK..',
  '..KHHHHHHSSSSSSSSK..',
  '..KHHHHHHSSSEEESSK..',
  '..KHHHHDDSSSSSSSSK..',
  '...KKK..KKAAASSSKK..',
  '........KKKKKKKK....',
  '......KBBBBBBBBBK...',
  '.....KBBBBBBBBBBBK..',
  '.....KBBBPPPPPPBBK..',
  '.....KBBBPPPPPPCCK..',
  '.....KCCBBBBBBBSSK..',
  '.....KCCPPPPPPPKK...',
  '.....KCCMMMMMMMMK...',
  '......KKKKKKKKKK....',
  '......KNNNNNNNNK....',
  '......KNNNKKNNNK....',
  '......KNNK..KNNK....',
  '......KIIK..KIIK....',
  '.....KTTTK..KTTTK...',
  '.....KUUUK..KUUUK...',
  '......KKK....KKK....',
  '....................',
  '....................'
];

const FRISK_FRAMES = {
  down: {
    idle: FRISK_DOWN_IDLE,
    stepA: FRISK_DOWN_STEP_A,
    stepB: FRISK_DOWN_STEP_B
  },
  up: {
    idle: FRISK_UP_IDLE,
    stepA: FRISK_UP_STEP_A,
    stepB: FRISK_UP_STEP_B
  },
  right: {
    idle: FRISK_RIGHT_IDLE,
    stepA: FRISK_RIGHT_STEP_A,
    stepB: FRISK_RIGHT_STEP_B
  },
  left: {
    idle: flipGridH(FRISK_RIGHT_IDLE),
    stepA: flipGridH(FRISK_RIGHT_STEP_A),
    stepB: flipGridH(FRISK_RIGHT_STEP_B)
  }
};

export function drawFriskOverworld(ctx, x, y, dir = 'down', walkFrame = 0, scale = 2.05, options = {}) {
  const {
    outfit = 'frisk',
    time = 0,
    weapon = null,
    armor = null,
    sprinting = false
  } = options || {};

  const dirKey = FRISK_FRAMES[dir] ? dir : 'down';
  const stepMod = ((Math.floor(walkFrame) % 4) + 4) % 4;
  const poseKey = stepMod === 1 ? 'stepA' : stepMod === 3 ? 'stepB' : 'idle';
  const grid = FRISK_FRAMES[dirKey][poseKey];
  const outfitSpec = CHAR_OUTFITS[outfit] || CHAR_OUTFITS.frisk;

  const spr = drawPixelGrid(grid, outfitSpec.pal, 2, `player20-v5-${outfitSpec.id}-${dirKey}-${poseKey}`);
  if (!spr) return;

  const drawW = Math.round(20 * scale);
  const drawH = Math.round(28 * scale);
  const idleBreath = poseKey === 'idle' && Math.sin(time * 3.0) > 0.6 ? -1 : 0;
  const strideBob = stepMod === 1 || stepMod === 3 ? -2 : idleBreath;
  const dx = Math.round(x - drawW / 2);
  const dy = Math.round(y - drawH + strideBob);

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Grounded pixel contact shadow beneath boots
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.fillRect(Math.round(x - drawW * 0.3), Math.round(y - 4), Math.round(drawW * 0.6), 4);

  if (sprinting || weapon === 'Void Blade' || armor === 'Void Cloak') {
    const auraColor = sprinting ? '#ffef3f' : '#c084fc';
    const sparkX = Math.round(x + Math.sin(time * 9) * (drawW * 0.36));
    const sparkY = Math.round(y - drawH * 0.44 - ((time * 18) % 10));
    ctx.fillStyle = auraColor;
    ctx.globalAlpha = sprinting ? 0.78 : 0.62;
    ctx.fillRect(sparkX, sparkY, 2, 2);
    ctx.globalAlpha = 1;
  }

  ctx.drawImage(spr, dx, dy, drawW, drawH);

  // Subtle golden Locket gleam on chest when facing front
  if ((armor === 'The Locket' || armor === 'Heart Locket+') && dirKey === 'down') {
    ctx.fillStyle = armor === 'Heart Locket+' ? '#fff9a8' : '#ffef3f';
    ctx.fillRect(Math.round(x - 2), Math.round(dy + 13 * scale), 4, 4);
  }

  ctx.restore();
}

// ============================================================================
// 3. SANS OVERWORLD SPRITE (22x26 Authentic Stocky Undertale Proportions)
// ============================================================================

const SANS_OW_PAL = {
  K: '#07070c',
  W: '#ffffff',
  L: '#d9e0f0',
  U: '#f4f7ff',
  B: '#2c70f2',
  D: '#1848b0',
  S: '#0d0d15',
  P: '#ffa3cc',
  Q: '#d96ca0'
};

const SANS_OW_GRID = [
  '.....KKKKKKKKKKKK.....',
  '...KKWWWWWWWWWWWWKK...',
  '..KWWWWWWWWWWWWWWWWK..',
  '.KWWWWWWWWWWWWWWWWWWK.',
  '.KWWKKKKWWWWWWKKKKWWK.',
  '.KWWKKKKWWWWWWKKKKWWK.',
  '.KWWWWWWWWKKWWWWWWWWK.',
  '.KWWKWWKWWKKWWKWWKWWK.',
  '..KWWKKKKKKKKKKKKWWK..',
  '...KKWWWWWWWWWWWWKK...',
  '....KKKKKKKKKKKKKK....',
  '..KKBBBBKUUUUUKBBBBKK.',
  '.KBBBBBBUWWWWWBUBBBBBK',
  '.KBBBBBBKWWWWWKBBBBBBK',
  '.KBBBBBBKWWWWWKBBBBBBK',
  '.KBBKBBBKWWWWWKBBBKBBK',
  '.KDDKBBBKWWWWWKBBBKDDK',
  '..KKKDDKKKKKKKKKKDDKK.',
  '....KWWSSSSSSSSSSWWK..',
  '....KWWSSSSSSSSSSWWK..',
  '....KKKSSSKKKKSSSKKK..',
  '.....KKWWK....KWWKK...',
  '.....KKLLK....KLLKK...',
  '....KPPPPK....KPPPPK..',
  '....KQQQQK....KQQQQK..',
  '.....KKKK......KKKK...'
];

const SANS_OW_EYE_GLOW_GRID = [
  '..c..',
  '.cwc.',
  'cwwwc',
  '.cwc.',
  '..c..'
];

export function drawSansOverworld(ctx, x, y, scale = 2.15, glowEye = false) {
  const spr = drawPixelGrid(SANS_OW_GRID, SANS_OW_PAL, 2, 'sans-ow-v5-22');
  if (!spr) return;
  const drawW = Math.round(22 * scale);
  const drawH = Math.round(26 * scale);
  const dx = Math.round(x - drawW / 2);
  const dy = Math.round(y - drawH);

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(Math.round(x - drawW * 0.3), Math.round(y - 3), Math.round(drawW * 0.6), 4);

  ctx.drawImage(spr, dx, dy, drawW, drawH);

  if (glowEye) {
    const eyeSpr = drawPixelGrid(
      SANS_OW_EYE_GLOW_GRID,
      { c: '#2ce8f5', w: '#ffffff' },
      1,
      'sans-ow-eye-glow'
    );
    if (eyeSpr) {
      const ex = Math.round(dx + 15.5 * scale);
      const ey = Math.round(dy + 5 * scale);
      const ew = Math.round(5 * scale * 0.85);
      ctx.drawImage(eyeSpr, ex - Math.floor(ew / 2), ey - Math.floor(ew / 2), ew, ew);
    }
  }
  ctx.restore();
}

// ============================================================================
// 4. SANS BATTLE SPRITE (Real Undertale 1-Bit Monochrome @ 2x)
// ============================================================================

const SANS_PAL = {
  K: '#000000', // pure Undertale black fill, sockets & outlines
  W: '#ffffff', // crisp 1-bit bone & linework white
  C: '#2ce8f5', // flashing cyan eye accent
  Z: '#ffff00', // flashing yellow eye accent
  R: '#ff0000', // phase 3 crimson slash & hand drip
  F: '#ff5c5c'  // slash highlight accent
};

// 32x22 Authentic Undertale Sans Skull (@2x = 64x44)
const SANS_HEAD_HOLLOW_V2 = [
  '........KKKKKKKKKKKKKKKK........',
  '......KKWWWWWWWWWWWWWWWWKK......',
  '....KKWWWWWWWWWWWWWWWWWWWWKK....',
  '...KWWWWWWWWWWWWWWWWWWWWWWWWK...',
  '..KWWWWWWWWWWWWWWWWWWWWWWWWWWK..',
  '..KWWWWWWWWWWWWWWWWWWWWWWWWWWK..',
  '.KWWWWWWKKKKKKWWWWKKKKKKWWWWWWK.',
  '.KWWWWWKKKKKKKKWWKKKKKKKKWWWWWK.',
  '.KWWWWWKKKKKKKKWWKKKKKKKKWWWWWK.',
  '.KWWWWWWKKKKKKWWWWKKKKKKWWWWWWK.',
  '.KWWWWWWWWWWWWWKKWWWWWWWWWWWWWK.',
  '.KWWWWWWWWWWWWKKKKWWWWWWWWWWWWK.',
  'KWWKWWWWWWWWWWWWWWWWWWWWWWWWKWWK',
  'KWWKWWWWKKKKKKKKKKKKKKKKWWWWKWWK',
  '.KWKKWWKWWKWWKWWWWKWWKWWKWWKKWK.',
  '..KKWKKKWWKWWKWWWWKWWKWWKKKWKK..',
  '...KKKWKKKKKKKKKKKKKKKKKKWKKK...',
  '....KKWWWWWWWWWWWWWWWWWWWWKK....',
  '......KKWWWWWWWWWWWWWWWWKK......',
  '........KKKKKKKKKKKKKKKK........',
  '................................',
  '................................'
];

const SANS_HEAD_VARIANTS = {
  hollow: SANS_HEAD_HOLLOW_V2,
  normal: composeGrid(SANS_HEAD_HOLLOW_V2, {
    7: '~~~~~~~~~~WW~~~~~~~~WW~~~~~~~~~~',
    8: '~~~~~~~~~~WW~~~~~~~~WW~~~~~~~~~~'
  }),
  wink: composeGrid(SANS_HEAD_HOLLOW_V2, {
    6: '~~~~~~~~~~~~~~~~~~WWWWWWWW~~~~~~',
    7: '~~~~~~~~~~WW~~~~~WWWWWWWWWW~~~~~',
    8: '~~~~~~~~~~WW~~~~~KKKKKKKKKK~~~~~',
    9: '~~~~~~~~~~~~~~~~~~WWWWWWWW~~~~~~'
  }),
  closed: composeGrid(SANS_HEAD_HOLLOW_V2, {
    6: '~~~~~~WWWWWWWW~~~~WWWWWWWW~~~~~~',
    7: '~~~~~~WWWWWWWW~~~~WWWWWWWW~~~~~~',
    8: '~~~~~~KKKKKKKK~~~~KKKKKKKK~~~~~~',
    9: '~~~~~~WWWWWWWW~~~~WWWWWWWW~~~~~~'
  }),
  sleeping: composeGrid(SANS_HEAD_HOLLOW_V2, {
    6: '~~~~~~WWWWWWWW~~~~WWWWWWWW~~~~~~',
    7: '~~~~~~WWWWWWWW~~~~WWWWWWWW~~~~~~',
    8: '~~~~~~KKKKKKKK~~~~KKKKKKKK~~~~~~',
    9: '~~~~~~WWWWWWWW~~~~WWWWWWWW~~~~~~',
    13: '~~~~KKKKKKKKKKKKKKKKKKKKKKKK~~~~',
    14: '~~~~~~KWWWWWWWWWWWWWWWWWWK~~~~~~',
    15: '~~~~~~~KKKKKKKKKKKKKKKKKK~~~~~~~'
  }),
  tired: composeGrid(SANS_HEAD_HOLLOW_V2, {
    6: '~~~~~~WWWWWWWW~~~~WWWWWWWW~~~~~~',
    7: '~~~~~~WWWWWWWW~~~~WWWWWWWW~~~~~~',
    8: '~~~~~~KKKKKKKK~~~~KKKKKKKK~~~~~~',
    9: '~~~~~~~~~~WW~~~~~~~~WW~~~~~~~~~~'
  }),
  cracked: composeGrid(SANS_HEAD_HOLLOW_V2, {
    1: '~~~~~~~~KK~~~~~~~~~~~~~~~~~~~~~~',
    2: '~~~~~~~~~KK~~~~~~~~~~~~~~~~~~~~~',
    3: '~~~~~~~~KK~~~~~~~~~~~~~~~~~~~~~~',
    4: '~~~~~~~~~KK~~~~~~~~~~~~~~~~~~~~~',
    5: '~~~~~~~~~~KK~~~~~~~~~~~~~~~~~~~~',
    6: '~~~~~~WWWWKKKK~~~~KKKKKKKK~~~~~~',
    7: '~~~~~~KKKKKKKK~~~~KKKWWKKK~~~~~~',
    8: '~~~~~~KKKKKKKK~~~~KKKWWKKK~~~~~~'
  }),
  blueEyeCyan: composeGrid(SANS_HEAD_HOLLOW_V2, {
    7: '~~~~~~~~~~~~~~~~~~~~CCCC~~~~~~~~',
    8: '~~~~~~~~~~~~~~~~~~~CCWWCC~~~~~~~',
    9: '~~~~~~~~~~~~~~~~~~~~CCCC~~~~~~~~'
  }),
  blueEyeYellow: composeGrid(SANS_HEAD_HOLLOW_V2, {
    7: '~~~~~~~~~~~~~~~~~~~~ZZZZ~~~~~~~~',
    8: '~~~~~~~~~~~~~~~~~~~ZZWWZZ~~~~~~~',
    9: '~~~~~~~~~~~~~~~~~~~~ZZZZ~~~~~~~~'
  }),
  gaster: composeGrid(SANS_HEAD_HOLLOW_V2, {
    1: '~~~~~~~~KK~~~~~~~~~~~~~~~~~~~~~~',
    2: '~~~~~~~~~KK~~~~~~~~~~~~~~~~~~~~~',
    3: '~~~~~~~~KK~~~~~~~~~~~~~~~~~~~~~~',
    4: '~~~~~~~~~KK~~~~~~~~~~~~~~~~~~~~~',
    5: '~~~~~~~~~~KK~~~~~~~~~~~~~~~~~~~~',
    7: '~~~~~~~~~~~~~~~~~~~~CCCC~~~~~~~~',
    8: '~~~~~~~~~~~~~~~~~~~CCWWCC~~~~~~~',
    9: '~~~~~~~~~~~~~~~~~~~~CCCC~~~~~~~~'
  })
};

const SANS_CRACK_OVERLAY = [
  '................................',
  '........KK......................',
  '.........KK.....................',
  '........KK......................',
  '.........KK.....................',
  '..........KK....................'
];

// 52x26 Classic 1-Bit Monochrome Open Jacket, Hood Collar & Crisp White Tee (@2x = 104x52)
const SANS_TORSO_POCKETS = [
  '............KKKKKKKKKKKKKKKKKKKKKKKKKKKK............',
  '.........KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK.........',
  '.......KKWWWWWWKKKKKKKKKKKKKKKKKKKKKKWWWWWWKK.......',
  '.....KKWWWWKKKKWWWWWWWWWWWWWWWWWWWWWWKKKKWWWWKK.....',
  '....KWWWWWWKKKWWWWWWWWWWWWWWWWWWWWWWWWKKKWWWWWWK....',
  '...KWWKKKKKKWKWWKKKKKKKKWWWWKKKKKKKKWWKWKKKKKKWWK...',
  '..KWWKKKKKKKKWKWWKKKKKKWWWWWWKKKKKKWWKWKKKKKKKKWWK..',
  '.KWKKKKKKKKKKWWKWWKKKKWWWWWWWWKKKKWWKWWKKKKKKKKKKWK.',
  '.KWKKKKKKKKKKKWKKWKKKWWWWWWWWWWKKKWKKWKKKKKKKKKKKWK.',
  'KWKKKKKKKKKKKKWWKKWKKWWWWWWWWWWKKWKKWWKKKKKKKKKKKKWK',
  'KWKKKKKKWKKKKKKWKKWKWWWWWWWWWWWWKWKKWKKKKKKWKKKKKKWK',
  'KWKKKKKWWKKKKKKWKKWKWWWWWWWWWWWWKWKKWKKKKKKWWKKKKKWK',
  'KWKKKKWWKKKKKKKKWKKKWWWWWWWWWWWWKKKWKKKKKKKKWWKKKKWK',
  'KWWKKKWKKKKKKKKKWKKKWWWWWWWWWWWWKKKWKKKKKKKKKWKKKWWK',
  '.KWWWWWKKKKKKKKKWKKKWWWWWWWWWWWWKKKWKKKKKKKKKWWWWWK.',
  '..KWWKKKKKKKKKKKWKKKWWWWWWWWWWWWKKKWKKKKKKKKKKKWWK..',
  '..KWKKWKKKKKKKKKWKKWWWWWWWWWWWWWWKKWKKKKKKKKKWKKWK..',
  '..KWKKWKKKKKKKKWWKKWWWWWWWWWWWWWWKKWWKKKKKKKKWKKWK..',
  '..KWKKWWKKKKKKKWWKKWWWWWWWWWWWWWWKKWWKKKKKKKWWKKWK..',
  '..KWKKKWWKKKKKKWKKWKWWWWWWWWWWWWKWKKWKKKKKKWWKKKWK..',
  '...KWWWWWWWWWWWWKKWKKKKWWWWWWKKKKWKKWWWWWWWWWWWWK...',
  '....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....',
  '....................................................',
  '....................................................',
  '....................................................',
  '....................................................'
];

const SANS_TORSO_SCAR_P3 = composeGrid(SANS_TORSO_POCKETS, {
  7:  '~~KWKKKKKKKKKKRRRKKKKKKKKKKKKKKKKKKWKKKKKKKKKKWK~~~~',
  8:  '~~KWKKKKKKKKKKKFRRWWKWWWWWWWWWWKKKWKKKKKKKKKKKKWK~~~',
  9:  '.KWKKKKKKKKKKKKKRRFFWWWWWWWWWWKKWKKKKKKKKKKKKKKKWK..',
  10: '.KWKKKKKKKKKKKKKKKRRRWWWWWWWWWWWKWKKKKKKKKKKKKKKKWK.',
  11: 'KWKKKKKKWWKKKKKKKKKFRRWWWWWWWWWWKKKKWKKKKKKKKWWKKKWK',
  12: 'KWKKKKKKWKKKKKKKKKKKRRRWWWWWWWWWKKKWKKKKKKKKKWKKKKWK',
  13: 'KWKKKKKKWKKKKKKKKKKKKFRRWWWWWWWWKKKWKKKKKKKKKWKKKKWK',
  14: 'KWKKKKKKWKKKKWWKKKKKKKRRRWWWWWWWKKKWKKKKWWKKKWKKKKWK',
  15: 'KWKKKKKKWKKKKWKKKKKKKKKFRRWWWWWWKKKWKKKKKWKKKWKKKKWK',
  16: 'KWKKKKKKWKKKKWKKKKKKKKKKRRRWWWWWKKKWKKKKKWKKKWKKKKWK',
  17: 'KWWKKKKWKKKKKWKKKKKKKKKKKFRRWWWWKKWWKKKKKWKKKKWKKWWK',
  18: '.KWWWWWKKKKKKWKKKKKKKKKKKKRRRWWWKKWWKKKKKWKKKKWWWWK.',
  19: '..KWWWWKWWWWWWKKWKKWWWWWWWWFRRWWKKWWKKKKKKKKWWWWWKK.',
  20: '..KWWWWKWWWWWWKKWKKKKWWWWWWKWRRKWWKKKKKKKKKKWWWWWKK.',
  21: '..KWKWK.KKKKKKKKKKKKKKKKKKKKKKRKKKKKKKKKKKKKWRWWKW..',
  22: '..KWWK~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~WWWRWK..',
  23: '...KK~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~KRRKK..',
  24: '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~KWWK..',
  25: '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~KK...'
});

const SANS_TORSO_DAMAGED = SANS_TORSO_SCAR_P3;

const SANS_TORSO_SHRUG = composeGrid(SANS_TORSO_POCKETS, {
  10: '.....KKKKKKKKKKWKKWKWWWWWWWWWWWWKWKKWKKKKKKKKKK.....',
  11: '..........KWKKKKWKKKWWWWWWWWWWWWKKKWKKKKWK..........',
  12: '..........KWKKKKWKKKWWWWWWWWWWWWKKKWKKKKWK..........',
  13: '..........KWKKKKWKKKWWWWWWWWWWWWKKKWKKKKWK..........',
  14: '..........KWKKKKWKKKWWWWWWWWWWWWKKKWKKKKWK..........',
  15: '..........KWKKKKWKKKWWWWWWWWWWWWKKKWKKKKWK..........',
  16: '..........KWKKKKWKKWWWWWWWWWWWWWWKKWKKKKWK..........',
  17: '..........KWKKKWWKKWWWWWWWWWWWWWWKKWWKKKWK..........',
  18: '..........KWKKKWWKKWWWWWWWWWWWWWWKKWWKKKWK..........',
  19: '..........KWKKWWKWKKWWWWWWWWWWWWKWKWKKWWWK..........',
  20: '..........KWWWWWWKKWKKKKWWWWKKKKWKKWWWWWWK..........',
  21: '...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........'
});

// Clean 1-Bit Monochrome Extended Limbs (@2x)
const SANS_HAND_UP_GRID = [
  '..KK..KK..KK..',
  '.KWWKKWWKKWWK.',
  'KWWWWWWWWWWWWK',
  'KWWKWWKWWKWWKK',
  '.KWWWWWWWWWWK.',
  '..KWWWWWWWWK..',
  '..KWWWWWWWWK..',
  '..KKKKKKKKKK..',
  '.KWKKKKKKKKWK.',
  '.KWKKKKKKKKWK.',
  '.KWKKKKKKKKWK.',
  '.KWWWWWWWWWWK.',
  '..KKKKKKKKKK..',
  '..............'
];

const SANS_ARM_RIGHT_GRID = [
  '.............KKKK....',
  '..KKKKKKKKKKKWWWWK...',
  '.KWWWWWWWWWWWKKKKWWK.',
  'KWKKKKKKKKKKKWWWWWWWK',
  'KWKKKKKKKKKKKWWKWWWK.',
  '.KWWWWWWWWWWWKKKKKK..',
  '..KKKKKKKKKKK.KKK....'
];

const SANS_ARM_LEFT_GRID = flipGridH(SANS_ARM_RIGHT_GRID);
const SANS_ARM_DOWN_GRID = rotateGrid180(SANS_HAND_UP_GRID);

const SANS_SHRUG_HAND_LEFT = [
  '.K.K.K.K..',
  'KWWWWWWWKK',
  'KWWKWWKWWK',
  '.KWWWWWWK.',
  '.KWWWWWWK.',
  'KWKKKKKKWK',
  'KWWWWWWWWK',
  '.KKKKKKKK.'
];
const SANS_SHRUG_HAND_RIGHT = flipGridH(SANS_SHRUG_HAND_LEFT);

// 44x16 Classic 1-Bit Shorts with Side Stripes, White Ankles & Wide Slippers (@2x = 88x32)
const SANS_LEGS_GRID = [
  '........KKKKKKKKKKKKKKKKKKKKKKKKKKKK........',
  '.......KWWKKKKKKKKKKKKKKKKKKKKKKKKWWK.......',
  '.......KWWKKKKKKKKKKKKKKKKKKKKKKKKWWK.......',
  '.......KWWKKKKKKKKKKWWWWKKKKKKKKKKWWK.......',
  '.......KWWKKKKKKKKKKK..KKKKKKKKKKKWWK.......',
  '.......KWWKKKKKKKKKKK..KKKKKKKKKKKWWK.......',
  '.......KWWKKKKKKKKKKK..KKKKKKKKKKKWWK.......',
  '........KKWWWWWWWWWWK..KWWWWWWWWWWKK........',
  '.........KKKKKKKKKKK....KKKKKKKKKKK.........',
  '............KWWWWK........KWWWWK............',
  '............KWKKWK........KWKKWK............',
  '........KKKKKWWWWKK......KKWWWWKKKKK........',
  '......KKWWWWWWWWWWK......KWWWWWWWWWWKK......',
  '.....KWWWWWWWWWWWWK......KWWWWWWWWWWWWK.....',
  '.....KWWWWWWWWWWWWK......KWWWWWWWWWWWWK.....',
  '......KKKKKKKKKKKK........KKKKKKKKKKKK......'
];

const SANS_SWEAT_GRID = [
  '..K..',
  '.KWK.',
  'KWWWK',
  'KWWWK',
  '.KKK.'
];

const SANS_PIXEL_Z_BIG = [
  'KKKKKKK',
  'KWWWWWK',
  'KKKWWKK',
  '..KWWK.',
  '.KWWKK.',
  'KWWWWWK',
  'KKKKKKK'
];

const SANS_PIXEL_Z_SMALL = [
  'KKKKK',
  'KWWWK',
  '.KWKK',
  'KWWWK',
  'KKKKK'
];

const SANS_PHASE_SPRITE_URLS = {
  1: 'assets/sans_p1.png?v=lb6',
  2: 'assets/sans_p2.png?v=lb6',
  3: 'assets/sans_p3.png?v=lb6',
  4: 'assets/sans_p4.png?v=lb6'
};
const SANS_PHASE_IMAGES = {};
const SANS_RETRY_COUNTS = {};
const SANS_WHITE_MASK_CACHE = new Map();

function loadSansPhaseImage(key) {
  if (typeof Image === 'undefined') return null;
  const img = new Image();
  img.onerror = () => {
    const tries = SANS_RETRY_COUNTS[key] || 0;
    if (tries < 3) {
      SANS_RETRY_COUNTS[key] = tries + 1;
      setTimeout(() => {
        img.src = `${SANS_PHASE_SPRITE_URLS[key]}&r=${tries + 1}`;
      }, 150 * (tries + 1));
    }
  };
  img.src = SANS_PHASE_SPRITE_URLS[key];
  SANS_PHASE_IMAGES[key] = img;
  return img;
}

if (typeof Image !== 'undefined') {
  for (const k of [1, 2, 3, 4]) {
    loadSansPhaseImage(k);
  }
}

function getSansPhaseImage(phaseNum) {
  const key = phaseNum >= 4 ? 4 : phaseNum === 3 ? 3 : phaseNum === 2 ? 2 : 1;
  if (typeof Image === 'undefined') return null;
  const img = SANS_PHASE_IMAGES[key] || loadSansPhaseImage(key);
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

function getWhiteMaskedSprite(img, cacheKey) {
  if (!img || typeof document === 'undefined') return null;
  if (SANS_WHITE_MASK_CACHE.has(cacheKey)) {
    return SANS_WHITE_MASK_CACHE.get(cacheKey);
  }
  const c = createOffscreen(img.naturalWidth, img.naturalHeight);
  if (!c) return null;
  const octx = c.getContext('2d');
  if (!octx) return null;
  octx.imageSmoothingEnabled = false;
  octx.drawImage(img, 0, 0);
  octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = '#ffffff';
  octx.fillRect(0, 0, c.width, c.height);
  SANS_WHITE_MASK_CACHE.set(cacheKey, c);
  return c;
}

export function drawKnifeSlash(ctx, cx, cy, progress = 0) {
  const t = Math.max(0, Math.min(1, progress));
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.rotate(-0.62);

  // Classic multi-frame Undertale curved blade arc sweeping across chest
  const extend = Math.min(1, t / 0.42);
  const fade = t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) / 0.45);
  const len = 116 * extend;
  const half = len * 0.5;
  const thickness = t < 0.35 ? 5 : Math.max(1.5, 6 * fade);

  ctx.globalAlpha = fade;
  // Red outer scar trail
  ctx.strokeStyle = '#ff2a2a';
  ctx.lineWidth = thickness + 4;
  ctx.beginPath();
  ctx.moveTo(-half, -6);
  ctx.quadraticCurveTo(0, 8, half, -6);
  ctx.stroke();

  // Crisp white Undertale razor core
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(-half, -6);
  ctx.quadraticCurveTo(0, 8, half, -6);
  ctx.stroke();

  // Sharp sparkle flares near impact tip
  if (t > 0.12 && t < 0.78) {
    const tipX = -half + len;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(tipX - 6), -8, 12, 2);
    ctx.fillRect(Math.round(tipX - 1), -13, 2, 12);
  }
  ctx.restore();
}

export function drawParryBone(ctx, cx, cy, progress = 0) {
  const t = Math.max(0, Math.min(1, progress));
  const fade = t < 0.5 ? 1 : Math.max(0, 1 - (t - 0.5) / 0.5);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = fade;
  ctx.translate(Math.round(cx), Math.round(cy));

  // Crisp tilted defending bone blocking the blade mid-chest
  ctx.save();
  ctx.rotate(0.58 + Math.sin(t * 24) * 0.04);
  ctx.fillStyle = '#000000';
  ctx.fillRect(-36, -6, 72, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-34, -4, 68, 8);
  // Bone knobs on both ends
  for (const ex of [-34, 28]) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ex - 2, -8, 8, 6);
    ctx.fillRect(ex - 2, 2, 8, 6);
  }
  ctx.restore();

  // Metallic * CLANG! spark rays radiating outward
  const sparkDist = 14 + t * 44;
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 + 0.25;
    const sx = Math.round(Math.cos(ang) * sparkDist);
    const sy = Math.round(Math.sin(ang) * sparkDist);
    ctx.fillStyle = i % 2 === 0 ? '#ffef3f' : '#ffffff';
    ctx.fillRect(sx - 2, sy - 2, 4, 4);
  }
  ctx.restore();
}

export function drawSansBattle(ctx, cx, baseY, options = {}) {
  const {
    time = 0,
    expression = 'normal',
    pose = 'pockets',
    phase = 1,
    dodgeOffsetX = 0,
    flashAlpha = 0,
    hurtShake = 0,
    sweat = false,
    parryAlpha = 0
  } = options;

  const isSleeping = expression === 'sleeping';
  const breathSpeed = phase >= 3 ? 5.2 : phase === 2 ? 3.8 : 2.6;
  const bobY = isSleeping
    ? Math.sin(time * 1.8) * 1.6
    : Math.sin(time * breathSpeed) * (phase >= 3 ? 2.2 : 1.6);
  const swayX = isSleeping ? 0 : Math.cos(time * (breathSpeed * 0.5)) * (phase >= 3 ? 1.5 : 1.0);
  const tremorX = phase >= 3 && !isSleeping && Math.sin(time * 29) > 0.92 ? (Math.sin(time * 71) > 0 ? 1 : -1) : 0;
  const shakeX = hurtShake > 0 ? (Math.random() - 0.5) * hurtShake : 0;

  const x = Math.round(cx + dodgeOffsetX + shakeX + swayX + tremorX);
  const y = Math.round(baseY + bobY);

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const spritePhase = expression === 'cracked' && phase < 2 ? 2 : phase;
  const phaseImg = getSansPhaseImage(spritePhase);

  if (phaseImg) {
    // Authentic 168x168 (2x pixel-perfect) Undertale / Last Breath sprite anchored neatly above battle box
    const drawX = x - 84;
    const drawY = y - 148;
    ctx.drawImage(phaseImg, drawX, drawY);

    // Measured pixel centers of separated Undertale eye sockets in 168x168 sprites
    const eyeLBoxX = x - 19;
    const eyeRBoxX = x + 7;
    const eyeRCx = x + 13;
    const eyeTopY = drawY + 42;
    const eyeCY = drawY + (spritePhase >= 3 ? 49 : 46);
    if (spritePhase === 1) {
      if (expression === 'dark') {
        ctx.fillStyle = '#000000';
        ctx.fillRect(eyeLBoxX, eyeTopY, 12, 10);
        ctx.fillRect(eyeRBoxX, eyeTopY, 12, 10);
      } else if (expression === 'closed' || isSleeping || ((expression === 'normal' || expression === 'tired') && (time % 4.6) > 4.46)) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(eyeLBoxX, eyeTopY, 12, 10);
        ctx.fillRect(eyeRBoxX, eyeTopY, 12, 10);
        ctx.fillStyle = '#000000';
        ctx.fillRect(eyeLBoxX, eyeTopY + 4, 12, 2);
        ctx.fillRect(eyeRBoxX, eyeTopY + 4, 12, 2);
      } else if (expression === 'blueEye') {
        ctx.fillStyle = '#000000';
        ctx.fillRect(eyeLBoxX, eyeTopY, 12, 10);
        ctx.fillRect(eyeRBoxX, eyeTopY, 12, 10);
        const isYellow = Math.floor(time * 16) % 2 === 0;
        const eyeMain = isYellow ? '#ffff00' : '#2ce8f5';
        ctx.fillStyle = eyeMain;
        ctx.fillRect(eyeRCx - 6, eyeCY - 1, 12, 2);
        ctx.fillRect(eyeRCx - 1, eyeCY - 6, 2, 12);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(eyeRCx - 2, eyeCY - 2, 4, 4);
      }
    } else if (expression === 'blueEye') {
      // Phase 2/3/4 intense telekinesis eye flare
      const isYellow = Math.floor(time * 16) % 2 === 0;
      const eyeMain = spritePhase >= 3 ? (isYellow ? '#ff2a2a' : '#ffffff') : isYellow ? '#ffff00' : '#2ce8f5';
      ctx.fillStyle = eyeMain;
      ctx.fillRect(eyeRCx - 6, eyeCY - 1, 12, 2);
      ctx.fillRect(eyeRCx - 1, eyeCY - 6, 2, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(eyeRCx - 2, eyeCY - 2, 4, 4);
    }

    // Subtle telekinesis hand bracket cue when slamming SOUL
    if (pose === 'slamUp' || pose === 'slamDown' || pose === 'slamLeft' || pose === 'slamRight') {
      const mClr = phase >= 3 ? '#ff3838' : '#2ce8f5';
      const indX = pose === 'slamLeft' ? x - 62 : pose === 'slamRight' ? x + 50 : x + 46;
      const indY = pose === 'slamUp' ? drawY + 72 : pose === 'slamDown' ? drawY + 112 : drawY + 92;
      ctx.strokeStyle = mClr;
      ctx.lineWidth = 2;
      ctx.strokeRect(indX - 6, indY - 6, 12, 12);
    }

    if (sweat || (phase >= 3 && !isSleeping && expression !== 'dark')) {
      const dropStep = Math.floor(((time * 18) % 8) / 2) * 2;
      const sweatSpr = drawPixelGrid(SANS_SWEAT_GRID, SANS_PAL, 2, 'sans-b-sweat-ut1');
      if (sweatSpr) {
        ctx.drawImage(sweatSpr, x + 22, drawY + 28 + dropStep);
      }
    }

    if (isSleeping) {
      const zSprBig = drawPixelGrid(SANS_PIXEL_Z_BIG, SANS_PAL, 2, 'sans-z-big-ut1');
      const zSprSm = drawPixelGrid(SANS_PIXEL_Z_SMALL, SANS_PAL, 2, 'sans-z-sm-ut1');
      const zFloat = (time * 18) % 24;
      if (zSprBig) {
        ctx.globalAlpha = Math.max(0.15, 1 - zFloat / 24);
        ctx.drawImage(zSprBig, Math.round(x + 30 + zFloat * 0.5), Math.round(drawY + 12 - zFloat));
      }
      if (zSprSm) {
        ctx.globalAlpha = 0.85;
        ctx.drawImage(zSprSm, Math.round(x + 46 + zFloat * 0.3), Math.round(drawY + 2 - zFloat * 0.6));
      }
      ctx.globalAlpha = 1;
    }

    if (parryAlpha > 0) {
      drawParryBone(ctx, x, drawY + 96, 1 - parryAlpha);
    }

    if (flashAlpha > 0) {
      const wMask = getWhiteMaskedSprite(phaseImg, `p${spritePhase}`);
      if (wMask) {
        ctx.globalAlpha = Math.min(1, flashAlpha);
        ctx.drawImage(wMask, drawX, drawY);
        ctx.globalAlpha = 1;
      }
    }

    ctx.restore();
    return;
  }

  // Headless Node / fallback procedural 1-bit grid renderer
  const scale = 2;
  const torsoBobY = bobY;
  const headBobY = bobY * 1.1;
  const legsX = x - 44;
  const legsY = y - 32;
  const legsSpr = drawPixelGrid(SANS_LEGS_GRID, SANS_PAL, scale, 'sans-b-legs-ut1');
  if (legsSpr) ctx.drawImage(legsSpr, legsX, legsY);

  const tx = x;
  const ty = Math.round(y - 70 + torsoBobY);
  const torsoGrid = phase >= 3 ? SANS_TORSO_SCAR_P3 : pose === 'shrug' ? SANS_TORSO_SHRUG : SANS_TORSO_POCKETS;
  const torsoSpr = drawPixelGrid(torsoGrid, SANS_PAL, scale, `sans-b-torso-fb-${phase}`);
  if (torsoSpr) ctx.drawImage(torsoSpr, tx - 52, ty);

  const hy = Math.round(y - 104 + headBobY);
  const headGrid = SANS_HEAD_VARIANTS[expression] || SANS_HEAD_VARIANTS.normal;
  const headSpr = drawPixelGrid(headGrid, SANS_PAL, scale, `sans-b-head-fb-${expression}`);
  if (headSpr) ctx.drawImage(headSpr, x - 32, hy);

  ctx.restore();
}

// ============================================================================
// 5. W.D. GASTER OVERLAY & PALM-HOLE HANDS
// ============================================================================

const GASTER_PAL = {
  K: '#000000', // pure Undertale black
  D: '#ffffff', // crisp continuous white robe outline
  V: '#ffffff', // crisp continuous white robe outline
  W: '#ffffff', // pure 1-bit white skull & hands
  L: '#ffffff'  // pure 1-bit white
};

// 32x48 Mysteryman silhouette
const GASTER_BODY_GRID = [
  '...........KKKKKKKKKK...........',
  '.........KKWWWWWWWWWWKK.........',
  '........KWWWWWWWWWWWWWWK........',
  '.......KWWWWWWKKKKWWWWWWK.......',
  '......KWWWWWWWKKKKWWWWWWWK......',
  '......KWWLWWWWWWWWWWWWLWWK......',
  '......KWWKKKKWWWWWKKKKWWWK......',
  '......KWWKKKKKWWWKKKKKWWWK......',
  '......KWWKKKKKWWWKKKKKWWWK......',
  '......KWWLKKKWWKWWKKKLWWWK......',
  '.......KWWWWWWWKWWWWWWWWK.......',
  '.......KWWWWWWWKWWWWWWWWK.......',
  '........KLLWWKKKKKWWLLKK........',
  '.........KKLLKKKKKLLKK..........',
  '...........KKKKKKKKK............',
  '.........KKDDDDDDDDDKK..........',
  '.......KKDDKKKKKKKKKDDKK........',
  '......KDDKKKKKKKKKKKKKDDK.......',
  '.....KDDKKKKKKKKKKKKKKKDDK......',
  '....KVKKKKKKKKKKKKKKKKKKKVK.....',
  '....KDKKKKKKKKKKKKKKKKKKKDK.....',
  '...KVDKKKKKKKKKKKKKKKKKKKDVK....',
  '...KDKKKKKKKKKKKKKKKKKKKKKDK....',
  '..KVKKKKKKKKKKKKKKKKKKKKKKKVK...',
  '..KDKKKKKKKKKKKKKKKKKKKKKKKDK...',
  '..KDKKKKKKKKKKKKKKKKKKKKKKKDK...',
  '.KVKKKKKKKKKKKKKKKKKKKKKKKKKVK..',
  '.KDKKKKKKKKKKKKKKKKKKKKKKKKKDK..',
  '.KDKKKKKKKKKKKKKKKKKKKKKKKKKDK..',
  '.KDKKKKKKKKKKKKKKKKKKKKKKKKKDK..',
  '.KDKKKKKKKKKKKKKKKKKKKKKKKKKDK..',
  '.KVKKKKKKKKKKKKKKKKKKKKKKKKKVK..',
  '..KDKKKKKKKKKKKKKKKKKKKKKKKDK...',
  '..KDKKKKKKKKKKKKKKKKKKKKKKKDK...',
  '..KDKKKKKKKKKKKKKKKKKKKKKKKDK...',
  '..KVKKKKKKKKKKKKKKKKKKKKKKKVK...',
  '...KDKKKKKKKKKKKKKKKKKKKKKDK....',
  '...KDKKKKKKKKKKKKKKKKKKKKKDK....',
  '...KDKKKKKKKKKKKKKKKKKKKKKDK....',
  '...KVKKKKKKKKKKKKKKKKKKKKKVK....',
  '....KDKKKKKKKKKKKKKKKKKKKDK.....',
  '....KDKKKKKKKKKKKKKKKKKKKDK.....',
  '....KDK.KKKKKKKKKKKKKKK.KDK.....',
  '....KK...KKKKKKKKKKKKK...KK.....',
  '..........KKKK...KKKK...........',
  '..........KKK.....KKK...........',
  '...........K.......K............',
  '................................'
];

// Asymmetric Mysteryman eye cracks (left up, right down)
const GASTER_CRACKED_BODY = composeGrid(GASTER_BODY_GRID, {
  3:  '~~~~~~~~~KK~~~~~~~~~~~~~~~~~~~~~',
  4:  '~~~~~~~~~K~~~~~~~~~~~~~~~~~~~~~~',
  5:  '~~~~~~~~~K~~~~~~~~~~~~~~~~~~~~~~',
  10: '~~~~~~~~~~~~~~~~~~~~K~~~~~~~~~~~',
  11: '~~~~~~~~~~~~~~~~~~~~K~~~~~~~~~~~',
  12: '~~~~~~~~~~~~~~~~~~~~K~~~~~~~~~~~'
});

// 16x18 Skeletal Hand with hollow palm hole (right hand orientation)
const GASTER_HAND_RIGHT = [
  '.....KK..KK.....',
  '....KWWKKWWK....',
  '..KKKWWKKWWKKK..',
  '.KWWKWWKKWWKWWK.',
  '.KWWKWWKKWWKWWK.',
  '.KWWLWWLLWWLWWK.',
  '..KWWWWWWWWWWK..',
  '..KWWKKKKKKWWK..',
  '.KKWKKKKKKKKWKK.',
  'KWWKKKKKKKKKKWWK',
  'KWWLKKKKKKKKLWWK',
  '.KWWKKKKKKKKWWK.',
  '..KWWKKKKKKWWK..',
  '..KWWWWWWWWWWK..',
  '...KLLWWWWLLK...',
  '....KWWWWWWK....',
  '....KLLWWLLK....',
  '.....KKKKKK.....'
];

const GASTER_HAND_LEFT = flipGridH(GASTER_HAND_RIGHT);

export function drawGasterOverlay(ctx, cx, baseY, options = {}) {
  const {
    time = 0,
    alpha = 0.85,
    activeHands = true,
    leftHandX = null,
    leftHandY = null,
    rightHandX = null,
    rightHandY = null,
    handGlow = false
  } = options;

  const bodySpr = drawPixelGrid(GASTER_CRACKED_BODY, GASTER_PAL, 3, 'gaster-body-v1');
  const floatY = Math.round(Math.sin(time * 2.1) * 4);
  const glitchX = Math.sin(time * 19) > 0.94 ? (Math.sin(time * 43) > 0 ? 2 : -2) : 0;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = alpha;

  if (bodySpr) {
    // Looming behind Sans (32*3 = 96w, 48*3 = 144h)
    const gx = Math.round(cx - 48 + glitchX);
    const gy = Math.round(baseY - 148 + floatY);
    ctx.drawImage(bodySpr, gx, gy);
  }

  if (activeHands) {
    const lhX = leftHandX !== null ? leftHandX : cx - 115;
    const lhY = leftHandY !== null ? leftHandY : baseY - 75 + Math.sin(time * 3.1) * 5;
    const rhX = rightHandX !== null ? rightHandX : cx + 115;
    const rhY = rightHandY !== null ? rightHandY : baseY - 75 + Math.cos(time * 2.9) * 5;

    const handScale = 2.5;
    const hw = Math.round(16 * handScale); // 40
    const hh = Math.round(18 * handScale); // 45

    const lSpr = drawPixelGrid(GASTER_HAND_LEFT, GASTER_PAL, 2, 'gaster-hand-l');
    const rSpr = drawPixelGrid(GASTER_HAND_RIGHT, GASTER_PAL, 2, 'gaster-hand-r');

    const drawHandWithGlow = (spr, hx, hy) => {
      const dx = Math.round(hx - hw / 2);
      const dy = Math.round(hy - hh / 2);
      if (spr) {
        ctx.drawImage(spr, dx, dy, hw, hh);
      }
    };

    drawHandWithGlow(lSpr, lhX, lhY);
    drawHandWithGlow(rSpr, rhX, rhY);
  }

  ctx.restore();
}

// ============================================================================
// 6. GASTER BLASTER (3 distinct pixel-grid skull matrices + pixelated beam)
// ============================================================================

const GB_PAL = {
  K: '#000000',
  W: '#ffffff',
  L: '#ffffff',
  G: '#ffffff',
  C: '#2ce8f5',
  A: '#ffffff'
};

// Closed skull (28x32 @ 2x = 56x64)
const GB_CLOSED_GRID = [
  '.....KKK............KKK.....',
  '....KWWWK..........KWWWK....',
  '...KWWLWWK.KKKKKK.KWWLWWK...',
  '...KWWLWWKKWWWWWWKKWWLWWK...',
  '..KWWLWWWWWWWWWWWWWWWWLWWK..',
  '..KWWLWWWWWWWWWWWWWWWWLWWK..',
  '.KWWWWWWWWWWKKKKWWWWWWWWWWK.',
  '.KWWWWWWKWWWWWWWWWWKWWWWWWK.',
  '.KLLWWWWWKWWWWWWWWKWWWWWLLK.',
  'KLLWWWWWWWWWWWWWWWWWWWWWWLLK',
  'KLLWWWWKKKKKWWWWKKKKKWWWWLLK',
  'KWWWWWWKKKKKKWWKKKKKKWWWWWWK',
  'KWWWWWWKKKKKKWWKKKKKKWWWWWWK',
  '.KWWWWWWKKKKWWWWKKKKWWWWWWK.',
  '.KWWLLWWWWWWWKKWWWWWWWLLWWK.',
  '..KWWLLWWWWWWKKWWWWWWLLWWK..',
  '..KKWWLWWWWWWWWWWWWWWLWWKK..',
  '...KWWWLWWWWWWWWWWWWLWWWK...',
  '...KWWWWKWKWKWWKWKWKWWWWK...',
  '....KWWWKWWWWWWWWWWKWWWK....',
  '....KLLWKKKKKKKKKKKKWLLK....',
  '.....KLLWWWWWWWWWWWWLLK.....',
  '......KKLLLLWWWWLLLLKK......',
  '........KKKKKKKKKKKK........',
  '............................',
  '............................',
  '............................',
  '............................',
  '............................',
  '............................',
  '............................',
  '............................'
];

// Charging skull (jaw hinged open, pupils ignited, mouth core starting)
const GB_CHARGING_GRID = [
  '.....KKK............KKK.....',
  '....KWWWK..........KWWWK....',
  '...KWWLWWK.KKKKKK.KWWLWWK...',
  '...KWWLWWKKWWWWWWKKWWLWWK...',
  '..KWWLWWWWWWWWWWWWWWWWLWWK..',
  '..KWWLWWWWWWWWWWWWWWWWLWWK..',
  '.KWWWWWWWWWWKKKKWWWWWWWWWWK.',
  '.KWWWWWWKWWWWWWWWWWKWWWWWWK.',
  '.KLLWWWWWKWWWWWWWWKWWWWWLLK.',
  'KLLWWWWWWWWWWWWWWWWWWWWWWLLK',
  'KLLWWWWKKKKKWWWWKKKKKWWWWLLK',
  'KWWWWWWKKWWKKWWKKWWKKWWWWWWK',
  'KWWWWWWKKCWKKWWKKWCKKWWWWWWK',
  '.KWWWWWWKKKKWWWWKKKKWWWWWWK.',
  '.KWWLLWWWWWWWKKWWWWWWWLLWWK.',
  '..KWWLLWWWWWWKKWWWWWWLLWWK..',
  '..KKWWLWWWWWWWWWWWWWWLWWKK..',
  '...KWWWLWWWWKAAKWWWWLWWWK...',
  '...KWWWWKWKKCCCCKKWKWKWWK...',
  '....KWWWKKKKCAAAKKKKWWWK....',
  '....KLLWK..KCCCCK..KWLLK....',
  '.....KKK...KWWWWK...KKK.....',
  '......KLLWWKWWWWKWWLLK......',
  '......KKWWWWWWWWWWWWKK......',
  '.......KLLWWWWWWWWLLK.......',
  '........KKKKKKKKKKKK........',
  '............................',
  '............................',
  '............................',
  '............................',
  '............................',
  '............................'
];

// Roaring skull (28x36 @ 2x = 56x72: wide blazing eyes & full-drop jaw)
const GB_ROARING_GRID = [
  '.....KKK............KKK.....',
  '....KWWWK..........KWWWK....',
  '...KWWLWWK.KKKKKK.KWWLWWK...',
  '...KWWLWWKKWWWWWWKKWWLWWK...',
  '..KWWLWWWWWWWWWWWWWWWWLWWK..',
  '..KWWLWWWWWWWWWWWWWWWWLWWK..',
  '.KWWWWWWWWWWKKKKWWWWWWWWWWK.',
  '.KWWWWWWKWWWWWWWWWWKWWWWWWK.',
  '.KLLWWWWWKWWWWWWWWKWWWWWLLK.',
  'KLLWWWWWWWWWWWWWWWWWWWWWWLLK',
  'KLLWWWWKKKKKWWWWKKKKKWWWWLLK',
  'KWWWWWWKCCCKKWWKKCCCKWWWWWWK',
  'KWWWWWWKCWCKKWWKKCWCKWWWWWWK',
  '.KWWWWWWKKKKWWWWKKKKWWWWWWK.',
  '.KWWLLWWWWWWWKKWWWWWWWLLWWK.',
  '..KWWLLWWWWWWKKWWWWWWLLWWK..',
  '..KKWWLWWWWWWWWWWWWWWLWWKK..',
  '...KWWWLWWWKAAAAKWWWLWWWK...',
  '...KWWWWKWKCCCCCCKWKWWWWK...',
  '....KWWWKKAAAAAAAAKKWWWK....',
  '....KLLWKCCCCCCCCCCKWLLK....',
  '.....KKK.CCAAAAAAACC.KKK....',
  '.....KLLK.CCCCCCCC.KLLK.....',
  '.....KWWK..........KWWK.....',
  '......KWK..........KWK......',
  '......KWWK........KWWK......',
  '.......KWWKKKKKKKKWWK.......',
  '.......KLLWWWWWWWWLLK.......',
  '........KKWWWWWWWWKK........',
  '.........KKKKKKKKKK.........',
  '............................',
  '............................',
  '............................',
  '............................',
  '............................',
  '............................'
];

export function drawGasterBlaster(
  ctx,
  x,
  y,
  angle,
  scale = 1,
  jawOpen = 0,
  charging = 0,
  beamActive = false,
  beamLen = 900
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  if (scale !== 1) ctx.scale(scale, scale);

  // Pixelated dashed warning sightline & converging charge reticle while charging
  if (!beamActive && charging > 0) {
    ctx.save();
    const hotLock = charging > 0.72;
    ctx.fillStyle = hotLock
      ? `rgba(255, 239, 63, ${Math.min(0.9, 0.3 + charging * 0.55)})`
      : `rgba(255, 255, 255, ${Math.min(0.85, 0.22 + charging * 0.45)})`;
    for (let dy = 14; dy < beamLen; dy += 16) {
      ctx.fillRect(-1, dy, 2, 8);
    }
    // Corridor rail guide ticks
    ctx.fillStyle = `rgba(44, 232, 245, ${Math.min(0.45, charging * 0.4)})`;
    for (let dy = 20; dy < beamLen; dy += 40) {
      ctx.fillRect(-14, dy, 2, 4);
      ctx.fillRect(12, dy, 2, 4);
    }

    const now = typeof performance !== 'undefined' ? performance.now() * 0.014 : 0;
    const radius = Math.max(4, (1 - Math.min(1, charging)) * 24 + 5);
    for (let i = 0; i < 8; i++) {
      const a = now + i * (Math.PI / 4);
      const sx = Math.round(Math.cos(a) * radius);
      const sy = Math.round(14 + Math.sin(a) * radius * 0.52);
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : (hotLock ? '#ffef3f' : '#2ce8f5');
      ctx.fillRect(sx - 2, sy - 2, i % 2 === 0 ? 4 : 2, i % 2 === 0 ? 4 : 2);
    }
    ctx.restore();
  }

  // Pixelated beam core + outer dither glow + plasma crackle + muzzle shockwaves along local +Y
  if (beamActive) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const pulseStep = Math.sin(now * 0.04) > 0 ? 2 : 0;
    const coreHalf = 12 + pulseStep;
    const cyanHalf = coreHalf + 4;
    const ditherHalf = cyanHalf + 8;

    // Outer dither glow (checkerboard 4x4 pixel glow strips along edges)
    ctx.fillStyle = 'rgba(130, 240, 255, 0.35)';
    ctx.fillRect(-ditherHalf, 14, ditherHalf * 2, beamLen);

    const step = 4;
    ctx.fillStyle = 'rgba(200, 248, 255, 0.58)';
    for (let by = 14; by < Math.min(beamLen, 920); by += step) {
      const parity = ((by / step) + Math.floor(now * 0.03)) % 2;
      if (parity === 0) {
        ctx.fillRect(-ditherHalf - 4, by, 4, step);
        ctx.fillRect(ditherHalf, by, 4, step);
      }
    }

    // Crisp cyan inner border
    ctx.fillStyle = '#2ce8f5';
    ctx.fillRect(-cyanHalf, 12, cyanHalf * 2, beamLen);

    // Pure white pixelated core
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-coreHalf, 10, coreHalf * 2, beamLen);

    // High-voltage plasma chevrons & zigzags inside the beam
    ctx.fillStyle = '#d8ffff';
    for (let by = 24; by < Math.min(beamLen, 720); by += 26) {
      const zig = Math.sin(now * 0.05 + by * 0.1) > 0 ? 1 : -1;
      ctx.fillRect(zig * (coreHalf - 3), by, 4, 8);
      ctx.fillStyle = '#2ce8f5';
      ctx.fillRect(-4, by + 6, 8, 2);
      ctx.fillStyle = '#d8ffff';
    }

    // Stepped pixel muzzle shockwave rings & wing flare at mouth origin
    const waveOffset = Math.floor((now * 0.09) % 18);
    const waveHalf = coreHalf + 8 + Math.floor(waveOffset * 0.45);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-coreHalf - 8, 12, (coreHalf + 8) * 2, 10);
    ctx.fillStyle = '#a8f8ff';
    ctx.fillRect(-coreHalf - 14, 14, (coreHalf + 14) * 2, 6);
    ctx.fillStyle = '#2ce8f5';
    ctx.fillRect(-waveHalf, 20 + waveOffset, 4, 4);
    ctx.fillRect(waveHalf - 4, 20 + waveOffset, 4, 4);
    ctx.fillRect(-waveHalf + 6, 22 + waveOffset, (waveHalf - 6) * 2, 2);
  }

  // Select 1 of the 3 distinct skull matrices
  let grid = GB_CLOSED_GRID;
  let key = 'closed';
  if (beamActive || jawOpen >= 0.7) {
    grid = GB_ROARING_GRID;
    key = 'roaring';
  } else if (jawOpen >= 0.25) {
    grid = GB_CHARGING_GRID;
    key = 'charging';
  }

  const spr = drawPixelGrid(grid, GB_PAL, 2, `gb-${key}`);
  if (spr) {
    ctx.drawImage(spr, -28, -28);
  }

  ctx.restore();
}

// ============================================================================
// 7. PIXEL-ART BONES & BONE WHEEL
// ============================================================================

const BONE_PALETTES = {
  white: {
    fill: '#ffffff',
    hi: '#ffffff',
    sh: '#c8d0e0',
    out: '#07070c',
    crack: '#1a1a24'
  },
  blue: {
    fill: '#1ec8ff',
    hi: '#9bf0ff',
    sh: '#0f82c4',
    out: '#07070c',
    crack: '#042a47'
  },
  orange: {
    fill: '#ff9b26',
    hi: '#ffd588',
    sh: '#c25b0c',
    out: '#07070c',
    crack: '#3d1902'
  },
  green: {
    fill: '#4ade80',
    hi: '#b5facd',
    sh: '#1c9648',
    out: '#07070c',
    crack: '#073317'
  },
  yellow: {
    fill: '#ffef3f',
    hi: '#fff9b0',
    sh: '#c99e0e',
    out: '#07070c',
    crack: '#1c1304'
  },
  purple: {
    fill: '#e879f9',
    hi: '#fae8ff',
    sh: '#9333ea',
    out: '#07070c',
    crack: '#2e1065'
  }
};

export function drawBone(ctx, x, y, w, h, colorType = 'white', orientation = 'vertical') {
  const pal = BONE_PALETTES[colorType] || BONE_PALETTES.white;

  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.max(4, Math.round(w));
  const rh = Math.max(4, Math.round(h));

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (orientation === 'vertical') {
    const capH = Math.max(4, Math.min(8, Math.floor(rh * 0.28)));
    const midX = rx + Math.floor(rw / 2);

    // Dark pixel outline behind shaft & knuckle caps
    ctx.fillStyle = pal.out;
    ctx.fillRect(rx - 1, ry + 1, rw + 2, rh - 2);
    ctx.fillRect(rx - 3, ry + 1, rw + 6, capH);
    ctx.fillRect(rx - 3, ry + rh - capH - 1, rw + 6, capH);

    // Main bone shaft
    ctx.fillStyle = pal.fill;
    ctx.fillRect(rx, ry + 1, rw, rh - 2);

    // Inner shade on right edge, highlight on left edge, and neon inner core spine
    if (rw >= 6) {
      ctx.fillStyle = pal.hi;
      ctx.fillRect(rx + 1, ry + 2, 2, rh - 4);
      ctx.fillStyle = pal.sh;
      ctx.fillRect(rx + rw - 2, ry + 2, 2, rh - 4);
      ctx.fillStyle = colorType === 'white' ? '#f8fbff' : '#ffffff';
      ctx.globalAlpha = colorType === 'white' ? 0.45 : 0.72;
      ctx.fillRect(midX - 1, ry + capH, 2, Math.max(2, rh - capH * 2));
      ctx.globalAlpha = 1;
    }

    // Top pixel-art dual knuckle condyles
    ctx.fillStyle = pal.fill;
    ctx.fillRect(rx - 2, ry + 2, rw + 4, capH - 2);
    ctx.fillRect(rx - 1, ry, Math.max(2, midX - rx), 2);
    ctx.fillRect(midX + 1, ry, Math.max(2, rx + rw + 1 - (midX + 1)), 2);
    // Condyle crown specular pips
    ctx.fillStyle = pal.hi;
    ctx.fillRect(rx, ry + 2, 2, 2);
    ctx.fillRect(rx + rw - 2, ry + 2, 2, 2);
    // Top center cleft notch
    ctx.fillStyle = pal.out;
    ctx.fillRect(midX - 1, ry, 2, 2);

    // Bottom pixel-art dual knuckle condyles
    const botY = ry + rh - capH;
    ctx.fillStyle = pal.fill;
    ctx.fillRect(rx - 2, botY, rw + 4, capH - 2);
    ctx.fillRect(rx - 1, ry + rh - 2, Math.max(2, midX - rx), 2);
    ctx.fillRect(midX + 1, ry + rh - 2, Math.max(2, rx + rw + 1 - (midX + 1)), 2);
    ctx.fillStyle = pal.hi;
    ctx.fillRect(rx, ry + rh - 4, 2, 2);
    // Bottom center cleft notch
    ctx.fillStyle = pal.out;
    ctx.fillRect(midX - 1, ry + rh - 2, 2, 2);

    // Destructible yellow bone dark fracture pixel lines
    if (colorType === 'yellow') {
      ctx.fillStyle = pal.crack;
      const step = 18;
      for (let cy = ry + capH + 3; cy < ry + rh - capH - 4; cy += step) {
        const dir = ((cy - ry) / step) % 2 === 0 ? 1 : -1;
        const startX = dir > 0 ? rx + 1 : rx + rw - 3;
        ctx.fillRect(startX, cy, 2, 2);
        ctx.fillRect(startX + dir * 2, cy + 2, 2, 2);
        ctx.fillRect(startX + dir * 4, cy + 3, Math.max(2, rw - 6), 2);
        ctx.fillRect(startX + dir * 2, cy + 5, 2, 2);
      }
    }
  } else {
    const capW = Math.max(4, Math.min(8, Math.floor(rw * 0.28)));
    const midY = ry + Math.floor(rh / 2);

    // Dark pixel outline behind shaft & knuckle caps
    ctx.fillStyle = pal.out;
    ctx.fillRect(rx + 1, ry - 1, rw - 2, rh + 2);
    ctx.fillRect(rx + 1, ry - 3, capW, rh + 6);
    ctx.fillRect(rx + rw - capW - 1, ry - 3, capW, rh + 6);

    // Main horizontal bone shaft
    ctx.fillStyle = pal.fill;
    ctx.fillRect(rx + 1, ry, rw - 2, rh);

    if (rh >= 6) {
      ctx.fillStyle = pal.hi;
      ctx.fillRect(rx + 2, ry + 1, rw - 4, 2);
      ctx.fillStyle = pal.sh;
      ctx.fillRect(rx + 2, ry + rh - 2, rw - 4, 2);
      ctx.fillStyle = colorType === 'white' ? '#f8fbff' : '#ffffff';
      ctx.globalAlpha = colorType === 'white' ? 0.45 : 0.72;
      ctx.fillRect(rx + capW, midY - 1, Math.max(2, rw - capW * 2), 2);
      ctx.globalAlpha = 1;
    }

    // Left pixel-art dual knuckle condyles
    ctx.fillStyle = pal.fill;
    ctx.fillRect(rx + 2, ry - 2, capW - 2, rh + 4);
    ctx.fillRect(rx, ry - 1, 2, Math.max(2, midY - ry));
    ctx.fillRect(rx, midY + 1, 2, Math.max(2, ry + rh + 1 - (midY + 1)));
    ctx.fillStyle = pal.hi;
    ctx.fillRect(rx + 2, ry, 2, 2);
    ctx.fillStyle = pal.out;
    ctx.fillRect(rx, midY - 1, 2, 2);

    // Right pixel-art dual knuckle condyles
    const rightX = rx + rw - capW;
    ctx.fillStyle = pal.fill;
    ctx.fillRect(rightX, ry - 2, capW - 2, rh + 4);
    ctx.fillRect(rx + rw - 2, ry - 1, 2, Math.max(2, midY - ry));
    ctx.fillRect(rx + rw - 2, midY + 1, 2, Math.max(2, ry + rh + 1 - (midY + 1)));
    ctx.fillStyle = pal.hi;
    ctx.fillRect(rx + rw - 4, ry, 2, 2);
    ctx.fillStyle = pal.out;
    ctx.fillRect(rx + rw - 2, midY - 1, 2, 2);

    // Destructible yellow bone dark fracture pixel lines
    if (colorType === 'yellow') {
      ctx.fillStyle = pal.crack;
      const step = 18;
      for (let cx = rx + capW + 3; cx < rx + rw - capW - 4; cx += step) {
        const dir = ((cx - rx) / step) % 2 === 0 ? 1 : -1;
        const startY = dir > 0 ? ry + 1 : ry + rh - 3;
        ctx.fillRect(cx, startY, 2, 2);
        ctx.fillRect(cx + 2, startY + dir * 2, 2, 2);
        ctx.fillRect(cx + 3, startY + dir * 4, 2, Math.max(2, rh - 6));
        ctx.fillRect(cx + 5, startY + dir * 2, 2, 2);
      }
    }
  }

  ctx.restore();
}

// 16x16 Skull/Core Hub for Bone Wheel
const BONE_WHEEL_HUB_GRID = [
  '....KKKKKKKK....',
  '..KKWWWWWWWWKK..',
  '.KWWWWWWWWWWWWK.',
  '.KWWLLWWWWLLWWK.',
  'KWWKKKKWWKKKKWWK',
  'KWWKKKKWWKKKKWWK',
  'KWWLKKLWWLKKLWWK',
  'KWWWWWWKKWWWWWWK',
  'KLLWWWWWWWWWWLLK',
  '.KKWWKWWWWKWWKK.',
  '..KWWKWKKWKWWK..',
  '..KWWKWKKWKWWK..',
  '...KKLLLLLLKK...',
  '....KKKKKKKK....',
  '................',
  '................'
];

export function drawBoneWheel(ctx, x, y, radius, angle, spokes = 6, colorType = 'white') {
  const pal = BONE_PALETTES[colorType] || BONE_PALETTES.white;
  const cx = Math.round(x);
  const cy = Math.round(y);
  const rStart = Math.min(12, Math.max(6, Math.round(radius * 0.24)));
  const boneLen = Math.max(8, Math.round(radius - rStart));

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(cx, cy);

  for (let i = 0; i < spokes; i++) {
    const a = angle + (i * Math.PI * 2) / spokes;
    ctx.save();
    ctx.rotate(a);
    drawBone(ctx, -4, rStart, 8, boneLen, colorType, 'vertical');
    ctx.restore();
  }

  const hubSize = radius < 30 ? 20 : 28;
  const spikeOffset = Math.round(hubSize * 0.5);

  // Inter-spoke spiked iron-bone hub crown
  for (let i = 0; i < spokes; i++) {
    const a = angle + ((i + 0.5) * Math.PI * 2) / spokes;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = pal.out;
    ctx.fillRect(-3, spikeOffset - 2, 6, 8);
    ctx.fillStyle = pal.sh;
    ctx.fillRect(-2, spikeOffset - 1, 4, 6);
    ctx.fillStyle = pal.hi;
    ctx.fillRect(-1, spikeOffset + 3, 2, 2);
    ctx.restore();
  }

  const hubSpr = drawPixelGrid(
    BONE_WHEEL_HUB_GRID,
    { K: pal.out, W: pal.fill, L: pal.sh },
    2,
    `bone-wheel-hub-${colorType}`
  );
  if (hubSpr) {
    ctx.drawImage(hubSpr, -Math.round(hubSize / 2), -Math.round(hubSize / 2), hubSize, hubSize);
  }

  // Center jewel glint inside the spinning skull hub
  ctx.fillStyle = colorType === 'white' ? '#2ce8f5' : pal.hi;
  ctx.fillRect(-2, -2, 4, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-1, -1, 2, 2);

  ctx.restore();
}

// ============================================================================
// 8. PIXEL-ART SPEAR (Green Shield SOUL Mode)
// ============================================================================

const SPEAR_PALETTES = {
  white: {
    K: '#07070c',
    H: '#ffffff',
    M: '#dcf8ff',
    S: '#88d8f0'
  },
  green: {
    K: '#07070c',
    H: '#d8ffe6',
    M: '#4ade80',
    S: '#15803d'
  },
  blue: {
    K: '#07070c',
    H: '#d8ffff',
    M: '#2ce8f5',
    S: '#0068c8'
  },
  orange: {
    K: '#07070c',
    H: '#fff0b8',
    M: '#ff9b26',
    S: '#b8450a'
  },
  yellow: {
    K: '#07070c',
    H: '#ffffd4',
    M: '#ffef3f',
    S: '#b58908'
  }
};

// 16x16 Spear pointing UP (used when approaching from 'down' moving up)
const SPEAR_UP_GRID = [
  '.......KK.......',
  '......KHHK......',
  '.....KHHMK......',
  '....KHHMMMK.....',
  '...KHHMMMMMK....',
  '..KHHMMMMMMMK...',
  '..KSSKMMMKSSK...',
  '...KK.KMK.KK....',
  '......KMK.......',
  '......KMK.......',
  '......KMK.......',
  '......KMK.......',
  '.....KSMMK......',
  '....KSSKSSK.....',
  '....KK...KK.....',
  '................'
];

// dir indicates approach origin:
// 'up' -> approaches from above moving DOWN -> points DOWN
// 'down' -> approaches from below moving UP -> points UP
// 'left' -> approaches from left moving RIGHT -> points RIGHT
// 'right' -> approaches from right moving LEFT -> points LEFT
const SPEAR_GRIDS = {
  down: SPEAR_UP_GRID,
  up: rotateGrid180(SPEAR_UP_GRID),
  left: rotateGrid90CW(SPEAR_UP_GRID),
  right: rotateGrid90CCW(SPEAR_UP_GRID)
};

export function drawSpear(ctx, x, y, dir = 'up', colorType = 'white') {
  const dirKey = SPEAR_GRIDS[dir] ? dir : 'up';
  const colorKey = SPEAR_PALETTES[colorType] ? colorType : 'white';
  const spr = drawPixelGrid(
    SPEAR_GRIDS[dirKey],
    SPEAR_PALETTES[colorKey],
    2,
    `spear-${dirKey}-${colorKey}`
  );
  if (!spr) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spr, Math.round(x - 16), Math.round(y - 16));
  ctx.restore();
}

// ============================================================================
// 9. DIALOGUE PORTRAITS (24x24 scaled 3x -> 72x72)
// ============================================================================

const PORTRAIT_PAL = {
  K: '#000000',
  W: '#ffffff',
  L: '#ffffff',
  V: '#ffffff'
};

const PORTRAIT_SANS_BASE = [
  '.....KKKKKKKKKKKKKK.....',
  '...KKWWWWWWWWWWWWWWKK...',
  '..KWWWWWWWWWWWWWWWWWWK..',
  '.KWWWWWWWWWWWWWWWWWWWWK.',
  '.KWWWWWWWWWWWWWWWWWWWWK.',
  'KWWWWKKKKKKWWWWKKKKKKWWK',
  'KWWWKKKKKKKKWWKKKKKKKKWK',
  'KWWWKKKKKKKKWWKKKKKKKKWK',
  'KWWWWKKKKKKWWWWKKKKKKWWK',
  'KWWWWWWWWWWWKKWWWWWWWWWK',
  'KWWWWWWWWWWKKKKWWWWWWWWK',
  'KWWKWWWWWWWWWWWWWWWWKWWK',
  'KWWKKWWKKKKKKKKKKWWKKWWK',
  '.KWKKWWKWWKWWKWWKWWKKWK.',
  '..KWWKKKKKKKKKKKKKKKKWK.',
  '...KKWWWWWWWWWWWWWWKK...',
  '.....KKWWWWWWWWWWKK.....',
  '.......KKKKKKKKKK.......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];

const PORTRAIT_GRIDS = {
  sans: [
    composeGrid(PORTRAIT_SANS_BASE, {
      6:  '~~~~~~~WW~~~~~~~~WW~~~~~',
      7:  '~~~~~~~WW~~~~~~~~WW~~~~~'
    }),
    composeGrid(PORTRAIT_SANS_BASE, {
      6:  '~~~~~~~WW~~~~~~~~WW~~~~~',
      7:  '~~~~~~~WW~~~~~~~~WW~~~~~',
      14: '..KWWKKKKKKKKKKKKKKKKWK.',
      15: '..KWWKKKKKKKKKKKKKKKKWK.',
      16: '...KKWWWWWWWWWWWWWWKK...',
      17: '.....KKLLLLLLLLLLKK.....',
      18: '.......KKKKKKKKKK.......'
    })
  ],
  sans_wink: [
    composeGrid(PORTRAIT_SANS_BASE, {
      5:  '~~~~~~~~~~~~~~~WWWWWW~~~',
      6:  '~~~~~~~WW~~~~~~WKKKKW~~~',
      7:  '~~~~~~~~~~~~~~~KWWWWK~~~',
      8:  '~~~~~~~~~~~~~~~WWWWWW~~~'
    }),
    composeGrid(PORTRAIT_SANS_BASE, {
      5:  '~~~~~~~~~~~~~~~WWWWWW~~~',
      6:  '~~~~~~~WW~~~~~~WKKKKW~~~',
      7:  '~~~~~~~~~~~~~~~KWWWWK~~~',
      8:  '~~~~~~~~~~~~~~~WWWWWW~~~',
      14: '..KWWKKKKKKKKKKKKKKKKWK.',
      15: '..KWWKKKKKKKKKKKKKKKKWK.',
      16: '...KKWWWWWWWWWWWWWWKK...',
      17: '.....KKLLLLLLLLLLKK.....',
      18: '.......KKKKKKKKKK.......'
    })
  ],
  sans_hollow: [
    composeGrid(PORTRAIT_SANS_BASE, {
      4:  '~LLWWWWWWWWWWWWWWWWWWLL~'
    }),
    composeGrid(PORTRAIT_SANS_BASE, {
      4:  '~LLWWWWWWWWWWWWWWWWWWLL~',
      14: '..KWWKKKKKKKKKKKKKKKKWK.',
      15: '..KWWKKKKKKKKKKKKKKKKWK.',
      16: '...KKWWWWWWWWWWWWWWKK...',
      17: '.....KKLLLLLLLLLLKK.....',
      18: '.......KKKKKKKKKK.......'
    })
  ],
  sans_tired: [
    composeGrid(PORTRAIT_SANS_BASE, {
      5:  '~~~KWWWWWW~~~~WWWWWW~~~~',
      6:  '~~~WLLLLLLW~~WLLLLLLW~~~',
      7:  '~~~KKKKKKKK~~KKKKKKKK~~~',
      8:  '~~~~~~WW~~~~~~~~WW~~~~~~'
    }),
    composeGrid(PORTRAIT_SANS_BASE, {
      5:  '~~~KWWWWWW~~~~WWWWWW~~~~',
      6:  '~~~WLLLLLLW~~WLLLLLLW~~~',
      7:  '~~~KKKKKKKK~~KKKKKKKK~~~',
      8:  '~~~~~~WW~~~~~~~~WW~~~~~~',
      14: '..KWWKKKKKKKKKKKKKKKKWK.',
      15: '..KWWKKKKKKKKKKKKKKKKWK.',
      16: '...KKWWWWWWWWWWWWWWKK...',
      17: '.....KKLLLLLLLLLLKK.....',
      18: '.......KKKKKKKKKK.......'
    })
  ],
  gaster: [
    [
      '.......KKKKKKKKKK.......',
      '.....KKWWWWWWWWWWKK.....',
      '....KWWWWWWKKWWWWWWK....',
      '...KWWWWWWWKKWWWWWWWK...',
      '...KWWWWWWWKKWWWWWWWK...',
      '..KWWLWWWWWWWWWWWWLWWK..',
      '..KWWKKKKWWWWWWKKKKWWK..',
      '..KWKKKKKKWWWWKKKKKKWK..',
      '..KWKKKKKKWWWWKKKKKKWK..',
      '..KWKKKKKKWWWWKKKKKKWK..',
      '..KWWKKKKWWWWWWKKKKWWK..',
      '..KWWWWWWWWWWWWWKKWWWK..',
      '...KWWWWWWWWWWWWKKWWK...',
      '...KLLWWWWWWWWWWKKLLK...',
      '....KKWWWWKKKKWWKKWWK...',
      '.....KWWKKKKKKKKKWWK....',
      '.....KWWWWKKKKKKKKWK....',
      '......KLLWWWWWWWWLK.....',
      '.......KKLLLLLLKK.......',
      '.........KKKKKK.........',
      '......KKKDDDDDDKKK......',
      '....KKDDDDDDDDDDDDKK....',
      '...KDDDDDDDDDDDDDDDDK...',
      '........................'
    ],
    [
      '.......KKKKKKKKKK.......',
      '.....KKWWWWWWWWWWKK.....',
      '....KWWWWWWKKWWWWWWK....',
      '...KWWWWWWWKKWWWWWWWK...',
      '...KWWWWWWWKKWWWWWWWK...',
      '..KWWLWWWWWWWWWWWWLWWK..',
      '..KWWKKKKWWWWWWKKKKWWK..',
      '..KWKKKKKKWWWWKKKKKKWK..',
      '..KWKKVKKKWWWWKKKVKKWK..',
      '..KWKKKKKKWWWWKKKKKKWK..',
      '..KWWKKKKWWWWWWKKKKWWK..',
      '..KWWWWWWWWWWWWWKKWWWK..',
      '...KWWWWWWWWWWWWKKWWK...',
      '...KLLWWWWWWWWWWKKLLK...',
      '....KKWWKKKKKKKKKKWWK...',
      '.....KWWKKKKKKKKKKWK....',
      '.....KWWKKKKKKKKKKWK....',
      '......KWWKKKKKKKKWK.....',
      '.......KLLWWWWWWLK......',
      '........KKKKKKKKK.......',
      '......KKKDDDDDDKKK......',
      '....KKDDDDDDDDDDDDKK....',
      '...KDDDDDDDDDDDDDDDDK...',
      '........................'
    ]
  ],
  papyrus: [
    [
      '.......KKKKKKKKKK.......',
      '.....KKWWWWWWWWWWKK.....',
      '....KWWWWWWWWWWWWWWK....',
      '...KWWWWWWWWWWWWWWWWK...',
      '...KWWKKKKKKKKKKKKWWK...',
      '..KWWKKWWWWWWWWWWKKWWK..',
      '..KWWKWWKKKKWWKKKKWWWK..',
      '..KWWKWWKKWKWWKKWKWWWK..',
      '..KWWKWWKKKKWWKKKKWWWK..',
      '..KWWWLLWWWWKKWWWWLLWK..',
      '...KWWWWWWWKKKKWWWWWWK..',
      '...KLLWWWWWWWWWWWWLLK...',
      '....KWWWWWWWWWWWWWWK....',
      '....KWWKWWWWWWWWKWWK....',
      '.....KWKWWKWWKWWKWK.....',
      '.....KWKWWKWWKWWKWK.....',
      '.....KWWKKKKKKKKWWK.....',
      '......KWWWWWWWWWWK......',
      '.......KLLWWWWLLK.......',
      '........KWWWWWWK........',
      '........KKKKKKKK........',
      '......KKLLLLLLLLKK......',
      '.....KLLLLLLLLLLLLK.....',
      '........................'
    ],
    [
      '.......KKKKKKKKKK.......',
      '.....KKWWWWWWWWWWKK.....',
      '....KWWWWWWWWWWWWWWK....',
      '...KWWWWWWWWWWWWWWWWK...',
      '...KWWKKKKKKKKKKKKWWK...',
      '..KWWKKWWWWWWWWWWKKWWK..',
      '..KWWKWWKKKKWWKKKKWWWK..',
      '..KWWKWWKKWKWWKKWKWWWK..',
      '..KWWKWWKKKKWWKKKKWWWK..',
      '..KWWWLLWWWWKKWWWWLLWK..',
      '...KWWWWWWWKKKKWWWWWWK..',
      '...KLLWWWWWWWWWWWWLLK...',
      '....KWWWWWWWWWWWWWWK....',
      '....KWWKWWWWWWWWKWWK....',
      '.....KWKWWKWWKWWKWK.....',
      '.....KWKKKKKKKKKKWK.....',
      '.....KWKKKKKKKKKKWK.....',
      '.....KWWKWWKWWKWWWK.....',
      '......KWWWWWWWWWWK......',
      '.......KLLWWWWLLK.......',
      '........KWWWWWWK........',
      '........KKKKKKKK........',
      '......KKLLLLLLLLKK......',
      '.....KLLLLLLLLLLLLK.....'
    ]
  ]
};

// 24x24 Authentic Undertale Player Portrait
const PORTRAIT_PLAYER_BASE = [
  '......KKKKKKKKKKKK......',
  '....KKHHHHHHHHHHHHKK....',
  '...KHLLLHHHHHHHHHHHHK...',
  '..KHHHHHHHHHHHHHHHHHHK..',
  '.KHHHHHHHHHHHHHHHHHHHHK.',
  '.KHHDDDDDDDDDDDDDDDDHHK.',
  '.KHHDDSSSSSSSSSSSSDDHHK.',
  '.KHHSSSSSSSSSSSSSSSSHHK.',
  '.KHHSSSEEEESSSSEEEESHHK.',
  '.KHHSSSSSSSSSSSSSSSSHHK.',
  '.KDDSSSSSSSSSSSSSSSSDDK.',
  '..KKAAASSSSSSSSSSAAAKK..',
  '....KKAAASSSSSSAAAKK....',
  '......KKKKKKKKKKKK......',
  '....KKBBBBBBBBBBBBKK....',
  '...KBBBBBBBBBBBBBBBBK...',
  '..KCCBBBPPPPPPPPBBBCCK..',
  '..KCCBBBPPPPPPPPBBBCCK..',
  '..KCCBBBBBBBBBBBBBBCCK..',
  '..KCCBBBPPPPPPPPBBBCCK..',
  '..KCCBBBMMMMMMMMBBBCCK..',
  '...KKKKKKKKKKKKKKKKKK...',
  '........................',
  '........................'
];

// Ensure D key in gaster portrait maps cleanly
const PORTRAIT_PAL_FULL = { ...PORTRAIT_PAL, D: '#000000' };

export function drawDialoguePortrait(ctx, x, y, portraitId = 'sans', talkingFrame = 0) {
  if (typeof portraitId === 'string' && portraitId.startsWith('player_')) {
    const outfitId = portraitId.slice('player_'.length);
    const outfitSpec = CHAR_OUTFITS[outfitId] || CHAR_OUTFITS.frisk;
    const spr = drawPixelGrid(
      PORTRAIT_PLAYER_BASE,
      outfitSpec.pal,
      3,
      `portrait-player-${outfitSpec.id}`
    );
    if (!spr) return;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(spr, Math.round(x), Math.round(y), 72, 72);
    ctx.restore();
    return;
  }

  const pair = PORTRAIT_GRIDS[portraitId] || PORTRAIT_GRIDS.sans;
  const frame = Math.abs(Math.floor(talkingFrame)) % 2;
  const grid = pair[frame];
  const spr = drawPixelGrid(grid, PORTRAIT_PAL_FULL, 3, `portrait-${portraitId}-${frame}`);
  if (!spr) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spr, Math.round(x), Math.round(y), 72, 72);
  ctx.restore();
}

// ============================================================================
// 10. PROPS, RELIC PEDESTAL & BATTLE UI BUTTONS
// ============================================================================

const SAVE_STAR_PAL = {
  G: '#ffae19',
  Y: '#ffef3f',
  L: '#fff9a8',
  W: '#ffffff'
};

const SAVE_STAR_FRAMES = [
  [
    '.......YY.......',
    '.......YY.......',
    '......YLLY......',
    '......YLLY......',
    '.....GYWWYG.....',
    '....GYYWWYYG....',
    '..GGYYYWWYYYGG..',
    'YYYYWWWWWWWWYYYY',
    'YYYYWWWWWWWWYYYY',
    '..GGYYYWWYYYGG..',
    '....GYYWWYYG....',
    '.....GYWWYG.....',
    '......YLLY......',
    '......YLLY......',
    '.......YY.......',
    '.......YY.......'
  ],
  [
    '.......LL.......',
    '..G....YY....G..',
    '......YWWY......',
    '.....GYWWYG.....',
    '....GYYWWYYG....',
    '...GYYYWWYYYG...',
    '.GGYYYYWWYYYYGG.',
    'LLLYWWWWWWWWYLLL',
    'LLLYWWWWWWWWYLLL',
    '.GGYYYYWWYYYYGG.',
    '...GYYYWWYYYG...',
    '....GYYWWYYG....',
    '.....GYWWYG.....',
    '......YWWY......',
    '..G....YY....G..',
    '.......LL.......'
  ]
];

export function drawSaveStar(ctx, x, y, time = 0) {
  const frame = Math.floor(time * 4.5) % 2;
  const spr = drawPixelGrid(SAVE_STAR_FRAMES[frame], SAVE_STAR_PAL, 2, `save-star-${frame}`);
  if (!spr) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spr, Math.round(x - 16), Math.round(y - 16));
  ctx.restore();
}

const CHEST_PAL = {
  K: '#120e1c',
  D: '#241c36',
  M: '#3b2e57',
  H: '#57477d',
  B: '#b4a2e8',
  Y: '#ffef3f',
  G: '#d99a1e'
};

const CHEST_GRID = [
  '.KKKKKKKKKKKKKKKK.',
  'KBBBBBBBBBBBBBBBBK',
  'KBHHHHHHHHHHHHHHBK',
  'KBMMMMMMMMMMMMMMBK',
  'KBBBBBBBBBBBBBBBBK',
  'KKKKKKKYYYYKKKKKKK',
  'KDDDDDDYGGYDDDDDDK',
  'KBDDDDDYYYYDDDDDBK',
  'KDDDDDDDDDDDDDDDDK',
  'KBDDDDDDDDDDDDDDBK',
  'KDDDDDDDDDDDDDDDDK',
  'KBBBBBBBBBBBBBBBBK',
  '.KKKKKKKKKKKKKKKK.',
  '..................'
];

export function drawChest(ctx, x, y) {
  const spr = drawPixelGrid(CHEST_GRID, CHEST_PAL, 2, 'supply-chest-v2');
  if (!spr) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spr, Math.round(x - 18), Math.round(y - 24));
  ctx.restore();
}

const PEDESTAL_PAL = {
  K: '#110e1b',
  D: '#241e38',
  M: '#3d335c',
  H: '#65568f',
  B: '#9e8fd1',
  C: '#2ce8f5',
  W: '#ffffff',
  Y: '#ffef3f'
};

const PEDESTAL_BASE_GRID = [
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '..KKKKKKKKKKKKKKKK..',
  '.KBBBBBBBBBBBBBBBBK.',
  '.KHHHHHHHHHHHHHHHHK.',
  '..KMMMMMMMMMMMMMMK..',
  '...KDDDDKCCKDDDDK...',
  '....KDDDKCCKDDDK....',
  '....KDDDKMMKDDDK....',
  '....KDDDKCCKDDDK....',
  '....KDDDKMMKDDDK....',
  '...KDDDDDDDDDDDDK...',
  '..KMMMMMMMMMMMMMMK..',
  '.KHHHHHHHHHHHHHHHHK.',
  '.KDDDDDDDDDDDDDDDDK.',
  'KKKKKKKKKKKKKKKKKKKK'
];

const RELIC_ICON_GRID = [
  '..KK....KK..',
  '.KCCK..KCCK.',
  'KCWWCKKCWWCK',
  'KCCCCWWCCCCK',
  '.KCCCCCCCCK.',
  '..KCCYYCCK..',
  '...KCCCCK...',
  '....KCCK....',
  '.....KK.....'
];

export function drawRelicPedestal(ctx, x, y, time = 0) {
  const baseSpr = drawPixelGrid(PEDESTAL_BASE_GRID, PEDESTAL_PAL, 2, 'relic-pedestal-base');
  const relicSpr = drawPixelGrid(RELIC_ICON_GRID, PEDESTAL_PAL, 2, 'relic-floating-icon');

  const bx = Math.round(x - 20);
  const by = Math.round(y - 44);
  const hover = Math.round(Math.sin(time * 3.5) * 2);

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (baseSpr) {
    ctx.drawImage(baseSpr, bx, by);
  }
  if (relicSpr) {
    ctx.drawImage(relicSpr, Math.round(x - 12), Math.round(y - 46 + hover));
  }

  // Rising pixel sparkles above pedestal
  for (let i = 0; i < 4; i++) {
    const t = ((time * 1.4 + i * 0.25) % 1);
    const sx = Math.round((x + Math.sin(i * 2.2 + time * 2) * 14) / 2) * 2;
    const sy = Math.round((y - 30 - t * 22) / 2) * 2;
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = i % 2 === 0 ? '#2ce8f5' : '#ffef3f';
    ctx.fillRect(sx, sy, 2, 2);
  }

  ctx.restore();
}

const BTN_ICON_GRIDS = {
  FIGHT: [
    '.........BBB',
    '........BBWB',
    '.......BBWBB',
    '......BBWBB.',
    '..BB.BBWBB..',
    '...BBBBBB...',
    '...BBBBB....',
    '..BB.BB.....',
    '.BB...B.....',
    'BB..........'
  ],
  ACT: [
    '.BB..BB..BB.',
    '..BB..BB..BB',
    '...BB..BB..B',
    '...BB..BB..B',
    '...BB..BB..B',
    '...BB..BB..B',
    '...BB..BB..B',
    '..BB..BB..BB',
    '.BB..BB..BB.',
    '............'
  ],
  ITEM: [
    '....BBBB....',
    '...B....B...',
    '..BBBBBBBB..',
    '.BWWWWWWWWB.',
    '.BBBBBBBBBB.',
    '.BBBBBBBBBB.',
    '.BBBBBBBBBB.',
    '.BBBBBBBBBB.',
    '..BBBBBBBB..',
    '............'
  ],
  MERCY: [
    '.BB......BB.',
    'BBBB....BBBB',
    '.BBBB..BBBB.',
    '..BBBBBBBB..',
    '...BBBBBB...',
    '...BBBBBB...',
    '..BBBBBBBB..',
    '.BBBB..BBBB.',
    'BBBB....BBBB',
    '.BB......BB.'
  ]
};

export function drawBattleButton(ctx, x, y, label, selected = false, soulMode = 'red') {
  const w = 110;
  const h = 42;
  const bx = Math.round(x);
  const by = Math.round(y);
  const color = selected ? '#ffef3f' : '#ff7d20';

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Classic Flat Undertale Button (Pure Black interior + crisp 2px border)
  ctx.fillStyle = '#000000';
  ctx.fillRect(bx, by, w, h);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(bx + 1, by + 1, w - 2, h - 2);

  const ix = bx + 16;
  const iy = by + Math.floor(h / 2);

  if (selected) {
    drawSoul(ctx, ix, iy, soulMode, { scale: 0.9 });
  } else {
    const iconGrid = BTN_ICON_GRIDS[label];
    if (iconGrid) {
      const iconSpr = drawPixelGrid(
        iconGrid,
        { B: color, W: color },
        1,
        `btn-icon-ut-${label}-${color}`
      );
      if (iconSpr) {
        ctx.drawImage(iconSpr, ix - 6, iy - 5);
      }
    }
  }

  ctx.fillStyle = color;
  ctx.font = 'bold 14px "Press Start 2P", monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx + 31, by + h / 2 + 1);
  ctx.restore();
}

// ============================================================================
// 11. JUDGMENT HALL PIXEL-TILE BACKDROP & FOREGROUND PILLARS
// ============================================================================

const TILE_PALETTES = {
  gold: {
    light: {
      A: '#96703d',
      B: '#7c5b32',
      C: '#5e4222',
      D: '#402c18'
    },
    dark: {
      A: '#3b2b3d',
      B: '#281d29',
      C: '#1a121c',
      D: '#100a12'
    }
  },
  dawn: {
    light: {
      A: '#bd8a56',
      B: '#a3754a',
      C: '#7d5434',
      D: '#543522'
    },
    dark: {
      A: '#614134',
      B: '#4d3328',
      C: '#36221b',
      D: '#21130f'
    }
  }
};

// 16x16 floor tile (@ 2x = 32x32)
const FLOOR_TILE_GRID = [
  'AAAAAAAAAAAAAAAC',
  'ABBBBBBBBBBBBBBC',
  'ABBBBBBBABBBBBBC',
  'ABBBBBBBBBBBBBBC',
  'ABBBABBBBBBBBBBC',
  'ABBBBBBBBBBBBBBC',
  'ABBBBBBBBBABBBBC',
  'ABBBBBBBBBBBBBBC',
  'ABBBBBBBBBBBBBBC',
  'ABBBABBBBBBBBBBC',
  'ABBBBBBBBBBBBBBC',
  'ABBBBBBBBABBBBBD',
  'ABBBBBBBBBBBBBBD',
  'ABBBBBBBBBBBBBBD',
  'ACCCCCCCCCCCCCCD',
  'DDDDDDDDDDDDDDDD'
];

// 44x86 Gothic Stained Glass Window with Pixel Delta Rune (@ 2x = 88x172)
const WINDOW_GRID = [
  '...............KKKKKKKKKKKKKK...............',
  '............KKKDDDDDDDDDDDDDDKKK............',
  '..........KKDDKKKKKKKKKKKKKKKKDDKK..........',
  '........KKDKWWGGGGGGGGGGGGGGGGWWKDKK........',
  '.......KDKWGGGGGGGGGWWWWGGGGGGGGGWKDK.......',
  '......KDKGGGGGGGGGGGWWWWGGGGGGGGGGGKDK......',
  '.....KDKGGGGGGGGWWGGWWWWGGWWGGGGGGGGKDK.....',
  '....KDKGGGGGGGGGWWWWWWWWWWWWGGGGGGGGGKDK....',
  '....KDKGGGGGGGGGGWWWWWWWWWWGGGGGGGGGGKDK....',
  '...KDKGGGGGGGGGGGWWWWWWWWWWGGGGGGGGGGGKDK...',
  '...KDKGGGGGGGGGGGGWWWWWWWWGGGGGGGGGGGGKDK...',
  '..KDKGGGGGGGGGGGGGGWWGGWWGGGGGGGGGGGGGGKDK..',
  '..KDKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKDK..',
  '..KDKGGGGGGGGGGGGGGGGWWWWGGGGGGGGGGGGGGKDK..',
  '.KDKGGGGGGGGGGGGGGGGWWWWWWGGGGGGGGGGGGGGKDK.',
  '.KDKGGGGGGGGGGGGGGGWWWWWWWWGGGGGGGGGGGGGKDK.',
  '.KDKGGGGGGGGGGGGGGWWWWWWWWWWGGGGGGGGGGGGKDK.',
  '.KDKGGGGGGGGGWWGGGGGGGGGGGGGGGGWWGGGGGGGKDK.',
  'KDKGGGGGGGGWWWWWWGGGGGGGGGGGGWWWWWWGGGGGGKDK',
  'KDKGGGGGGGWWWWWWWWGGGGGGGGGGWWWWWWWWGGGGGKDK',
  'KDKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKDK',
  'KDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDK',
  'KDKGGGGGGGGGGGGGGGGGGKDKGGGGGGGGGGGGGGGGGKDK',
  'KDKGGGGGGGGGSSSSGGGGGKDKGGGGGSSSSGGGGGGGGKDK',
  'KDKGGGGGGGGSSSSSSGGGGKDKGGGGSSSSSSGGGGGGGKDK',
  'KDKGGGGGGGGSSSSSSGGGGKDKGGGGSSSSSSGGGGGGGKDK',
  'KDKGGGGGGGGGSSSSGGGGGKDKGGGGGSSSSGGGGGGGGKDK',
  'KDKGGGGGGGGGGGGGGGGGGKDKGGGGGGGGGGGGGGGGGKDK',
  'KDKGGGGGGGGGGGGGGGGGGKDKGGGGGGGGGGGGGGGGGKDK',
  'KDKGGGGGGSSSSSSSSGGGGKDKGGGSSSSSSSSGGGGGGKDK',
  'KDKGGGGGGSSSSSSSSGGGGKDKGGGSSSSSSSSGGGGGGKDK',
  'KDKGGGGGGGGGGGGGGGGGGKDKGGGGGGGGGGGGGGGGGKDK',
  'KDKGGGGGGGGGGGGGGGGGGKDKGGGGGGGGGGGGGGGGGKDK',
  'KDKGGGGGGGGGGGGGGGGGGKDKGGGGGGGGGGGGGGGGGKDK',
  'KDKGGGGGGGGSSSSSSGGGGKDKGGGGSSSSSSGGGGGGGKDK',
  'KDKGGGGGGGGSSSSSSGGGGKDKGGGGSSSSSSGGGGGGGKDK',
  'KDKGGGGGGGGGGGGGGGGGGKDKGGGGGGGGGGGGGGGGGKDK',
  'KDKGGGGGGGGGGGGGGGGGGKDKGGGGGGGGGGGGGGGGGKDK',
  'KDKGGGGGGGGGGGGGGGGGGKDKGGGGGGGGGGGGGGGGGKDK',
  'KDKGGGGGGGGGGGGGGGGGGKDKGGGGGGGGGGGGGGGGGKDK',
  'KDKGGGGGGGGGGGGGGGGGGKDKGGGGGGGGGGGGGGGGGKDK',
  'KDKGGGGGGGGGGGGGGGGGGKDKGGGGGGGGGGGGGGGGGKDK',
  'KDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSGGGGKDKGGGGSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSGGGGKDKGGGGSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSGGGGGGGGSSSSKDKSSSSGGGGGGGGSSSSSKDK',
  'KDKSSSSSSGGGGGGGGSSSSKDKSSSSGGGGGGGGSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSGGGGGGSSSSKDKSSSSGGGGGGSSSSSSSKDK',
  'KDKSSSSSSSSGGGGGGSSSSKDKSSSSGGGGGGSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKSSSSSSSSSSSSSSSSSSKDKSSSSSSSSSSSSSSSSSKDK',
  'KDKDDDDDDDDDDDDDDDDDDKDKDDDDDDDDDDDDDDDDDKDK',
  'KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK',
  'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
  '............................................'
];

const WINDOW_PALETTES = {
  gold: {
    K: '#09070f',
    D: '#2a1f36',
    G: '#ffd770',
    S: '#c4832b',
    W: '#fff7d6'
  },
  dawn: {
    K: '#120a14',
    D: '#4a2e38',
    G: '#ffd485',
    S: '#e87846',
    W: '#fff9e6'
  }
};

export function drawJudgmentHallBackdrop(ctx, camX, time, variant = 'gold') {
  const varKey = variant === 'dawn' ? 'dawn' : 'gold';

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Pixel-stepped sky gradient bands
  const skyBands =
    varKey === 'dawn'
      ? ['#2c1b47', '#3f2654', '#5c365c', '#824b58', '#a85d50', '#c96f49']
      : ['#090714', '#0e0b1c', '#140f24', '#19132b', '#1f1732', '#241a38'];
  for (let i = 0; i < skyBands.length; i++) {
    ctx.fillStyle = skyBands[i];
    ctx.fillRect(0, i * 12, 640, 12);
  }

  // Back wall with subtle pixel brick masonry bands
  ctx.fillStyle = varKey === 'dawn' ? '#271e30' : '#1b1426';
  ctx.fillRect(0, 56, 640, 240);

  const brickOffset = -(Math.floor(camX) % 64);
  ctx.fillStyle = varKey === 'dawn' ? '#33263d' : '#241b33';
  for (let y = 76; y < 280; y += 24) {
    ctx.fillRect(0, y, 640, 2);
    const shift = ((y - 76) / 24) % 2 === 0 ? 0 : 32;
    for (let bx = brickOffset + shift - 64; bx < 680; bx += 64) {
      ctx.fillRect(bx, y, 2, 24);
    }
  }

  // Pixel-art cornice & baseboard trim with dentil blocks
  const trimLight = varKey === 'dawn' ? '#8c664e' : '#7a5d36';
  const trimDark = varKey === 'dawn' ? '#4a3228' : '#3d2c19';
  ctx.fillStyle = trimLight;
  ctx.fillRect(0, 56, 640, 6);
  ctx.fillRect(0, 286, 640, 6);
  ctx.fillStyle = trimDark;
  ctx.fillRect(0, 62, 640, 4);
  ctx.fillRect(0, 292, 640, 4);

  const dentilShift = -(Math.floor(camX) % 16);
  ctx.fillStyle = trimDark;
  for (let dx = dentilShift - 16; dx < 656; dx += 16) {
    ctx.fillRect(dx, 58, 6, 4);
  }

  // Pixel-tiled Checkered Floor
  const tileSize = 32;
  const tilePal = TILE_PALETTES[varKey];
  const lightSpr = drawPixelGrid(FLOOR_TILE_GRID, tilePal.light, 2, `jh-tile-l-${varKey}`);
  const darkSpr = drawPixelGrid(FLOOR_TILE_GRID, tilePal.dark, 2, `jh-tile-d-${varKey}`);

  const startWorldX = Math.floor(camX / tileSize) * tileSize;
  for (let wx = startWorldX; wx < camX + 680; wx += tileSize) {
    const colIdx = Math.floor(wx / tileSize);
    const sx = Math.round(wx - camX);
    for (let row = 0; row < 6; row++) {
      const isLight = (colIdx + row) % 2 === 0;
      const spr = isLight ? lightSpr : darkSpr;
      const sy = 296 + row * tileSize;
      if (spr) {
        ctx.drawImage(spr, sx, sy);
      }
    }
  }

  // Tall Pixel-Art Stained Glass Windows & Volumetric Sunbeams
  const winSpr = drawPixelGrid(WINDOW_GRID, WINDOW_PALETTES[varKey], 2, `jh-win-${varKey}`);
  const windowSpacing = 220;
  const firstWin = Math.floor((camX - 100) / windowSpacing) * windowSpacing + 140;

  for (let wx = firstWin; wx < camX + 760; wx += windowSpacing) {
    const sx = Math.round(wx - camX);
    if (winSpr) {
      ctx.drawImage(winSpr, sx - 44, 84);
    }

    // Crisp pixel-stepped diagonal sunbeam
    const beamAlpha = 0.14 + Math.sin(time * 1.1 + wx) * 0.02;
    ctx.save();
    ctx.fillStyle =
      varKey === 'dawn'
        ? `rgba(255, 210, 140, ${beamAlpha + 0.06})`
        : `rgba(255, 224, 130, ${beamAlpha})`;
    const beamH = 230;
    const stepH = 8;
    for (let by = 0; by < beamH; by += stepH) {
      const progress = by / beamH;
      const leftEdge = Math.round(sx - 38 + progress * 56);
      const width = Math.round(76 + progress * 52);
      ctx.fillRect(leftEdge, 250 + by, width, stepH);
    }
    ctx.restore();
  }

  ctx.restore();
}

// 24x120 Foreground Fluted Pillar (@ 2x = 48x480 stretched vertically)
const PILLAR_PAL = {
  K: '#06050a',
  D: '#0b0912',
  M: '#171224',
  H: '#2a203d',
  E: '#3d2e57'
};

const PILLAR_ROW_SHAFT = 'KDMMMDDDDHHMMMMDDDDMDDDK';
const PILLAR_ROW_BAND =  'KEEEEMMMMHHMMMMDDDDMMMDK';
const PILLAR_CAP_ROW =   'KKEEEEMMMHHMMMMDDDDMMDDK';

const PILLAR_SEGMENT_GRID = Array.from({ length: 120 }, (_, i) => {
  if (i < 4 || i > 115) return PILLAR_CAP_ROW;
  if (i === 4 || i === 5 || i === 114 || i === 115) return PILLAR_ROW_BAND;
  return PILLAR_ROW_SHAFT;
});

export function drawJudgmentHallForegroundPillars(ctx, camX) {
  const pillarSpr = drawPixelGrid(PILLAR_SEGMENT_GRID, PILLAR_PAL, 2, 'jh-fg-pillar');
  const pillarSpacing = 220;
  const firstPillar = Math.floor((camX - 100) / pillarSpacing) * pillarSpacing + 30;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 0.94;
  for (let wx = firstPillar; wx < camX + 760; wx += pillarSpacing) {
    const sx = Math.round(wx - camX * 1.15);
    if (pillarSpr) {
      ctx.drawImage(pillarSpr, sx - 24, 0, 48, 480);
    }
  }
  ctx.restore();
}

// ============================================================================
// 13. V2.0 EXPANSION: GASTER UNBOUND, DYNAMIC BATTLE BACKDROPS & NEW PROPS
// ============================================================================

const ECHO_FLOWER_GRID = [
  '....BBBB....',
  '..BBLLLLBB..',
  '.BLCCCCCCLB.',
  '.BLCWCCWCLB.',
  '..BCCCCCCB..',
  '...BBBBBB...',
  '.....GG.....',
  '....GGGG....',
  '...GG..GG...',
  '.....GG.....',
  '....GGGG....'
];

const ECHO_PAL = {
  B: '#1d4ed8',
  L: '#38bdf8',
  C: '#7dd3fc',
  W: '#e0f2fe',
  G: '#22c55e'
};

export function drawEchoFlower(ctx, x, y, time = 0, glowing = false) {
  const spr = drawPixelGrid(ECHO_FLOWER_GRID, ECHO_PAL, 2, 'prop-echo-flower');
  const bob = Math.round(Math.sin(time * 2.6 + x * 0.05) * 1.5);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (glowing) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.fillRect(Math.round(x - 16), Math.round(y - 26 + bob), 32, 24);
  }
  if (spr) {
    ctx.drawImage(spr, Math.round(x - 12), Math.round(y - 22 + bob));
  }
  ctx.restore();
}

export function drawVoidDoor(ctx, x, y, time = 0, unlocked = false) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const gx = Math.round(x - 24);
  const gy = Math.round(y - 78);
  const pulse = 0.5 + 0.5 * Math.sin(time * 3.5);
  // Subtle eerie aura behind the grey door
  ctx.fillStyle = unlocked
    ? `rgba(217, 70, 239, ${0.22 + pulse * 0.2})`
    : `rgba(148, 163, 184, ${0.14 + pulse * 0.12})`;
  ctx.fillRect(gx - 6, gy - 6, 60, 86);
  // Crisp grey door frame & panels (authentic Undertale mystery door vibe)
  ctx.fillStyle = '#090910';
  ctx.fillRect(gx - 2, gy - 2, 52, 82);
  ctx.fillStyle = unlocked ? '#c4b5fd' : '#9ca3af';
  ctx.fillRect(gx, gy, 48, 78);
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(gx + 6, gy + 6, 36, 26);
  ctx.fillRect(gx + 6, gy + 38, 36, 32);
  ctx.fillStyle = '#06060b';
  ctx.fillRect(gx + 10, gy + 10, 28, 18);
  ctx.fillRect(gx + 10, gy + 42, 28, 24);
  // Glowing palm hole crest & doorknob
  ctx.fillStyle = unlocked ? '#e879f9' : '#e5e7eb';
  ctx.fillRect(gx + 34, gy + 35, 4, 4);
  ctx.fillStyle = unlocked ? '#2ce8f5' : '#64748b';
  ctx.fillRect(gx + 21, gy + 16, 6, 8);
  ctx.restore();
}

export function drawSoulShrine(ctx, x, y, time = 0) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const sx = Math.round(x);
  const sy = Math.round(y);
  const float = Math.round(Math.sin(time * 3.2) * 3);
  ctx.fillStyle = '#07070c';
  ctx.fillRect(sx - 20, sy - 20, 40, 22);
  ctx.fillStyle = '#334155';
  ctx.fillRect(sx - 18, sy - 18, 36, 18);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(sx - 14, sy - 16, 28, 4);
  ctx.fillStyle = 'rgba(217, 70, 239, 0.25)';
  ctx.fillRect(sx - 16, sy - 46 + float, 32, 24);
  drawSoul(ctx, sx, sy - 34 + float, 'purple', { scale: 1.15, skin: 'void_prism', dashReady: true });
  ctx.restore();
}

// Dedicated Phase 5 Mystery Man 1-Bit Monochrome Palette & Matrices
const GASTER_UNBOUND_PAL = {
  K: '#000000',
  V: '#000000',
  P: '#ffffff',
  R: '#ffffff',
  C: '#ffffff',
  W: '#ffffff',
  S: '#ffffff'
};

// 24x22 Asymmetric Cracked Void Skull (at 3x = 72x66)
const GASTER_UNBOUND_SKULL_GRID = [
  '........KKKKKKKK........',
  '......KKWWWWWWWWKK......',
  '....KKWWWWWWWWWWWWKK....',
  '...KWWCWWWWWWWWWWCWWK...',
  '..KWWWCWWWSWWWWWWWWWWK..',
  '..KWWWWWWSSKWWKWWWWWWK..',
  '.KWWWWWWWWKWWWKWWWWWWWK.',
  '.KWWKWWKWWKWWKWWKWWKWWK.',
  '.KWWKKKKKKWWWWKKKKKKWWK.',
  '.KWWKCCKKKWWWWKKKRRKWWK.',
  '.KWWKCKKKWWKKWWKKRKKWWK.',
  '..KWWKKKWWWWWWWWKKKWWK..',
  '..KWWWSWWWKWWKWWWSWWWK..',
  '...KWWKWWWKWWKWWWKWWK...',
  '...KWWWWSSWWWWSSWWWWK...',
  '....KWWWKWWKKWWKWWWK....',
  '....KWWWKWWKKWWKWWWK....',
  '.....KWWWWWWWWWWWWK.....',
  '......KKWKWKKWKWKK......',
  '........KKKKKKKK........',
  '.........KKKKKK.........',
  '........................'
];

// 30x28 Flowing Void Cloak, Pauldrons & Void-Core Sternum (at 3x = 90x84)
const GASTER_UNBOUND_CLOAK_GRID = [
  '.........KKKKKKKKKKKK.........',
  '.......KKPPPPVVVVPPPPKK.......',
  '.....KKPPVVVVKKKKVVVVPPKK.....',
  '....KPPVVKKKRCCCCRKKKVVPPK....',
  '...KPVVKKKRRCCCCCCRRRKKVVPK...',
  '..KPVVKKRRRRCCCCCCRRRRKKVVPK..',
  '..KPVKKKRRRRWCCCCWRRRRKKKVPK..',
  '.KPVVKKKRRRRWWWWWRRRRRKKKVVPK.',
  '.KPVKKKVKKKRRRRRRRRKKKVKKKVPK.',
  '.KPVKKVVKKKPPCCCCPPKKKVVKKVPK.',
  'KPVVKKVVKPPPPCCCCPPPPKVVKVVPPK',
  'KPVKKVVVKPPVCCCCCCVPPKVVVKKVPK',
  'KPKKKVVVKPPVCWWWWCVPPKVVVKKKPK',
  '.K..KVVVKPPVVCCCCVVPPKVVVK..K.',
  '....KVVVKPPVVKKKKVVPPKVVVK....',
  '....KVVVKPPVVVKKVVVPPKVVVK....',
  '...KVVVKKPPVVVVVVVVPPKKVVVK...',
  '...KVVKKKPPVRVVVVRVPPKKKVVK...',
  '..KVVKKKKPPVVRRRRVVPPKKKKVVK..',
  '..KVK..KKPPVVVVVVVVPPKK..KVK..',
  '..KK...KPPVVKVVVVKVPPK...KK...',
  '.......KPVKK.KVVVK.KVPK.......',
  '......KKPKK..KVVVK..KKPKK.....',
  '......KK.....KVVK......KK.....',
  '.............KVK..............',
  '..............K...............',
  '..............................',
  '..............................'
];

export function drawGasterUnbound(ctx, cx, baseY, options = {}) {
  const {
    time = 0,
    flashAlpha = 0,
    hurtShake = 0
  } = options;

  const shakeX = hurtShake > 0 ? (Math.random() - 0.5) * hurtShake : 0;
  const glitchX = Math.sin(time * 23) > 0.95 ? (Math.sin(time * 47) > 0 ? 2 : -2) : 0;
  const x = Math.round(cx + shakeX + glitchX);
  const floatY = Math.round(Math.sin(time * 2.2) * 4);
  const y = Math.round(baseY + floatY);

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Classic 1-Bit Mystery Man Cloak & Cracked Skull
  const cloakSpr = drawPixelGrid(GASTER_UNBOUND_CLOAK_GRID, GASTER_UNBOUND_PAL, 3, 'gaster-u-cloak-ut1');
  const skullSpr = drawPixelGrid(GASTER_UNBOUND_SKULL_GRID, GASTER_UNBOUND_PAL, 3, 'gaster-u-skull-ut1');
  if (cloakSpr) {
    ctx.drawImage(cloakSpr, x - 45, y - 92);
  }
  const headHover = Math.round(Math.cos(time * 3.0) * 2);
  if (skullSpr) {
    ctx.drawImage(skullSpr, x - 36, y - 146 + headHover);
  }

  // Two crisp floating white hands with black holes
  const lSpr = drawPixelGrid(GASTER_HAND_LEFT, GASTER_PAL, 2, 'gaster-hand-l-ut1');
  const rSpr = drawPixelGrid(GASTER_HAND_RIGHT, GASTER_PAL, 2, 'gaster-hand-r-ut1');
  const lhY = Math.round(y - 74 + Math.sin(time * 2.8) * 5);
  const rhY = Math.round(y - 74 + Math.cos(time * 2.8) * 5);
  if (lSpr) ctx.drawImage(lSpr, x - 96, lhY, 36, 40);
  if (rSpr) ctx.drawImage(rSpr, x + 60, rhY, 36, 40);

  if (flashAlpha > 0) {
    const whitePal = makeWhiteSilhouettePalette(GASTER_UNBOUND_PAL);
    const wCloak = drawPixelGrid(GASTER_UNBOUND_CLOAK_GRID, whitePal, 3, 'gaster-u-wcloak-ut1');
    const wSkull = drawPixelGrid(GASTER_UNBOUND_SKULL_GRID, whitePal, 3, 'gaster-u-wskull-ut1');
    ctx.globalAlpha = Math.min(1, flashAlpha);
    if (wCloak) ctx.drawImage(wCloak, x - 45, y - 92);
    if (wSkull) ctx.drawImage(wSkull, x - 36, y - 146 + headHover);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

export function drawBattleBackdrop(ctx, options = {}) {
  const { width = 640, height = 480 } = options;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);
}
