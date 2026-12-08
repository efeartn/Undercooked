// 24 Redesigned Attack Patterns Across 5 Distinct Phases (Waving Bones, 180° Flips, Pendulums, Ricochets & Pulse Rings)

import { audio } from './audio.js';
import { drawBone, drawGasterBlaster, drawBoneWheel, drawSpear } from './sprites.js';

export const ATTACK_NAMES = [
  // Phase 1 (0..4)
  'openingBadTime',
  'blueStopSigns',
  'platformPeril',
  'blasterCarousel',
  'fourWaySlam',
  // Phase 2 (5..9)
  'sineBoneTunnel',
  'greenShieldBarrage',
  'boneWheelLab',
  'crimsonSawmill',
  'blackoutCuts',
  // Phase 3 (10..13)
  'yellowShooterCorridor',
  'shatterPrism',
  'gasterHandMatrix',
  'finalGambitAndSleep',
  // Phase 4 (14..18)
  'greenShieldStorm',
  'yellowBlasterBreakout',
  'abyssalClockwork',
  'gasterDualFinale',
  'voidSingularity',
  // Phase 5 / Cut Content Boss (19..23)
  'purpleWebWeave',
  'gasterRuneBarrage',
  'voidShatterCascade',
  'darkerYetDarker',
  'lastNightApocalypse'
];

export const ATTACK_META = [
  {
    id: 'openingBadTime',
    index: 0,
    title: 'First Verdict',
    phase: 1,
    soulMode: 'blue',
    stars: 3,
    desc: 'Telekinetic floor slam, fast bone corridor hops, and crossfire blasters.'
  },
  {
    id: 'blueStopSigns',
    index: 1,
    title: 'Drowning Bones',
    phase: 1,
    soulMode: 'blue',
    stars: 3,
    desc: 'Oppressive waving bone walls crossed by cyan and orange sweeps.'
  },
  {
    id: 'platformPeril',
    index: 2,
    title: 'Pendulum Gallows',
    phase: 1,
    soulMode: 'blue',
    stars: 4,
    desc: 'Narrow moving footholds beneath swinging bone pendulums and sniper fire.'
  },
  {
    id: 'blasterCarousel',
    index: 3,
    title: 'Blaster Pinwheel',
    phase: 1,
    soulMode: 'red',
    stars: 4,
    desc: 'Clockwise Gaster Blaster ring, ricochet shards, and closing pulses.'
  },
  {
    id: 'fourWaySlam',
    index: 4,
    title: 'Six-Wall Slam',
    phase: 1,
    soulMode: 'blue',
    stars: 4,
    desc: 'Six relentless wall slams as the arena walls crush inward.'
  },
  {
    id: 'sineBoneTunnel',
    index: 5,
    title: 'Broken Horizon',
    phase: 2,
    soulMode: 'red',
    stars: 4,
    desc: 'Sudden 180-degree world inversion inside a tight serrated bone corridor.'
  },
  {
    id: 'greenShieldBarrage',
    index: 6,
    title: 'Crimson Volleys',
    phase: 2,
    soulMode: 'green',
    stars: 4,
    desc: 'Accelerating spear rhythms with deceptive reverse-angle feints.'
  },
  {
    id: 'boneWheelLab',
    index: 7,
    title: 'Gale & Bonework',
    phase: 2,
    soulMode: 'red',
    stars: 4,
    desc: 'Heavy directional wind dragging you toward serrated spinning wheels.'
  },
  {
    id: 'crimsonSawmill',
    index: 8,
    title: 'Twin Scythes',
    phase: 2,
    soulMode: 'red',
    stars: 4,
    desc: 'Counter-swinging blades intersecting rapid expanding shockwaves.'
  },
  {
    id: 'blackoutCuts',
    index: 9,
    title: 'Lights Out',
    phase: 2,
    soulMode: 'red',
    stars: 5,
    desc: 'Sudden pitch-black cuts leaping straight into slams, waves, and lasers.'
  },
  {
    id: 'yellowShooterCorridor',
    index: 10,
    title: 'Shattered Sight',
    phase: 3,
    soulMode: 'yellow',
    stars: 5,
    desc: 'Blast through closing barricades inside an unstable, breathing vessel.'
  },
  {
    id: 'shatterPrism',
    index: 11,
    title: 'Inverted Judgment',
    phase: 3,
    soulMode: 'yellow',
    stars: 5,
    desc: 'Fight upside-down gravity and blind spots while under laser fire.'
  },
  {
    id: 'gasterHandMatrix',
    index: 12,
    title: 'Seized Vessel',
    phase: 3,
    soulMode: 'red',
    stars: 5,
    desc: 'Unseen hands wrench and tilt the battle box through bone tides.'
  },
  {
    id: 'finalGambitAndSleep',
    index: 13,
    title: 'Last Ounce',
    phase: 3,
    soulMode: 'blue',
    stars: 5,
    desc: 'Everything left thrown in silence... wait—did someone leave a Phase 4 on?'
  },
  {
    id: 'greenShieldStorm',
    index: 14,
    title: 'Crosswind Guard',
    phase: 4,
    soulMode: 'green',
    stars: 5,
    desc: 'Accelerating four-way shield defense with yellow turnabouts.'
  },
  {
    id: 'yellowBlasterBreakout',
    index: 15,
    title: 'Laser Ricochet',
    phase: 4,
    soulMode: 'yellow',
    stars: 5,
    desc: 'Crack armored blocks while bouncing shards cross diagonal lasers.'
  },
  {
    id: 'abyssalClockwork',
    index: 16,
    title: 'Flip-Flop Gravity',
    phase: 4,
    soulMode: 'blue',
    stars: 5,
    desc: 'Gravity slams interrupted by a smooth 180-degree camera flip.'
  },
  {
    id: 'gasterDualFinale',
    index: 17,
    title: 'Shift Change',
    phase: 4,
    soulMode: 'mixed',
    stars: 5,
    desc: 'Four clean SOUL batons: Red tide, Green guard, Yellow shot, Blue slam.'
  },
  {
    id: 'voidSingularity',
    index: 18,
    title: 'Pulse Collapse',
    phase: 4,
    soulMode: 'mixed',
    stars: 5,
    desc: 'Expanding pulse rings inside a shrinking wind-swept box.'
  },
  {
    id: 'purpleWebWeave',
    index: 19,
    title: 'Web Surf',
    phase: 5,
    soulMode: 'purple',
    stars: 5,
    desc: 'Three silk rails dodging rising vertical bone tides.'
  },
  {
    id: 'gasterRuneBarrage',
    index: 20,
    title: 'Inverted Pendulum',
    phase: 5,
    soulMode: 'purple+red',
    stars: 5,
    desc: '180-degree flipped silk rails with wide swinging pendulum arcs.'
  },
  {
    id: 'voidShatterCascade',
    index: 21,
    title: 'Conveyor Chaos',
    phase: 5,
    soulMode: 'mixed',
    stars: 5,
    desc: 'Sideways current pushing through targets, ricochets, and rails.'
  },
  {
    id: 'darkerYetDarker',
    index: 22,
    title: 'Total Inversion',
    phase: 5,
    soulMode: 'mixed',
    stars: 5,
    desc: 'Double screen flip, shifting box tilt, and pulse shockwaves.'
  },
  {
    id: 'lastNightApocalypse',
    index: 23,
    title: 'Still Undercooked',
    phase: 5,
    soulMode: 'mixed',
    stars: 5,
    desc: 'The whole kitchen drawer: tides, flips, pendulums, shields, and lasers.'
  }
];

const NOOP_API = {
  soul: { x: 320, y: 308, vx: 0, vy: 0, mode: 'red', shieldDir: 'up' },
  slamSoul() {},
  setSoulMode() {},
  setBoxOffset() {},
  setBoxSize() {},
  addScreenShake() {},
  enterClimaxSleep() {}
};

function distPointToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 0.0001) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function distPointToBox(px, py, x, y, w, h) {
  const cx = Math.max(x, Math.min(px, x + w));
  const cy = Math.max(y, Math.min(py, y + h));
  return Math.hypot(px - cx, py - cy);
}

function colorHitsSoul(color, moving) {
  if (color === 'green') return false;
  if (color === 'blue' || color === 'cyan') return moving;
  if (color === 'orange') return !moving;
  return true;
}

export function aimAngleTo(bx, by, tx, ty) {
  return Math.atan2(-(tx - bx), ty - by);
}

export class AttackRunner {
  constructor() {
    this.reset();
  }

  reset() {
    this.id = 'openingBadTime';
    this.turnIndex = 0;
    this.phase = 1;
    this.elapsed = 0;
    this.duration = 9.0;
    this.speedMult = 1.0;
    this.difficulty = 'hard';
    this.isHard = true;
    this.isNightmare = false;
    this.finished = false;

    this.targetBoxW = 190;
    this.targetBoxH = 170;
    this.initialSoulMode = 'red';
    this.currentSoulMode = 'red';
    this.initialGravity = 'down';
    this.boxOffsetX = 0;
    this.boxOffsetY = 0;
    this._boxMotionFn = null;
    this._boxSizeFn = null;
    this.boxAngle = 0;
    this._boxTiltFn = null;

    // New Mechanics State: 180-deg Arena Flip & Wind Current
    this.arenaFlip = 0;
    this.arenaFlipTarget = 0;
    this.flipDelayTimer = 0;
    this.flipPendingTarget = 0;
    this.flipBannerText = '';
    this.flipBannerTimer = 0;
    this.windX = 0;
    this.windY = 0;
    this._windFn = null;

    this.fourthWallText = '';
    this.fourthWallTimer = 0;
    this.gasterActive = false;

    this.bones = [];
    this.waveBones = [];
    this.pendulums = [];
    this.ricochets = [];
    this.pulseRings = [];
    this.crumbs = [];
    this.platforms = [];
    this.blasters = [];
    this.wheels = [];
    this.spears = [];
    this.destructibles = [];
    this.shots = [];
    this.warnings = [];
    this.scheduled = [];
    this.blackoutFlash = 0;
    this.grazeCooldown = 0;
    this.pendingGraze = 0;
    this.targetsBroken = 0;
    this.spawnGreenBonus = false;
    this.isClimaxTurn = false;
    this.climaxSleepReady = false;
  }

  start(attackId, options = {}) {
    this.reset();
    this.id = ATTACK_NAMES.includes(attackId) ? attackId : ATTACK_NAMES[0];
    this.phase = options.phase || 1;
    this.difficulty = options.difficulty || 'hard';
    this.isHard = this.difficulty === 'hard' || this.difficulty === 'nightmare';
    this.isNightmare = this.difficulty === 'nightmare';
    this.speedMult = options.speedMult || 1.0;
    this.spawnGreenBonus = Boolean(options.spawnGreenBonus);

    const builder = ATTACK_BUILDERS[this.id];
    if (builder) {
      builder(this, options);
    }

    // Burnt Pan Item Attack: soften opening hazards slightly & spawn healing crumbs
    if (Number.isFinite(options.itemOpeningDelay) && options.itemOpeningDelay > 0 && !this.isClimaxTurn) {
      const shift = Math.min(0.95, options.itemOpeningDelay);
      for (const ev of this.scheduled) {
        if (ev.time >= 0.25 && ev.time <= 1.6) {
          ev.time += shift * 0.55;
        }
      }
    }

    if (Number.isFinite(options.durationMult) && options.durationMult < 1 && !this.isClimaxTurn) {
      this.duration = Math.max(4.0, Number((this.duration * options.durationMult).toFixed(2)));
    }
    this.currentSoulMode = this.initialSoulMode;

    if (Number.isFinite(options.spawnPanCrumbs) && options.spawnPanCrumbs > 0 && !this.isClimaxTurn) {
      const count = Math.min(4, Math.floor(options.spawnPanCrumbs));
      for (let c = 0; c < count; c++) {
        this._at(0.9 + c * 1.9, (ctx, api) => {
          const cx = api?.soul?.x ? ctx.boxCenterX(options) : 320;
          const cy = ctx.boxCenterY(options);
          const dir = c % 2 === 0 ? 1 : -1;
          ctx.spawnCrumb({
            x: cx - dir * 56,
            y: cy + (c - 1) * 24,
            vx: dir * 68,
            vy: Math.cos(c * 2.1) * 32,
            heal: 5,
            life: 3.4
          });
        });
      }
    }

    if (this.spawnGreenBonus && this.id !== 'finalGambitAndSleep') {
      this._at(2.4, (ctx, api) => {
        if (ctx.initialSoulMode === 'green') {
          ctx.spawnSpear({
            dir: 'left',
            cx: api?.soul?.x ?? ctx.boxCenterX(options),
            cy: api?.soul?.y ?? ctx.boxCenterY(options),
            dist: 195,
            speed: 175,
            color: 'green'
          });
        } else {
          ctx.spawnBone({
            x: ctx.boxRight(options) + 20,
            y: ctx.boxBottom(options) - 56,
            w: 12,
            h: 36,
            vx: -145,
            vy: 0,
            color: 'green',
            orientation: 'vertical'
          });
        }
      });
    }
  }

  diffCharge(baseTime = 0.75) {
    const mult = this.isNightmare ? 0.80 : this.isHard ? 0.90 : 1.0;
    return Math.max(0.54, Number((baseTime * mult).toFixed(2)));
  }

  getWebLines(box) {
    const y = box?.y ?? 228;
    const h = box?.h ?? this.targetBoxH ?? 160;
    return [y + h * 0.24, y + h * 0.50, y + h * 0.76];
  }

  setBoxMotion(fn) {
    this._boxMotionFn = fn;
  }

  setBoxSize(fn) {
    this._boxSizeFn = fn;
  }

  setBoxTilt(fn) {
    this._boxTiltFn = fn;
  }

  setWind(fnOrX, y = 0) {
    if (typeof fnOrX === 'function') {
      this._windFn = fnOrX;
    } else {
      this._windFn = null;
      this.windX = Number(fnOrX) || 0;
      this.windY = Number(y) || 0;
    }
  }

  setArenaFlip(flipped, warningText = '') {
    const target = flipped ? Math.PI : 0;
    this.flipPendingTarget = target;
    this.flipDelayTimer = 0.36;
    this.flipBannerText = warningText || (flipped ? '▼ UPSIDE DOWN! ▼' : '▲ RIGHT SIDE UP ▲');
    this.flipBannerTimer = 1.65;
    audio.screenFlip?.();
  }

  setFourthWallMessage(text, duration = 2.4) {
    this.fourthWallText = String(text || '');
    this.fourthWallTimer = duration;
    audio.fourthWallGlitch?.();
  }

  boxCenterX(opts) {
    return opts.boxCX ?? 320;
  }

  boxCenterY(opts) {
    return opts.boxCY ?? 308;
  }

  boxLeft(opts) {
    return this.boxCenterX(opts) - this.targetBoxW / 2;
  }

  boxRight(opts) {
    return this.boxCenterX(opts) + this.targetBoxW / 2;
  }

  boxTop(opts) {
    return this.boxCenterY(opts) - this.targetBoxH / 2;
  }

  boxBottom(opts) {
    return this.boxCenterY(opts) + this.targetBoxH / 2;
  }

  _at(timeSec, fn) {
    this.scheduled.push({ time: timeSec, fn, fired: false });
  }

  spawnBone(cfg) {
    this.bones.push({
      x: cfg.x,
      y: cfg.y,
      w: cfg.w ?? 10,
      h: cfg.h ?? 40,
      vx: cfg.vx ?? 0,
      vy: cfg.vy ?? 0,
      color: cfg.color ?? 'white',
      orientation: cfg.orientation ?? 'vertical',
      life: cfg.life ?? 12,
      age: 0,
      waveAmp: cfg.waveAmp ?? 0,
      waveFreq: cfg.waveFreq ?? 0,
      baseY: cfg.y,
      collected: false
    });
  }

  spawnWaveBones(cfg) {
    this.waveBones.push({
      edge: cfg.edge ?? 'bottom', // bottom, top, left, right
      startOffset: cfg.startOffset ?? 6,
      count: cfg.count ?? 18,
      spacing: cfg.spacing ?? 14,
      thickness: cfg.thickness ?? 9,
      baseLen: cfg.baseLen ?? 34,
      amp: cfg.amp ?? 22,
      freq: cfg.freq ?? 3.4,
      waveSpeed: cfg.waveSpeed ?? 0.45,
      phaseOffset: cfg.phaseOffset ?? 0,
      driftSpeed: cfg.driftSpeed ?? 0,
      color: cfg.color ?? 'white',
      colorFn: cfg.colorFn ?? null,
      warnTime: cfg.warnTime ?? 0.30,
      fadeIn: cfg.fadeIn ?? 0.48,
      life: cfg.life ?? 4.2,
      age: 0
    });
  }

  _evalWaveRects(wb, box) {
    const easeIn = wb.fadeIn > 0 ? Math.min(1, wb.age / wb.fadeIn) : 1;
    const fadeOut = wb.life - wb.age < 0.25 ? Math.max(0, (wb.life - wb.age) / 0.25) : 1;
    const scale = easeIn * fadeOut;
    const rects = [];
    const bx = box?.x ?? 220;
    const by = box?.y ?? 220;
    const bw = box?.w ?? this.targetBoxW;
    const bh = box?.h ?? this.targetBoxH;

    for (let i = 0; i < wb.count; i++) {
      const wave = Math.sin(wb.age * wb.freq - i * wb.waveSpeed + wb.phaseOffset);
      const rawLen = Math.max(6, (wb.baseLen + wb.amp * wave) * scale);
      const clr = typeof wb.colorFn === 'function' ? wb.colorFn(i, wb.age) : wb.color;
      const drift = (wb.driftSpeed || 0) * wb.age;

      if (wb.edge === 'bottom' || wb.edge === 'top') {
        const x = bx + wb.startOffset + i * wb.spacing + drift;
        const w = wb.thickness;
        const h = rawLen;
        const y = wb.edge === 'bottom' ? by + bh - h : by;
        rects.push({ x, y, w, h, color: clr, orientation: 'vertical' });
      } else {
        const y = by + wb.startOffset + i * wb.spacing + drift;
        const h = wb.thickness;
        const w = rawLen;
        const x = wb.edge === 'right' ? bx + bw - w : bx;
        rects.push({ x, y, w, h, color: clr, orientation: 'horizontal' });
      }
    }
    return rects;
  }

  spawnPendulum(cfg) {
    this.pendulums.push({
      pivotX: cfg.pivotX ?? 320,
      pivotY: cfg.pivotY ?? 215,
      length: cfg.length ?? 112,
      maxAngle: cfg.maxAngle ?? 0.68,
      freq: cfg.freq ?? 2.7,
      phase: cfg.phase ?? 0,
      thickness: cfg.thickness ?? 5,
      bobRadius: cfg.bobRadius ?? 7.5,
      invert: Boolean(cfg.invert),
      color: cfg.color ?? 'white',
      warnTime: cfg.warnTime ?? 0.50,
      life: cfg.life ?? 5.5,
      age: 0
    });
  }

  _pendulumSegment(p) {
    const ang = Math.sin(p.age * p.freq + p.phase) * p.maxAngle;
    const dirSign = p.invert ? -1 : 1;
    const tipX = p.pivotX + Math.sin(ang) * p.length;
    const tipY = p.pivotY + Math.cos(ang) * p.length * dirSign;
    return { ax: p.pivotX, ay: p.pivotY, bx: tipX, by: tipY, active: p.age >= p.warnTime };
  }

  spawnRicochet(cfg) {
    this.ricochets.push({
      x: cfg.x,
      y: cfg.y,
      vx: cfg.vx ?? 155,
      vy: cfg.vy ?? 125,
      radius: cfg.radius ?? 6.5,
      bouncesLeft: cfg.bouncesLeft ?? 4,
      color: cfg.color ?? 'white',
      warnTime: cfg.warnTime ?? 0.22,
      life: cfg.life ?? 6.0,
      age: 0,
      bounceFlash: 0
    });
  }

  spawnPulseRing(cfg) {
    this.pulseRings.push({
      cx: cfg.cx ?? 320,
      cy: cfg.cy ?? 308,
      radius: cfg.radius ?? 14,
      maxRadius: cfg.maxRadius ?? 185,
      speed: cfg.speed ?? 90,
      thickness: cfg.thickness ?? 6,
      gapAngle: cfg.gapAngle ?? 0,
      gapWidth: cfg.gapWidth ?? 1.25,
      rotSpeed: cfg.rotSpeed ?? 0,
      warnTime: cfg.warnTime ?? 0.32,
      color: cfg.color ?? 'white',
      age: 0
    });
  }

  spawnCrumb(cfg) {
    this.crumbs.push({
      x: cfg.x,
      y: cfg.y,
      vx: cfg.vx ?? 0,
      vy: cfg.vy ?? 0,
      radius: cfg.radius ?? 6,
      heal: cfg.heal ?? 5,
      life: cfg.life ?? 4.0,
      age: 0
    });
  }

  spawnPlatform(cfg) {
    this.platforms.push({
      x: cfg.x,
      y: cfg.y,
      w: cfg.w ?? 60,
      h: cfg.h ?? 8,
      vx: cfg.vx ?? 0,
      vy: cfg.vy ?? 0,
      life: cfg.life ?? 12,
      age: 0,
      color: cfg.color ?? '#33e65a'
    });
  }

  spawnWarning(cfg) {
    this.warnings.push({
      x: cfg.x,
      y: cfg.y,
      w: cfg.w,
      h: cfg.h,
      timer: cfg.duration ?? 0.45,
      maxTimer: cfg.duration ?? 0.45,
      color: cfg.color ?? '#ff2a2a',
      label: cfg.label ?? '!'
    });
  }

  spawnBlaster(cfg) {
    const startX = cfg.startX ?? (cfg.x < 320 ? -60 : 700);
    const startY = cfg.startY ?? -60;
    this.blasters.push({
      x: startX,
      y: startY,
      targetX: cfg.x,
      targetY: cfg.y,
      angle: cfg.startAngle ?? cfg.angle ?? 0,
      targetAngle: cfg.angle ?? 0,
      scale: cfg.scale ?? 1.0,
      chargeTime: cfg.chargeTime ?? 0.55,
      fireTime: cfg.fireTime ?? 0.42,
      age: 0,
      jawOpen: 0,
      beamActive: false,
      beamHalfWidth: (cfg.scale ?? 1.0) * 14,
      chargedSfx: false,
      firedSfx: false,
      dead: false
    });
  }

  spawnWheel(cfg) {
    this.wheels.push({
      x: cfg.x,
      y: cfg.y,
      vx: cfg.vx ?? 0,
      vy: cfg.vy ?? 0,
      radius: cfg.radius ?? 26,
      angle: cfg.angle ?? 0,
      vAngle: cfg.vAngle ?? 2.4,
      spokes: cfg.spokes ?? 4,
      color: cfg.color ?? 'white',
      life: cfg.life ?? 10,
      age: 0,
      waveAmpX: cfg.waveAmpX ?? 0,
      waveFreqX: cfg.waveFreqX ?? 0,
      waveAmpY: cfg.waveAmpY ?? 0,
      waveFreqY: cfg.waveFreqY ?? 0,
      baseX: cfg.x,
      baseY: cfg.y
    });
  }

  spawnSpear(cfg) {
    const dir = cfg.dir ?? 'up';
    const speed = cfg.speed ?? 210;
    const dist = cfg.dist ?? 195;
    const cx = cfg.cx ?? 320;
    const cy = cfg.cy ?? 308;

    let x = cfg.x;
    let y = cfg.y;
    let vx = cfg.vx;
    let vy = cfg.vy;

    if (dir === 'up') {
      if (x === undefined) x = cx;
      if (y === undefined) y = cy - dist;
      if (vx === undefined) vx = 0;
      if (vy === undefined) vy = speed;
    } else if (dir === 'down') {
      if (x === undefined) x = cx;
      if (y === undefined) y = cy + dist;
      if (vx === undefined) vx = 0;
      if (vy === undefined) vy = -speed;
    } else if (dir === 'left') {
      if (x === undefined) x = cx - dist;
      if (y === undefined) y = cy;
      if (vx === undefined) vx = speed;
      if (vy === undefined) vy = 0;
    } else {
      if (x === undefined) x = cx + dist;
      if (y === undefined) y = cy;
      if (vx === undefined) vx = -speed;
      if (vy === undefined) vy = 0;
    }

    this.spears.push({
      x,
      y,
      vx,
      vy,
      dir,
      color: cfg.color ?? 'cyan',
      blocked: false,
      hit: false,
      speed,
      age: 0,
      life: cfg.life ?? 6
    });
  }

  spawnDestructible(cfg) {
    const hp = cfg.hp ?? 1;
    const w = cfg.w ?? 28;
    const h = cfg.h ?? 18;
    this.destructibles.push({
      x: cfg.x,
      y: cfg.y,
      w,
      h,
      vx: cfg.vx ?? 0,
      vy: cfg.vy ?? 0,
      hp,
      maxHp: cfg.maxHp ?? hp,
      color: cfg.color ?? 'yellow',
      life: cfg.life ?? 12,
      age: 0,
      flashTimer: 0,
      orientation: cfg.orientation ?? (w >= h ? 'horizontal' : 'vertical')
    });
  }

  spawnPlayerShot(x, y, charged = false) {
    this.shots.push({
      x,
      y,
      w: charged ? 14 : 4,
      h: charged ? 22 : 14,
      vy: charged ? -520 : -440,
      damage: charged ? 3 : 1,
      charged: Boolean(charged),
      pierce: charged ? 2 : 0,
      life: 1.4,
      age: 0
    });
    if (charged && audio.yellowChargeShot) {
      audio.yellowChargeShot();
    } else {
      audio.yellowShot();
    }
  }

  update(dt, battleApi) {
    const stepDt = dt * this.speedMult;
    this.elapsed += stepDt;
    const api = battleApi
      ? {
          soul: battleApi.soul ?? NOOP_API.soul,
          slamSoul: (dir) => {
            this.currentSoulMode = 'blue';
            battleApi.slamSoul?.(dir);
          },
          setSoulMode: (mode, gravity) => {
            this.currentSoulMode = mode;
            battleApi.setSoulMode?.(mode, gravity);
          },
          setBoxOffset: (ox, oy) => battleApi.setBoxOffset?.(ox, oy),
          setBoxSize: (w, h) => battleApi.setBoxSize?.(w, h),
          addScreenShake: (amount) => battleApi.addScreenShake?.(amount),
          enterClimaxSleep: () => battleApi.enterClimaxSleep?.()
        }
      : NOOP_API;

    if (this.blackoutFlash > 0) this.blackoutFlash = Math.max(0, this.blackoutFlash - dt);
    if (this.grazeCooldown > 0) this.grazeCooldown = Math.max(0, this.grazeCooldown - dt);
    if (this.fourthWallTimer > 0) this.fourthWallTimer = Math.max(0, this.fourthWallTimer - dt);
    if (this.flipBannerTimer > 0) this.flipBannerTimer = Math.max(0, this.flipBannerTimer - dt);

    // 180-deg Arena Flip Smooth Easing
    if (this.flipDelayTimer > 0) {
      this.flipDelayTimer -= stepDt;
      if (this.flipDelayTimer <= 0) {
        this.flipDelayTimer = 0;
        this.arenaFlipTarget = this.flipPendingTarget;
      }
    }
    const flipDiff = this.arenaFlipTarget - this.arenaFlip;
    if (Math.abs(flipDiff) > 0.002) {
      const step = Math.min(Math.abs(flipDiff), stepDt * 6.4);
      this.arenaFlip += Math.sign(flipDiff) * step;
    } else {
      this.arenaFlip = this.arenaFlipTarget;
    }

    // Wind Current update
    if (this._windFn) {
      const wv = this._windFn(this.elapsed, this.duration) || {};
      this.windX = Number(wv.x) || 0;
      this.windY = Number(wv.y) || 0;
    }

    // Dynamic Box Motion, Size Morphing & Tilting
    if (this._boxMotionFn) {
      const nextOffset = this._boxMotionFn(this.elapsed, this.duration);
      const nx = (nextOffset?.x ?? 0) || 0;
      const ny = (nextOffset?.y ?? 0) || 0;
      if (nx !== this.boxOffsetX || ny !== this.boxOffsetY) {
        this.boxOffsetX = nx;
        this.boxOffsetY = ny;
        battleApi?.setBoxOffset?.(this.boxOffsetX, this.boxOffsetY);
      }
    }
    if (this._boxSizeFn) {
      const sz = this._boxSizeFn(this.elapsed, this.duration) || {};
      const nw = Math.max(118, Math.round(sz.w ?? this.targetBoxW));
      const nh = Math.max(106, Math.round(sz.h ?? this.targetBoxH));
      if (nw !== this.targetBoxW || nh !== this.targetBoxH) {
        this.targetBoxW = nw;
        this.targetBoxH = nh;
        battleApi?.setBoxSize?.(nw, nh);
      }
    }
    if (this._boxTiltFn) {
      this.boxAngle = Number(this._boxTiltFn(this.elapsed, this.duration)) || 0;
    } else {
      this.boxAngle = 0;
    }

    // Trigger scheduled events
    for (const ev of this.scheduled) {
      if (!ev.fired && this.elapsed >= ev.time) {
        ev.fired = true;
        ev.fn(this, api);
      }
    }

    // Update warnings
    for (let i = this.warnings.length - 1; i >= 0; i--) {
      this.warnings[i].timer -= stepDt;
      if (this.warnings[i].timer <= 0) this.warnings.splice(i, 1);
    }

    // Update platforms
    for (let i = this.platforms.length - 1; i >= 0; i--) {
      const p = this.platforms[i];
      p.age += stepDt;
      p.x += p.vx * stepDt;
      p.y += p.vy * stepDt;
      if (p.age >= p.life || p.x + p.w < -120 || p.x > 760) {
        this.platforms.splice(i, 1);
      }
    }

    // Update bones
    for (let i = this.bones.length - 1; i >= 0; i--) {
      const b = this.bones[i];
      b.age += stepDt;
      b.x += b.vx * stepDt;
      if (b.waveAmp !== 0) {
        b.y = b.baseY + Math.sin(b.age * b.waveFreq) * b.waveAmp;
      } else {
        b.y += b.vy * stepDt;
      }
      if (b.collected || b.age >= b.life || b.x + b.w < -160 || b.x > 800 || b.y + b.h < -160 || b.y > 640) {
        this.bones.splice(i, 1);
      }
    }

    // Update Wave Bone arrays
    for (let i = this.waveBones.length - 1; i >= 0; i--) {
      const wb = this.waveBones[i];
      wb.age += stepDt;
      if (wb.age >= wb.life) this.waveBones.splice(i, 1);
    }

    // Update Pendulums
    for (let i = this.pendulums.length - 1; i >= 0; i--) {
      const p = this.pendulums[i];
      p.age += stepDt;
      if (p.age >= p.life) this.pendulums.splice(i, 1);
    }

    // Update Ricochets inside active Battle Box
    const liveBox = battleApi?.box ?? {
      x: 320 - this.targetBoxW / 2 + this.boxOffsetX,
      y: 308 - this.targetBoxH / 2 + this.boxOffsetY,
      w: this.targetBoxW,
      h: this.targetBoxH
    };
    for (let i = this.ricochets.length - 1; i >= 0; i--) {
      const rc = this.ricochets[i];
      rc.age += stepDt;
      if (rc.bounceFlash > 0) rc.bounceFlash = Math.max(0, rc.bounceFlash - dt);
      rc.x += rc.vx * stepDt;
      rc.y += rc.vy * stepDt;
      if (rc.bouncesLeft > 0) {
        const minX = liveBox.x + rc.radius + 3;
        const maxX = liveBox.x + liveBox.w - rc.radius - 3;
        const minY = liveBox.y + rc.radius + 3;
        const maxY = liveBox.y + liveBox.h - rc.radius - 3;
        if (rc.x <= minX && rc.vx < 0) {
          rc.x = minX;
          rc.vx = Math.abs(rc.vx);
          rc.bouncesLeft -= 1;
          rc.bounceFlash = 0.14;
        } else if (rc.x >= maxX && rc.vx > 0) {
          rc.x = maxX;
          rc.vx = -Math.abs(rc.vx);
          rc.bouncesLeft -= 1;
          rc.bounceFlash = 0.14;
        }
        if (rc.y <= minY && rc.vy < 0) {
          rc.y = minY;
          rc.vy = Math.abs(rc.vy);
          rc.bouncesLeft -= 1;
          rc.bounceFlash = 0.14;
        } else if (rc.y >= maxY && rc.vy > 0) {
          rc.y = maxY;
          rc.vy = -Math.abs(rc.vy);
          rc.bouncesLeft -= 1;
          rc.bounceFlash = 0.14;
        }
      }
      if (rc.age >= rc.life || rc.x < -120 || rc.x > 760 || rc.y < -120 || rc.y > 600) {
        this.ricochets.splice(i, 1);
      }
    }

    // Update Pulse Rings
    for (let i = this.pulseRings.length - 1; i >= 0; i--) {
      const pr = this.pulseRings[i];
      pr.age += stepDt;
      if (pr.age >= (pr.warnTime ?? 0.32)) {
        pr.radius += pr.speed * stepDt;
        pr.gapAngle += pr.rotSpeed * stepDt;
      }
      if (pr.radius >= pr.maxRadius) {
        this.pulseRings.splice(i, 1);
      }
    }

    // Update Heal Crumbs
    for (let i = this.crumbs.length - 1; i >= 0; i--) {
      const cr = this.crumbs[i];
      cr.age += stepDt;
      cr.x += cr.vx * stepDt;
      cr.y += cr.vy * stepDt;
      if (cr.x < liveBox.x + 10 || cr.x > liveBox.x + liveBox.w - 10) cr.vx *= -1;
      if (cr.y < liveBox.y + 10 || cr.y > liveBox.y + liveBox.h - 10) cr.vy *= -1;
      if (cr.age >= cr.life) this.crumbs.splice(i, 1);
    }

    // Update rotating bone wheels
    for (let i = this.wheels.length - 1; i >= 0; i--) {
      const w = this.wheels[i];
      w.age += stepDt;
      w.angle += w.vAngle * stepDt;
      w.baseX += w.vx * stepDt;
      w.baseY += w.vy * stepDt;
      w.x = w.baseX + (w.waveAmpX ? Math.sin(w.age * w.waveFreqX) * w.waveAmpX : 0);
      w.y = w.baseY + (w.waveAmpY ? Math.sin(w.age * w.waveFreqY) * w.waveAmpY : 0);
      if (w.age >= w.life || w.x + w.radius < -160 || w.x - w.radius > 800 || w.y + w.radius < -160 || w.y - w.radius > 640) {
        this.wheels.splice(i, 1);
      }
    }

    // Update spears
    for (let i = this.spears.length - 1; i >= 0; i--) {
      const sp = this.spears[i];
      sp.age += stepDt;
      sp.x += sp.vx * stepDt;
      sp.y += sp.vy * stepDt;
      if (sp.blocked || sp.hit || sp.age >= sp.life || sp.x < -120 || sp.x > 760 || sp.y < -120 || sp.y > 600) {
        this.spears.splice(i, 1);
      }
    }

    // Update destructible yellow targets
    for (let i = this.destructibles.length - 1; i >= 0; i--) {
      const d = this.destructibles[i];
      d.age += stepDt;
      d.x += d.vx * stepDt;
      d.y += d.vy * stepDt;
      if (d.flashTimer > 0) d.flashTimer = Math.max(0, d.flashTimer - dt);
      if (d.age >= d.life || d.x + d.w < -160 || d.x > 800 || d.y + d.h < -160 || d.y > 640) {
        this.destructibles.splice(i, 1);
      }
    }

    // Update Yellow shots
    for (let si = this.shots.length - 1; si >= 0; si--) {
      const sh = this.shots[si];
      sh.age += stepDt;
      sh.y += sh.vy * stepDt;

      const halfW = (sh.w || 4) / 2 + 3;
      const halfH = (sh.h || 14) / 2 + 1;
      let consumed = false;
      for (let di = this.destructibles.length - 1; di >= 0; di--) {
        const d = this.destructibles[di];
        const hitTarget =
          sh.x + halfW > d.x &&
          sh.x - halfW < d.x + d.w &&
          sh.y + halfH > d.y &&
          sh.y - halfH < d.y + d.h;
        if (!hitTarget) continue;

        consumed = true;
        d.hp -= sh.damage || 1;
        d.flashTimer = 0.08;
        if (d.hp <= 0) {
          this.destructibles.splice(di, 1);
          this.targetsBroken += 1;
          audio.targetBreak();
          this.pendingGraze += 1;
          if (sh.pierce > 0) {
            sh.pierce -= 1;
            consumed = false;
          }
        } else {
          audio.graze();
        }
        if (consumed) break;
      }

      if (!consumed && sh.charged) {
        for (let bi = this.bones.length - 1; bi >= 0; bi--) {
          const b = this.bones[bi];
          if (b.collected || b.color === 'green' || b.w * b.h > 420) continue;
          const hitBone =
            sh.x + halfW > b.x &&
            sh.x - halfW < b.x + b.w &&
            sh.y + halfH > b.y &&
            sh.y - halfH < b.y + b.h;
          if (!hitBone) continue;
          this.bones.splice(bi, 1);
          audio.targetBreak();
          this.pendingGraze += 1;
          if (sh.pierce > 0) {
            sh.pierce -= 1;
          } else {
            consumed = true;
            break;
          }
        }
      }

      if (consumed || sh.age >= sh.life || sh.y < -40) {
        this.shots.splice(si, 1);
      }
    }

    // Update Blasters
    for (let i = this.blasters.length - 1; i >= 0; i--) {
      const gb = this.blasters[i];
      gb.age += stepDt;
      const arriveT = Math.min(1, gb.age / 0.28);
      const ease = 1 - Math.pow(1 - arriveT, 3);
      gb.x = gb.x + (gb.targetX - gb.x) * Math.min(1, stepDt * 14);
      gb.y = gb.y + (gb.targetY - gb.y) * Math.min(1, stepDt * 14);

      let diff = gb.targetAngle - gb.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      gb.angle += diff * Math.min(1, stepDt * 12);

      if (!gb.chargedSfx && gb.age >= 0.08) {
        gb.chargedSfx = true;
        audio.blasterCharge();
      }

      if (gb.age < gb.chargeTime) {
        gb.jawOpen = ease * 0.35 + (gb.age / gb.chargeTime) * 0.25;
        gb.beamActive = false;
      } else if (gb.age < gb.chargeTime + gb.fireTime) {
        gb.jawOpen = 1.0;
        gb.beamActive = true;
        if (!gb.firedSfx) {
          gb.firedSfx = true;
          audio.blasterFire();
          battleApi?.addScreenShake?.(7);
        }
        const bxDir = -Math.sin(gb.angle);
        const byDir = Math.cos(gb.angle);
        gb.x -= bxDir * 35 * stepDt;
        gb.y -= byDir * 35 * stepDt;
        gb.targetX = gb.x;
        gb.targetY = gb.y;
      } else {
        gb.beamActive = false;
        gb.jawOpen = Math.max(0, gb.jawOpen - stepDt * 4);
        const bxDir = -Math.sin(gb.angle);
        const byDir = Math.cos(gb.angle);
        gb.x -= bxDir * 420 * stepDt;
        gb.y -= byDir * 420 * stepDt;
        gb.targetX = gb.x;
        gb.targetY = gb.y;
        if (gb.age > gb.chargeTime + gb.fireTime + 0.45) {
          this.blasters.splice(i, 1);
        }
      }
    }

    if (!this.isClimaxTurn && this.elapsed >= this.duration) {
      if (this.boxOffsetX !== 0 || this.boxOffsetY !== 0) {
        this.boxOffsetX = 0;
        this.boxOffsetY = 0;
        battleApi?.setBoxOffset?.(0, 0);
      }
      this.windX = 0;
      this.windY = 0;
      this.arenaFlip = 0;
      this.arenaFlipTarget = 0;
      this.boxAngle = 0;
      this.finished = true;
    }
  }

  checkCollisions(soul, box) {
    const r = 5.2;
    const sx = soul.x;
    const sy = soul.y;
    const speed = Math.hypot(soul.vx ?? 0, soul.vy ?? 0);
    const moving = speed > 18 || Boolean(soul.inputMoving);

    let hit = false;
    let healed = 0;
    let grazed = this.pendingGraze;
    this.pendingGraze = 0;
    let blocked = 0;
    let nearHazard = false;

    // 1. Standard Bones
    for (const b of this.bones) {
      if (b.collected) continue;
      const dist = distPointToBox(sx, sy, b.x, b.y, b.w, b.h);
      if (b.color !== 'green' && dist <= 20) nearHazard = true;
      if (dist >= r) continue;
      if (b.color === 'green') {
        b.collected = true;
        healed += 4;
      } else if (colorHitsSoul(b.color, moving)) {
        hit = true;
      }
    }

    // 2. Waving Bones
    for (const wb of this.waveBones) {
      if ((wb.warnTime ?? 0.30) > 0 && wb.age < (wb.warnTime ?? 0.30)) continue;
      const rects = this._evalWaveRects(wb, box);
      for (const rect of rects) {
        const dist = distPointToBox(sx, sy, rect.x, rect.y, rect.w, rect.h);
        if (rect.color !== 'green' && dist <= 18) nearHazard = true;
        if (dist < r && colorHitsSoul(rect.color, moving)) {
          hit = true;
        }
      }
    }

    // 3. Swinging Pendulums
    for (const p of this.pendulums) {
      const seg = this._pendulumSegment(p);
      if (!seg.active) continue;
      const rodDist = distPointToSegment(sx, sy, seg.ax, seg.ay, seg.bx, seg.by) - p.thickness * 0.5;
      const tipDist = Math.hypot(sx - seg.bx, sy - seg.by) - p.bobRadius;
      const dist = Math.min(rodDist, tipDist);
      if (dist <= 18) nearHazard = true;
      if (dist < r && colorHitsSoul(p.color, moving)) hit = true;
    }

    // 4. Bouncing Ricochets
    for (const rc of this.ricochets) {
      if (rc.age < rc.warnTime) continue;
      const dist = Math.hypot(sx - rc.x, sy - rc.y) - rc.radius;
      if (dist <= 18) nearHazard = true;
      if (dist < r && colorHitsSoul(rc.color, moving)) hit = true;
    }

    // 5. Expanding Pulse Rings
    for (const pr of this.pulseRings) {
      if ((pr.warnTime ?? 0.32) > 0 && pr.age < (pr.warnTime ?? 0.32)) continue;
      const centerDist = Math.hypot(sx - pr.cx, sy - pr.cy);
      const radialDist = Math.abs(centerDist - pr.radius) - pr.thickness * 0.5;
      if (radialDist > 20) continue;
      const ang = Math.atan2(sy - pr.cy, sx - pr.cx);
      const diff = Math.abs(Math.atan2(Math.sin(ang - pr.gapAngle), Math.cos(ang - pr.gapAngle)));
      const inGap = diff <= pr.gapWidth * 0.5;
      if (!inGap && radialDist <= 18) nearHazard = true;
      if (!inGap && radialDist < r && colorHitsSoul(pr.color, moving)) {
        hit = true;
      }
    }

    // 6. Heal Crumbs (from Burnt Pan)
    for (let i = this.crumbs.length - 1; i >= 0; i--) {
      const cr = this.crumbs[i];
      if (Math.hypot(sx - cr.x, sy - cr.y) < cr.radius + r + 2) {
        healed += cr.heal;
        this.crumbs.splice(i, 1);
      }
    }

    // 7. Blaster Beams
    for (const gb of this.blasters) {
      if (!gb.beamActive) continue;
      const dirX = -Math.sin(gb.angle);
      const dirY = Math.cos(gb.angle);
      const ox = gb.x + dirX * 12;
      const oy = gb.y + dirY * 12;
      const dx = sx - ox;
      const dy = sy - oy;
      const proj = dx * dirX + dy * dirY;
      if (proj >= -10 && proj <= 900) {
        const perp = Math.abs(dx * -dirY + dy * dirX);
        if (perp < gb.beamHalfWidth + 20) nearHazard = true;
        if (proj >= 0 && perp < gb.beamHalfWidth + r - 2) hit = true;
      }
    }

    // 8. Bone Wheels
    for (const w of this.wheels) {
      const centerDist = Math.hypot(sx - w.x, sy - w.y);
      if (centerDist > w.radius + 22) continue;
      let minDist = centerDist - 5;
      for (let k = 0; k < w.spokes; k++) {
        const theta = w.angle + (k * Math.PI * 2) / w.spokes;
        const tipX = w.x + Math.cos(theta) * w.radius;
        const tipY = w.y + Math.sin(theta) * w.radius;
        const segDist = distPointToSegment(sx, sy, w.x, w.y, tipX, tipY) - 2.6;
        if (segDist < minDist) minDist = segDist;
      }
      if (w.color !== 'green' && minDist <= 20) nearHazard = true;
      if (minDist < r && colorHitsSoul(w.color, moving)) hit = true;
    }

    // 9. Green Shield Spears
    for (const sp of this.spears) {
      if (sp.blocked || sp.hit) continue;
      const dist = Math.hypot(sp.x - sx, sp.y - sy);
      if (soul.mode === 'green' && !soul.shieldLockedOut && sp.dir === soul.shieldDir && dist <= 32) {
        sp.blocked = true;
        blocked += 1;
        audio.shieldBlock();
        if (sp.color === 'green') healed += 4;
        continue;
      }
      if (dist <= 11) {
        sp.hit = true;
        hit = true;
      }
    }

    // 10. Destructible targets
    for (const d of this.destructibles) {
      const dist = distPointToBox(sx, sy, d.x, d.y, d.w, d.h);
      if (dist <= 20) nearHazard = true;
      if (dist < r) hit = true;
    }

    // 11. Grazing reward (shaves dash cooldown & boosts Style!)
    if (!hit && nearHazard && this.grazeCooldown <= 0) {
      grazed += 1;
      this.grazeCooldown = 0.16;
      audio.graze();
    }

    return { hit, healed, grazed, blocked };
  }

  renderInsideBox(ctx, box) {
    // Wind Streaks inside box
    if (Math.hypot(this.windX, this.windY) > 6) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(box.x + 2, box.y + 2, box.w - 4, box.h - 4);
      ctx.clip();
      const speed = Math.hypot(this.windX, this.windY);
      const ux = this.windX / speed;
      const uy = this.windY / speed;
      ctx.strokeStyle = 'rgba(44, 232, 245, 0.24)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) {
        const rx = ((box.x + 20 + i * 37 + this.elapsed * this.windX * 1.6) % box.w + box.w) % box.w + box.x;
        const ry = ((box.y + 18 + i * 29 + this.elapsed * this.windY * 1.6) % box.h + box.h) % box.h + box.y;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - ux * 16, ry - uy * 16);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Warnings inside the box
    for (const w of this.warnings) {
      const blink = Math.floor(w.timer * 18) % 2 === 0;
      ctx.save();
      ctx.fillStyle = blink ? 'rgba(255, 35, 35, 0.35)' : 'rgba(255, 220, 40, 0.25)';
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeStyle = blink ? '#ff2a2a' : '#ffef3f';
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x, w.y, w.w, w.h);
      if (w.label) {
        ctx.fillStyle = blink ? '#ff2a2a' : '#ffffff';
        ctx.font = 'bold 14px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(w.label, w.x + w.w / 2, w.y + w.h / 2);
      }
      ctx.restore();
    }

    // Platforms
    for (const p of this.platforms) {
      ctx.save();
      ctx.fillStyle = '#1b5e2e';
      ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.round(p.w), Math.round(p.h));
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.round(p.w), 3);
      ctx.restore();
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x + 2, box.y + 2, box.w - 4, box.h - 4);
    ctx.clip();

    // Purple 3-line silk web rails
    if (this.currentSoulMode === 'purple' || box.webActive) {
      const rails = this.getWebLines(box);
      const pulse = 0.65 + 0.35 * Math.sin(this.elapsed * 9);
      for (const ry of rails) {
        const yInt = Math.round(ry);
        ctx.fillStyle = `rgba(217, 70, 239, ${0.32 * pulse})`;
        ctx.fillRect(Math.round(box.x + 3), yInt - 2, Math.round(box.w - 6), 5);
        ctx.fillStyle = '#e879f9';
        ctx.fillRect(Math.round(box.x + 3), yInt - 1, Math.round(box.w - 6), 2);
        ctx.fillStyle = '#fae8ff';
        ctx.fillRect(Math.round(box.x + 5), yInt - 2, 4, 4);
        ctx.fillRect(Math.round(box.x + box.w - 9), yInt - 2, 4, 4);
      }
    }

    // Waving Bones
    for (const wb of this.waveBones) {
      const rects = this._evalWaveRects(wb, box);
      const isTelegraph = (wb.warnTime ?? 0.30) > 0 && wb.age < (wb.warnTime ?? 0.30);
      if (isTelegraph) {
        ctx.save();
        ctx.globalAlpha = 0.42;
      }
      for (const rect of rects) {
        drawBone(ctx, rect.x, rect.y, rect.w, rect.h, rect.color, rect.orientation);
      }
      if (isTelegraph) ctx.restore();
    }

    // Standard Bones
    for (const b of this.bones) {
      if (!b.collected) {
        drawBone(ctx, b.x, b.y, b.w, b.h, b.color, b.orientation);
      }
    }

    // Expanding Pulse Rings
    for (const pr of this.pulseRings) {
      const col =
        pr.color === 'cyan'
          ? '#2ce8f5'
          : pr.color === 'orange'
            ? '#ffa024'
            : pr.color === 'blue'
              ? '#3b82f6'
              : '#ffffff';
      const startA = pr.gapAngle + pr.gapWidth * 0.5;
      const endA = pr.gapAngle + Math.PI * 2 - pr.gapWidth * 0.5;
      const isTele = (pr.warnTime ?? 0.32) > 0 && pr.age < (pr.warnTime ?? 0.32);
      ctx.save();
      if (isTele) {
        ctx.globalAlpha = 0.44;
        ctx.setLineDash([4, 4]);
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = pr.thickness;
      ctx.beginPath();
      ctx.arc(pr.cx, pr.cy, Math.max(2, pr.radius), startA, endA);
      ctx.stroke();
      ctx.setLineDash([]);
      // Crisp bright gap gate ticks
      ctx.fillStyle = '#ffef3f';
      for (const ga of [startA, endA]) {
        ctx.fillRect(
          Math.round(pr.cx + Math.cos(ga) * pr.radius - 3),
          Math.round(pr.cy + Math.sin(ga) * pr.radius - 3),
          6,
          6
        );
      }
      ctx.restore();
    }

    // Swinging Pendulums
    for (const p of this.pendulums) {
      const seg = this._pendulumSegment(p);
      ctx.save();
      if (!seg.active) {
        ctx.globalAlpha = 0.42;
        ctx.setLineDash([4, 4]);
      }
      ctx.strokeStyle = p.color === 'orange' ? '#ffa024' : p.color === 'blue' ? '#38bdf8' : '#e2e8f0';
      ctx.lineWidth = p.thickness;
      ctx.beginPath();
      ctx.moveTo(seg.ax, seg.ay);
      ctx.lineTo(seg.bx, seg.by);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(seg.bx, seg.by, p.bobRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#07070c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Ricocheting Diamond Shards
    for (const rc of this.ricochets) {
      const r = rc.radius;
      const clr =
        rc.bounceFlash > 0
          ? '#ffef3f'
          : rc.color === 'orange'
            ? '#ffa024'
            : rc.color === 'blue'
              ? '#38bdf8'
              : '#ffffff';
      ctx.save();
      if (rc.age < rc.warnTime) ctx.globalAlpha = 0.45;
      ctx.fillStyle = clr;
      ctx.beginPath();
      ctx.moveTo(rc.x, rc.y - r);
      ctx.lineTo(rc.x + r, rc.y);
      ctx.lineTo(rc.x, rc.y + r);
      ctx.lineTo(rc.x - r, rc.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#07070c';
      ctx.fillRect(Math.round(rc.x - 2), Math.round(rc.y - 2), 4, 4);
      ctx.restore();
    }

    // Heal Crumbs
    for (const cr of this.crumbs) {
      ctx.save();
      const pulse = 1 + Math.sin(this.elapsed * 10 + cr.x) * 0.15;
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(Math.round(cr.x - 5 * pulse), Math.round(cr.y - 5 * pulse), Math.round(10 * pulse), Math.round(10 * pulse));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(cr.x - 2), Math.round(cr.y - 2), 4, 4);
      ctx.restore();
    }

    // Wheels
    for (const w of this.wheels) {
      drawBoneWheel(ctx, w.x, w.y, w.radius, w.angle, w.spokes, w.color);
    }

    // Destructible yellow targets
    for (const d of this.destructibles) {
      const tint = d.flashTimer > 0 ? 'white' : (d.color || 'yellow');
      drawBone(ctx, d.x, d.y, d.w, d.h, tint, d.orientation);
      if (d.hp < d.maxHp || d.maxHp > 1) {
        ctx.save();
        ctx.strokeStyle = '#1a1200';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(d.x + d.w * 0.35, d.y + 2);
        ctx.lineTo(d.x + d.w * 0.5, d.y + d.h * 0.55);
        ctx.lineTo(d.x + d.w * 0.65, d.y + d.h - 2);
        ctx.stroke();
        if (d.maxHp > 1) {
          ctx.fillStyle = '#fff55a';
          ctx.font = 'bold 8px "Press Start 2P", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(d.hp), d.x + d.w / 2, d.y + d.h / 2);
        }
        ctx.restore();
      }
    }

    // Player Yellow Shots
    for (const sh of this.shots) {
      ctx.save();
      if (sh.charged) {
        ctx.fillStyle = '#ffef3f';
        ctx.fillRect(Math.round(sh.x - 7), Math.round(sh.y - 11), 14, 22);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(sh.x - 4), Math.round(sh.y - 8), 8, 16);
      } else {
        ctx.fillStyle = '#fff55a';
        ctx.fillRect(Math.round(sh.x - 2), Math.round(sh.y - 7), 4, 14);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(sh.x - 1), Math.round(sh.y - 5), 2, 10);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  renderOverlay(ctx) {
    for (const sp of this.spears) {
      if (!sp.blocked && !sp.hit) {
        drawSpear(ctx, sp.x, sp.y, sp.dir, sp.color);
      }
    }

    for (const gb of this.blasters) {
      const chargeRatio = gb.beamActive ? 1 : Math.min(1, gb.age / gb.chargeTime);
      drawGasterBlaster(ctx, gb.x, gb.y, gb.angle, gb.scale, gb.jawOpen, chargeRatio, gb.beamActive, 850);
    }

    if (this.fourthWallTimer > 0 && this.fourthWallText) {
      const jitterX = Math.floor(Math.sin(this.elapsed * 32) * 1.5);
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.fourthWallTimer * 1.4);
      ctx.fillStyle = 'rgba(18, 8, 28, 0.9)';
      ctx.fillRect(190 + jitterX, 46, 304, 20);
      ctx.strokeStyle = Math.floor(this.elapsed * 14) % 2 === 0 ? '#c084fc' : '#ffef3f';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(190 + jitterX, 46, 304, 20);
      ctx.fillStyle = '#f3e8ff';
      ctx.font = '7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.fourthWallText, 342 + jitterX, 59);
      ctx.restore();
    }

    if (this.blackoutFlash > 0) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 640, 480);
    }
  }
}

// --- Shared Pattern Helpers ---

function scheduleSpearVolley(a, opts, entries) {
  for (const e of entries) {
    a._at(e.t, (_, api) => {
      a.spawnSpear({
        dir: e.dir,
        cx: api?.soul?.x ?? a.boxCenterX(opts),
        cy: api?.soul?.y ?? a.boxCenterY(opts),
        dist: e.dist ?? 200,
        speed: e.speed ?? 210,
        color: e.color ?? 'cyan'
      });
    });
  }
}

function scheduleCrackedRow(a, opts, timeSec, cfg = {}) {
  const L = a.boxLeft(opts);
  const T = a.boxTop(opts);
  const count = cfg.count ?? 6;
  const gap = cfg.gap ?? 3;
  const startX = cfg.startX ?? L + 6;
  const spanW = cfg.spanW ?? a.targetBoxW - 12;
  const blockW = Math.floor((spanW - gap * (count - 1)) / count);
  const blockH = cfg.h ?? 18;
  const vy = cfg.vy ?? 72;
  const y = cfg.y ?? T + 4;

  a._at(timeSec, () => {
    for (let i = 0; i < count; i++) {
      const hp = typeof cfg.hpFn === 'function' ? cfg.hpFn(i) : (cfg.hp ?? 1);
      a.spawnDestructible({
        x: startX + i * (blockW + gap),
        y,
        w: blockW,
        h: blockH,
        vx: 0,
        vy,
        hp,
        color: cfg.color ?? 'yellow',
        life: cfg.life ?? 6
      });
    }
  });
}

// --- 24 DISTINCT ATTACK PATTERNS ---

const ATTACK_BUILDERS = {
  // 0. Phase 1: Opening Act (Slam -> Bone Hop Wave -> Twin + Cross Blasters)
  openingBadTime(a, opts) {
    a.targetBoxW = 240;
    a.targetBoxH = 166;
    a.initialSoulMode = 'blue';
    a.initialGravity = 'down';
    a.duration = 10.2;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const B = a.boxBottom(opts);
    const CX = a.boxCenterX(opts);
    const CY = a.boxCenterY(opts);
    const ch = a.diffCharge.bind(a);

    a._at(0.12, (_, api) => {
      api.slamSoul('down');
      a.spawnWarning({ x: L + 4, y: B - 30, w: a.targetBoxW - 8, h: 26, duration: 0.54, label: '!' });
    });
    a._at(0.68, () => {
      for (let bx = L + 6; bx < R - 10; bx += 13) {
        a.spawnBone({ x: bx, y: B - 26, w: 9, h: 26, life: 0.28 });
      }
    });

    // Swift floor-to-ceiling bone corridor hops
    a._at(1.35, (_, api) => {
      api.setSoulMode('red');
      a.spawnWaveBones({
        edge: 'bottom',
        startOffset: 6,
        count: 17,
        spacing: 13.5,
        baseLen: 50,
        amp: 28,
        freq: 3.7,
        waveSpeed: 0.56,
        color: 'white',
        life: 3.9
      });
      a.spawnBone({ x: R + 12, y: T + 6, w: 11, h: a.targetBoxH - 12, vx: -175, color: 'blue' });
    });

    a._at(5.35, (_, api) => {
      a.spawnBlaster({ startX: CX - 270, startY: CY - 220, x: CX - 165, y: CY - 140, angle: aimAngleTo(CX - 165, CY - 140, api.soul.x, api.soul.y), chargeTime: ch(0.68), fireTime: 0.42 });
      a.spawnBlaster({ startX: CX + 270, startY: CY - 220, x: CX + 165, y: CY - 140, angle: aimAngleTo(CX + 165, CY - 140, api.soul.x, api.soul.y), chargeTime: ch(0.68), fireTime: 0.42 });
    });
    a._at(6.65, () => {
      a.spawnBlaster({ startX: CX - 260, startY: CY + 210, x: CX - 165, y: CY + 135, angle: aimAngleTo(CX - 165, CY + 135, CX, CY), chargeTime: ch(0.68), fireTime: 0.42 });
      a.spawnBlaster({ startX: CX + 260, startY: CY + 210, x: CX + 165, y: CY + 135, angle: aimAngleTo(CX + 165, CY + 135, CX, CY), chargeTime: ch(0.68), fireTime: 0.42 });
    });
    a._at(8.05, (_, api) => {
      a.spawnBlaster({ startX: L - 150, startY: CY, x: L - 72, y: CY, angle: aimAngleTo(L - 72, CY, api.soul.x, api.soul.y), chargeTime: ch(0.66), fireTime: 0.42 });
      a.spawnBlaster({ startX: CX, startY: T - 170, x: CX, y: T - 70, angle: 0, scale: 1.05, chargeTime: ch(0.66), fireTime: 0.44 });
    });
  },

  // 1. Phase 1: Bone Tide (Faster Wave Ocean + Cyan/Orange Gates)
  blueStopSigns(a, opts) {
    a.targetBoxW = 300;
    a.targetBoxH = 160;
    a.initialSoulMode = 'red';
    a.initialGravity = 'down';
    a.duration = 10.2;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const spdBoost = a.isNightmare ? 34 : a.isHard ? 22 : 8;

    a._at(0.22, () => {
      a.spawnWaveBones({
        edge: 'bottom',
        startOffset: 6,
        count: 21,
        spacing: 13.8,
        baseLen: 40,
        amp: 21,
        freq: 3.4,
        waveSpeed: 0.52,
        color: 'white',
        life: 8.6
      });
      a.spawnWaveBones({
        edge: 'top',
        startOffset: 6,
        count: 21,
        spacing: 13.8,
        baseLen: 38,
        amp: 20,
        freq: 3.4,
        waveSpeed: 0.52,
        phaseOffset: Math.PI,
        color: 'white',
        life: 8.6
      });
    });

    const gates = [
      { t: 1.25, side: 'right', color: 'cyan', spd: 185 + spdBoost },
      { t: 2.95, side: 'left', color: 'orange', spd: 190 + spdBoost },
      { t: 4.65, side: 'right', color: 'orange', spd: 195 + spdBoost },
      { t: 6.30, side: 'left', color: 'cyan', spd: 200 + spdBoost },
      { t: 7.95, side: 'right', color: 'cyan', spd: 205 + spdBoost }
    ];
    for (const g of gates) {
      a._at(g.t, () => {
        const fromLeft = g.side === 'left';
        a.spawnBone({
          x: fromLeft ? L - 14 : R + 10,
          y: T + 6,
          w: 11,
          h: a.targetBoxH - 12,
          vx: fromLeft ? g.spd : -g.spd,
          color: g.color
        });
      });
    }
  },

  // 2. Phase 1: Pendulum Drift (Floating Decks & Ceiling Swinging Bone Pendulums)
  platformPeril(a, opts) {
    a.targetBoxW = 340;
    a.targetBoxH = 166;
    a.initialSoulMode = 'blue';
    a.initialGravity = 'down';
    a.duration = 10.6;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const B = a.boxBottom(opts);
    const CX = a.boxCenterX(opts);
    const lowDeck = B - 48;
    const highDeck = B - 78;

    a._at(0.0, () => {
      a.spawnPlatform({ x: CX - 75, y: lowDeck, w: 150, h: 8, vx: 0, vy: 0, life: 2.5 });
      a.spawnWarning({ x: L + 3, y: B - 22, w: a.targetBoxW - 6, h: 19, duration: 0.65, label: 'TIDE!' });
    });

    a._at(0.68, () => {
      a.spawnWaveBones({
        edge: 'bottom',
        startOffset: 6,
        count: 24,
        spacing: 13.8,
        baseLen: 18,
        amp: 6,
        freq: 3.0,
        waveSpeed: 0.4,
        color: 'white',
        life: 9.6
      });
    });

    [lowDeck, highDeck, lowDeck, highDeck, lowDeck, highDeck, lowDeck].forEach((py, i) => {
      a._at(0.45 + i * 1.15, () => {
        a.spawnPlatform({ x: R + 4, y: py, w: 78, h: 8, vx: -98, life: 5.2 });
      });
    });
    a._at(8.2, () => {
      a.spawnPlatform({ x: CX - 80, y: lowDeck, w: 160, h: 8, vx: 0, vy: 0, life: 2.4 });
    });

    a._at(1.80, () => {
      a.spawnPendulum({
        pivotX: CX - 70,
        pivotY: T,
        length: 84,
        maxAngle: 0.58,
        freq: 2.3,
        phase: 0,
        color: 'white',
        life: 4.5
      });
      a.spawnPendulum({
        pivotX: CX + 72,
        pivotY: T,
        length: 84,
        maxAngle: 0.58,
        freq: 2.3,
        phase: Math.PI,
        color: 'white',
        life: 4.5
      });
    });

    a._at(6.50, () => {
      a.spawnBlaster({ startX: R + 150, startY: T + 34, x: R + 74, y: T + 34, angle: Math.PI / 2, scale: 0.85, chargeTime: a.diffCharge(0.76), fireTime: 0.40 });
    });
    a._at(8.15, () => {
      a.spawnBone({ x: R + 10, y: T, w: 11, h: a.targetBoxH - 22, vx: -165, color: 'orange' });
    });
  },

  // 3. Phase 1: Gaster Pinwheel & Ricochets (Sweeping Blaster Pinwheel + Shards + Pulse Rings)
  blasterCarousel(a, opts) {
    a.targetBoxW = 216;
    a.targetBoxH = 190;
    a.initialSoulMode = 'red';
    a.initialGravity = 'down';
    a.duration = 10.4;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const B = a.boxBottom(opts);
    const CX = a.boxCenterX(opts);
    const CY = a.boxCenterY(opts);
    const ch = a.diffCharge.bind(a);

    a._at(0.12, () => {
      a.spawnWarning({ x: L + 8, y: T + 8, w: a.targetBoxW - 16, h: 22, duration: 0.50, color: '#38bdf8', label: 'CROSSFIRE' });
    });

    // Wall-bouncing diamond shards
    a._at(0.42, () => {
      a.spawnRicochet({ x: L + 18, y: T + 18, vx: 152, vy: 126, bouncesLeft: 5, color: 'white', life: 3.3 });
      a.spawnRicochet({ x: R - 18, y: B - 18, vx: -152, vy: -126, bouncesLeft: 5, color: 'white', life: 3.3 });
    });

    a._at(2.00, () => {
      a.spawnPulseRing({ cx: CX, cy: CY, radius: 18, maxRadius: 145, speed: 94, gapAngle: 0, gapWidth: 1.32, rotSpeed: 0.72, color: 'cyan' });
    });

    // Rotating 6-Blaster Clockwise Pinwheel Sequence (crisp avoidable rhythm)
    for (let k = 0; k < 6; k++) {
      const ang = (k * Math.PI) / 3;
      const gx = CX + Math.cos(ang) * 184;
      const gy = CY + Math.sin(ang) * 162;
      a._at(3.65 + k * 0.50, (_, api) => {
        a.spawnBlaster({
          startX: CX + Math.cos(ang) * 280,
          startY: CY + Math.sin(ang) * 240,
          x: gx,
          y: gy,
          angle: aimAngleTo(gx, gy, api.soul.x, api.soul.y),
          scale: 0.78,
          chargeTime: ch(0.70),
          fireTime: 0.34
        });
      });
    }

    if (a.isHard) {
      a._at(6.95, () => {
        a.spawnRicochet({ x: R - 18, y: T + 18, vx: -155, vy: 128, bouncesLeft: 4, color: 'orange', life: 3.2 });
      });
    }

    a._at(7.80, () => {
      a.spawnBlaster({ startX: CX - 260, startY: CY - 42, x: CX - 165, y: CY - 42, angle: -Math.PI / 2, chargeTime: ch(0.70), fireTime: 0.42 });
      a.spawnBlaster({ startX: CX + 42, startY: CY - 250, x: CX + 42, y: CY - 155, angle: 0, chargeTime: ch(0.70), fireTime: 0.42 });
      a.spawnBlaster({ startX: CX + 260, startY: CY + 42, x: CX + 165, y: CY + 42, angle: Math.PI / 2, chargeTime: ch(0.70), fireTime: 0.42 });
    });
  },

  // 4. Phase 1 Finale: 6-Slam Telekinesis Chain + Compression
  fourWaySlam(a, opts) {
    a.targetBoxW = 205;
    a.targetBoxH = 195;
    a.initialSoulMode = 'blue';
    a.initialGravity = 'down';
    a.duration = 10.8;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const B = a.boxBottom(opts);
    const CX = a.boxCenterX(opts);
    const warnDur = a.isNightmare ? 0.48 : a.isHard ? 0.52 : 0.60;

    a.setBoxSize((t) => {
      if (t < 7.2) return { w: 205, h: 195 };
      const k = Math.min(1, (t - 7.2) / 1.4);
      return { w: Math.round(205 - k * 46), h: Math.round(195 - k * 46) };
    });

    const slams = [
      { t: 0.30, dir: 'down', warn: { x: L + 3, y: B - 28, w: 199, h: 25 } },
      { t: 1.45, dir: 'left', warn: { x: L + 3, y: T + 3, w: 25, h: 189 } },
      { t: 2.60, dir: 'up', warn: { x: L + 3, y: T + 3, w: 199, h: 25 } },
      { t: 3.75, dir: 'right', warn: { x: R - 28, y: T + 3, w: 25, h: 189 } },
      { t: 4.90, dir: 'down', warn: { x: L + 3, y: B - 28, w: 199, h: 25 } },
      { t: 6.05, dir: 'up', warn: { x: L + 3, y: T + 3, w: 199, h: 25 } }
    ];

    for (const s of slams) {
      a._at(s.t, (_, api) => {
        api.slamSoul(s.dir);
        a.spawnWarning({ ...s.warn, duration: warnDur, label: '!' });
      });
      a._at(s.t + warnDur + 0.02, () => {
        if (s.dir === 'down') {
          for (let bx = L + 6; bx < R - 10; bx += 13) a.spawnBone({ x: bx, y: B - 25, w: 9, h: 25, life: 0.24 });
        } else if (s.dir === 'up') {
          for (let bx = L + 6; bx < R - 10; bx += 13) a.spawnBone({ x: bx, y: T, w: 9, h: 25, life: 0.24 });
        } else if (s.dir === 'left') {
          for (let by = T + 6; by < B - 10; by += 13) a.spawnBone({ x: L, y: by, w: 25, h: 9, orientation: 'horizontal', life: 0.24 });
        } else {
          for (let by = T + 6; by < B - 10; by += 13) a.spawnBone({ x: R - 25, y: by, w: 25, h: 9, orientation: 'horizontal', life: 0.24 });
        }
      });
    }

    a._at(7.35, (_, api) => {
      api.setSoulMode('red');
      a.spawnRicochet({ x: L + 22, y: T + 22, vx: 150, vy: 122, bouncesLeft: 4, color: 'white', life: 3.3 });
    });
    a._at(8.55, (_, api) => {
      a.spawnBlaster({ startX: CX - 220, startY: T - 140, x: CX - 135, y: T - 60, angle: aimAngleTo(CX - 135, T - 60, api.soul.x, api.soul.y), scale: 0.90, chargeTime: a.diffCharge(0.68), fireTime: 0.40 });
      a.spawnBlaster({ startX: CX + 220, startY: T - 140, x: CX + 135, y: T - 60, angle: aimAngleTo(CX + 135, T - 60, api.soul.x, api.soul.y), scale: 0.90, chargeTime: a.diffCharge(0.68), fireTime: 0.40 });
    });
  },

  // 5. Phase 2: Upside-Down Shift (180-deg Smooth Camera Flip Inside Flowing Bone Wave)
  sineBoneTunnel(a, opts) {
    a.targetBoxW = 260;
    a.targetBoxH = 166;
    a.initialSoulMode = 'red';
    a.initialGravity = 'down';
    a.duration = 10.6;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const CY = a.boxCenterY(opts);
    const ch = a.diffCharge.bind(a);

    a._at(0.30, () => {
      a.spawnWaveBones({
        edge: 'bottom',
        startOffset: 6,
        count: 18,
        spacing: 13.8,
        baseLen: 38,
        amp: 20,
        freq: 3.2,
        waveSpeed: 0.45,
        color: 'white',
        life: 8.6
      });
      a.spawnWaveBones({
        edge: 'top',
        startOffset: 6,
        count: 18,
        spacing: 13.8,
        baseLen: 34,
        amp: 18,
        freq: 3.2,
        waveSpeed: 0.45,
        phaseOffset: Math.PI * 0.8,
        color: 'white',
        life: 8.6
      });
    });

    a._at(2.45, () => {
      a.setFourthWallMessage('THE FLOOR IS NO LONGER BELOW YOU.', 2.2);
      a.setArenaFlip(true, '▼ INVERTED ▼');
    });

    a._at(4.15, () => {
      a.spawnRicochet({ x: R - 20, y: CY - 34, vx: -138, vy: 112, bouncesLeft: 3, color: 'orange', life: 4.5 });
    });

    a._at(6.95, () => {
      a.setArenaFlip(false, '▲ RIGHT SIDE UP ▲');
    });

    a._at(8.10, () => {
      a.spawnBlaster({ startX: L - 160, startY: CY - 46, x: L - 72, y: CY - 46, angle: -Math.PI / 2, scale: 0.88, chargeTime: ch(0.78), fireTime: 0.42 });
      a.spawnBlaster({ startX: R + 160, startY: CY + 46, x: R + 72, y: CY + 46, angle: Math.PI / 2, scale: 0.88, chargeTime: ch(0.78), fireTime: 0.42 });
    });
  },

  // 6. Phase 2: Rhythm Guard (Syncopated Green Shield Spears)
  greenShieldBarrage(a, opts) {
    a.targetBoxW = 114;
    a.targetBoxH = 114;
    a.initialSoulMode = 'green';
    a.initialGravity = 'down';
    a.duration = 10.4;

    const L = a.boxLeft(opts);
    const T = a.boxTop(opts);
    const spdAdd = a.isNightmare ? 25 : a.isHard ? 14 : 0;
    a.setBoxTilt((t) => (t >= 5.5 && t <= 9.6 ? Math.sin(t * 4.2) * 0.05 : 0));

    a._at(0.05, () => {
      a.spawnWarning({ x: L + 8, y: T + 8, w: a.targetBoxW - 16, h: 24, duration: 0.55, color: '#33e65a', label: 'SHIELD' });
    });

    scheduleSpearVolley(a, opts, [
      { t: 0.48, dir: 'up', speed: 195 + spdAdd, color: 'cyan' },
      { t: 0.94, dir: 'right', speed: 195 + spdAdd, color: 'cyan' },
      { t: 1.40, dir: 'down', speed: 195 + spdAdd, color: 'cyan' },
      { t: 1.86, dir: 'left', speed: 195 + spdAdd, color: 'cyan' },
      { t: 2.72, dir: 'up', speed: 212 + spdAdd, color: 'cyan' },
      { t: 3.14, dir: 'down', speed: 212 + spdAdd, color: 'red' },
      { t: 3.56, dir: 'left', speed: 212 + spdAdd, color: 'cyan' },
      { t: 3.98, dir: 'right', speed: 212 + spdAdd, color: 'red' },
      { t: 4.42, dir: 'left', speed: 215 + spdAdd, color: 'cyan' },
      { t: 5.00, dir: 'down', speed: 182 + spdAdd, color: 'green' },
      { t: 5.75, dir: 'up', speed: 228 + spdAdd, color: 'cyan' },
      { t: 6.10, dir: 'left', speed: 228 + spdAdd, color: 'red' },
      { t: 6.45, dir: 'down', speed: 228 + spdAdd, color: 'cyan' },
      { t: 6.80, dir: 'right', speed: 228 + spdAdd, color: 'red' },
      { t: 7.22, dir: 'left', speed: 236 + spdAdd, color: 'red' },
      { t: 7.58, dir: 'right', speed: 236 + spdAdd, color: 'red' },
      { t: 7.94, dir: 'up', speed: 232 + spdAdd, color: 'cyan' },
      { t: 8.30, dir: 'down', speed: 232 + spdAdd, color: 'cyan' },
      { t: 8.66, dir: 'up', speed: 234 + spdAdd, color: 'red' },
      ...(a.isHard ? [{ t: 9.04, dir: 'right', speed: 236 + spdAdd, color: 'red' }] : [])
    ]);
  },

  // 7. Phase 2: Conveyor Belt (Horizontal Wind Current + Counter-Spinning Gears)
  boneWheelLab(a, opts) {
    a.targetBoxW = 246;
    a.targetBoxH = 175;
    a.initialSoulMode = 'red';
    a.initialGravity = 'down';
    a.duration = 10.4;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const CY = a.boxCenterY(opts);
    const ch = a.diffCharge.bind(a);

    a._at(0.10, () => {
      a.spawnWarning({ x: L + 22, y: T + 10, w: a.targetBoxW - 44, h: 24, duration: 0.65, color: '#38bdf8', label: 'WIND ->' });
    });

    // Alternating left / right conveyor gusts
    a.setWind((t) => {
      if (t < 0.7) return { x: 0, y: 0 };
      if (t < 5.0) return { x: 76, y: 0 };
      if (t < 9.5) return { x: -76, y: 0 };
      return { x: 0, y: 0 };
    });

    a._at(0.55, () => {
      a.spawnWheel({ x: R + 45, y: CY - 38, vx: -116, radius: 24, vAngle: 2.5, spokes: 4, color: 'white' });
      a.spawnWheel({ x: L - 45, y: CY + 38, vx: 116, radius: 24, vAngle: -2.5, spokes: 4, color: 'white' });
    });

    a._at(2.80, () => {
      a.spawnRicochet({ x: L + 20, y: CY - 45, vx: 145, vy: 95, bouncesLeft: 4, color: 'white', life: 4.5 });
    });

    a._at(5.05, () => {
      a.spawnWarning({ x: L + 22, y: T + 10, w: a.targetBoxW - 44, h: 24, duration: 0.55, color: '#38bdf8', label: '<- WIND' });
      a.spawnWheel({ x: R + 45, y: CY + 12, vx: -112, radius: 24, vAngle: 2.9, spokes: 4, waveAmpY: 26, waveFreqY: 2.4 });
    });

    a._at(7.35, () => {
      a.spawnBlaster({ startX: L - 160, startY: CY - 44, x: L - 72, y: CY - 44, angle: -Math.PI / 2, scale: 0.88, chargeTime: ch(0.78), fireTime: 0.42 });
      a.spawnWheel({ x: R + 45, y: CY + 42, vx: -120, radius: 22, vAngle: -2.8, spokes: 4, color: 'blue' });
    });
  },

  // 8. Phase 2: Twin Pendulums (Swinging Pendulums + Concentric Pulse Rings)
  crimsonSawmill(a, opts) {
    a.targetBoxW = 266;
    a.targetBoxH = 172;
    a.initialSoulMode = 'red';
    a.initialGravity = 'down';
    a.duration = 10.6;

    const L = a.boxLeft(opts);
    const T = a.boxTop(opts);
    const CX = a.boxCenterX(opts);
    const CY = a.boxCenterY(opts);
    const ch = a.diffCharge.bind(a);

    a._at(0.10, () => {
      a.spawnWarning({ x: L + 22, y: T + 10, w: a.targetBoxW - 44, h: 24, duration: 0.65, color: '#fb923c', label: 'PENDULUM' });
    });

    a._at(0.35, () => {
      a.spawnPendulum({ pivotX: CX - 64, pivotY: T, length: 96, maxAngle: 0.58, freq: 2.5, phase: 0, color: 'white', life: 6.2 });
      a.spawnPendulum({ pivotX: CX + 64, pivotY: T, length: 96, maxAngle: 0.58, freq: 2.5, phase: Math.PI, color: 'white', life: 6.2 });
    });

    a._at(2.15, () => {
      a.spawnPulseRing({ cx: CX, cy: CY + 12, radius: 14, maxRadius: 155, speed: 84, gapAngle: Math.PI / 2, gapWidth: 1.4, rotSpeed: 0.55, color: 'orange' });
    });
    a._at(4.35, () => {
      a.spawnPulseRing({ cx: CX, cy: CY + 12, radius: 14, maxRadius: 155, speed: 88, gapAngle: -Math.PI / 2, gapWidth: 1.4, rotSpeed: -0.55, color: 'white' });
    });

    a._at(7.10, () => {
      a.spawnBlaster({ startX: L - 160, startY: T + 34, x: L - 72, y: T + 34, angle: -Math.PI / 2, scale: 0.9, chargeTime: ch(0.78), fireTime: 0.42 });
      a.spawnBlaster({ startX: CX + 190, startY: CY + 36, x: CX + 190, y: CY + 36, angle: Math.PI / 2, scale: 0.9, chargeTime: ch(0.78), fireTime: 0.42 });
    });
  },

  // 9. Phase 2: Blackout Cuts (5 Rapid Jump-Cut Hazards like Last Breath)
  blackoutCuts(a, opts) {
    a.targetBoxW = 212;
    a.targetBoxH = 172;
    a.initialSoulMode = 'red';
    a.initialGravity = 'down';
    a.duration = 10.6;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const B = a.boxBottom(opts);
    const CX = a.boxCenterX(opts);
    const CY = a.boxCenterY(opts);
    const ch = a.diffCharge.bind(a);

    a._at(0.24, () => {
      a.blackoutFlash = 0.14;
      audio.blackout();
    });
    a._at(0.42, () => {
      a.spawnRicochet({ x: L + 20, y: T + 20, vx: 168, vy: 132, bouncesLeft: 4, color: 'white', life: 2.2 });
      a.spawnRicochet({ x: R - 20, y: T + 20, vx: -168, vy: 132, bouncesLeft: 4, color: 'orange', life: 2.2 });
    });

    a._at(2.55, (_, api) => {
      a.ricochets = [];
      a.blackoutFlash = 0.14;
      audio.blackout();
      api.slamSoul('down');
      a.spawnWarning({ x: L + 4, y: B - 28, w: a.targetBoxW - 8, h: 24, duration: 0.50, label: '!' });
    });
    a._at(3.08, () => {
      for (let bx = L + 6; bx < R - 10; bx += 13) a.spawnBone({ x: bx, y: B - 24, w: 9, h: 24, life: 0.25 });
    });
    a._at(3.45, (_, api) => {
      api.setSoulMode('red');
      a.spawnPulseRing({ cx: CX, cy: CY, radius: 18, maxRadius: 145, speed: 98, gapAngle: 0.3, gapWidth: 1.32, color: 'cyan' });
      a.spawnBlaster({ x: CX - 160, y: CY - 135, angle: aimAngleTo(CX - 160, CY - 135, CX, CY), chargeTime: ch(0.64), fireTime: 0.40 });
    });

    a._at(5.30, () => {
      a.blackoutFlash = 0.14;
      audio.blackout();
    });
    a._at(5.48, () => {
      a.spawnWaveBones({
        edge: 'bottom',
        startOffset: 6,
        count: 15,
        spacing: 13.5,
        baseLen: 48,
        amp: 25,
        freq: 4.0,
        waveSpeed: 0.54,
        color: 'white',
        life: 2.25
      });
    });

    a._at(7.75, () => {
      a.waveBones = [];
      a.blackoutFlash = 0.14;
      audio.blackout();
    });
    a._at(7.92, (_, api) => {
      a.spawnBlaster({ x: L - 70, y: CY, angle: aimAngleTo(L - 70, CY, api.soul.x, api.soul.y), scale: 1.0, chargeTime: ch(0.62), fireTime: 0.42 });
      a.spawnBlaster({ x: R + 70, y: CY, angle: aimAngleTo(R + 70, CY, api.soul.x, api.soul.y), scale: 1.0, chargeTime: ch(0.62), fireTime: 0.42 });
      a.spawnBlaster({ x: CX, startY: T - 150, y: T - 68, angle: 0, scale: 0.94, chargeTime: ch(0.68), fireTime: 0.42 });
    });
  },

  // 10. Phase 3: Target Practice (Yellow Shooter vs Breathing Morph Box & Blocks)
  yellowShooterCorridor(a, opts) {
    a.targetBoxW = 228;
    a.targetBoxH = 186;
    a.initialSoulMode = 'yellow';
    a.initialGravity = 'down';
    a.duration = 10.6;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const CX = a.boxCenterX(opts);

    a.setBoxSize((t) => ({
      w: Math.round(228 + Math.sin(t * 1.45) * 30),
      h: Math.round(186 - Math.cos(t * 1.2) * 14)
    }));

    a._at(0.05, () => {
      a.spawnWarning({ x: L + 20, y: T + 12, w: a.targetBoxW - 40, h: 26, duration: 0.78, color: '#ffe640', label: 'SHOOT!' });
    });

    scheduleCrackedRow(a, opts, 0.50, { count: 6, h: 18, vy: 70, hp: 1 });
    scheduleCrackedRow(a, opts, 2.75, { count: 6, h: 18, vy: 74, hpFn: (i) => (i === 2 || i === 3 ? 2 : 1) });

    a._at(5.05, () => {
      a.spawnRicochet({ x: L + 24, y: T + 24, vx: 120, vy: 82, bouncesLeft: 3, color: 'white', life: 4.5 });
      for (let i = 0; i < 4; i++) {
        a.spawnDestructible({ x: R + 8, y: T + 36, w: 28, h: 20, vx: -108, vy: 0, hp: 1, life: 5 });
      }
    });

    a._at(7.35, () => {
      a.spawnDestructible({ x: CX - 64, y: T + 24, w: 34, h: 18, vx: 0, vy: 64, hp: 2 });
      a.spawnDestructible({ x: CX + 30, y: T + 24, w: 34, h: 18, vx: 0, vy: 64, hp: 2 });
    });
    a._at(8.35, () => {
      a.spawnBlaster({ startX: L - 160, startY: T + 26, x: L - 72, y: T + 26, angle: -Math.PI / 2, scale: 0.85, chargeTime: a.diffCharge(0.84), fireTime: 0.40 });
    });
  },

  // 11. Phase 3: Inverted Shot (Yellow SOUL Upside-Down 180-deg Monitor Flip)
  shatterPrism(a, opts) {
    a.targetBoxW = 240;
    a.targetBoxH = 188;
    a.initialSoulMode = 'yellow';
    a.initialGravity = 'down';
    a.duration = 10.8;
    a.gasterActive = true;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const CX = a.boxCenterX(opts);
    const ch = a.diffCharge.bind(a);

    a._at(0.08, () => {
      audio.gasterSpeak();
      a.setFourthWallMessage('EVEN YOUR AIM IS TURNED AGAINST YOU.', 2.2);
      a.spawnWarning({ x: L + 24, y: T + 10, w: a.targetBoxW - 48, h: 24, duration: 0.72, color: '#ffe640', label: 'INVERT' });
    });

    scheduleCrackedRow(a, opts, 0.55, { count: 6, h: 18, vy: 68, hp: 1 });

    // Flip 180° during second wave of Yellow destructibles!
    a._at(2.35, () => {
      a.setArenaFlip(true, '▼ UPSIDE DOWN! ▼');
    });
    scheduleCrackedRow(a, opts, 3.15, { count: 6, h: 18, vy: 70, hpFn: (i) => (i === 1 || i === 4 ? 2 : 1) });

    a._at(5.30, () => {
      a.spawnPulseRing({ cx: CX, cy: T + 64, radius: 16, maxRadius: 155, speed: 86, gapAngle: Math.PI / 2, gapWidth: 1.4, color: 'cyan' });
    });

    a._at(6.95, () => {
      a.setArenaFlip(false, '▲ RIGHT SIDE UP ▲');
    });
    scheduleCrackedRow(a, opts, 7.65, { count: 5, startX: CX - 86, spanW: 172, h: 18, vy: 72, hp: 1 });
    a._at(8.55, () => {
      a.spawnBlaster({ startX: R + 150, startY: T + 32, x: R + 72, y: T + 32, angle: Math.PI / 2, scale: 0.85, chargeTime: ch(0.78), fireTime: 0.40 });
    });
  },

  // 12. Phase 3: Box Hijack (Hands Steer Box + Waving Bone Walls + Pendulums)
  gasterHandMatrix(a, opts) {
    a.targetBoxW = 224;
    a.targetBoxH = 185;
    a.initialSoulMode = 'red';
    a.initialGravity = 'down';
    a.duration = 11.0;
    a.gasterActive = true;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const B = a.boxBottom(opts);
    const CX = a.boxCenterX(opts);
    const CY = a.boxCenterY(opts);

    a.setBoxMotion((t, dur) => {
      const mask = t >= 3.2 && t <= 6.2 ? 0 : t < 3.2 ? Math.min(1, (3.2 - t) / 0.45) : Math.min(1, (t - 6.2) / 0.45);
      const env = Math.min(1, t / 0.8) * Math.min(1, Math.max(0, (dur - 0.8 - t) / 0.8)) * mask;
      return { x: Math.sin(t * 1.9) * 24 * env, y: Math.sin(t * 1.15) * 14 * env };
    });
    a.setBoxTilt((t) => (t < 3.2 || t > 6.2 ? Math.sin(t * 2.1) * 0.065 : 0));

    a._at(0.05, () => {
      audio.gasterSpeak();
      a.setFourthWallMessage('NO BORDER CAN PROTECT YOU NOW.', 2.2);
      a.spawnWarning({ x: L + 18, y: T + 10, w: a.targetBoxW - 36, h: 24, duration: 0.72, color: '#c480ff', label: 'SEIZED' });
    });

    a._at(0.65, () => {
      a.spawnWaveBones({
        edge: 'left',
        startOffset: 8,
        count: 12,
        spacing: 14,
        baseLen: 36,
        amp: 20,
        freq: 3.3,
        waveSpeed: 0.5,
        color: 'white',
        life: 3.1
      });
      a.spawnWaveBones({
        edge: 'right',
        startOffset: 8,
        count: 12,
        spacing: 14,
        baseLen: 36,
        amp: 20,
        freq: 3.3,
        waveSpeed: 0.5,
        phaseOffset: Math.PI,
        color: 'white',
        life: 3.1
      });
    });

    a._at(3.95, (_, api) => {
      audio.gasterSpeak();
      api.slamSoul('down');
      a.spawnWarning({ x: L + 3, y: B - 28, w: a.targetBoxW - 6, h: 25, duration: 0.65, label: '!' });
    });
    a._at(4.62, () => {
      for (let bx = L + 6; bx < R - 10; bx += 14) a.spawnBone({ x: bx, y: B - 24, w: 9, h: 24, life: 0.25 });
    });

    a._at(6.35, (_, api) => {
      api.setSoulMode('red');
      audio.gasterSpeak();
      a.spawnBlaster({ startX: CX - 250, startY: T - 150, x: CX - 145, y: T - 60, angle: aimAngleTo(CX - 145, T - 60, CX, CY), chargeTime: 0.74, fireTime: 0.42 });
      a.spawnBlaster({ startX: CX + 250, startY: T - 150, x: CX + 145, y: T - 60, angle: aimAngleTo(CX + 145, T - 60, CX, CY), chargeTime: 0.74, fireTime: 0.42 });
    });

    a._at(8.05, () => {
      a.spawnPendulum({ pivotX: CX, pivotY: T, length: 104, maxAngle: 0.72, freq: 2.8, color: 'white', life: 2.8 });
    });
  },

  // 13. Phase 3 Climax: Nap Break
  finalGambitAndSleep(a, opts) {
    a.targetBoxW = 196;
    a.targetBoxH = 166;
    a.initialSoulMode = 'blue';
    a.initialGravity = 'down';
    a.duration = 999;
    a.isClimaxTurn = true;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const B = a.boxBottom(opts);
    const CX = a.boxCenterX(opts);

    a._at(0.30, (_, api) => {
      api.slamSoul('down');
      a.spawnWarning({ x: L + 3, y: B - 30, w: a.targetBoxW - 6, h: 27, duration: 0.58, label: '!' });
    });
    a._at(0.90, () => {
      for (let bx = L + 6; bx < R - 10; bx += 14) a.spawnBone({ x: bx, y: B - 26, w: 9, h: 26, life: 0.28 });
    });

    a._at(1.95, (_, api) => {
      api.slamSoul('right');
      a.spawnWarning({ x: R - 30, y: T + 3, w: 27, h: a.targetBoxH - 6, duration: 0.58, label: '!' });
    });
    a._at(2.55, () => {
      for (let by = T + 6; by < B - 10; by += 14) a.spawnBone({ x: R - 26, y: by, w: 26, h: 9, orientation: 'horizontal', life: 0.28 });
    });

    a._at(3.60, (_, api) => {
      api.setSoulMode('red');
      a.spawnBlaster({ startX: CX - 240, startY: T - 140, x: CX - 150, y: T - 60, angle: aimAngleTo(CX - 150, T - 60, CX, B - 70), scale: 1.0, chargeTime: 0.75, fireTime: 0.44 });
      a.spawnBlaster({ startX: CX + 240, startY: T - 140, x: CX + 150, y: T - 60, angle: aimAngleTo(CX + 150, T - 60, CX, B - 70), scale: 1.0, chargeTime: 0.75, fireTime: 0.44 });
    });

    a._at(5.20, (_, api) => {
      a.climaxSleepReady = true;
      api.enterClimaxSleep?.();
    });
  },

  // 14. Phase 4: Crosswind Guard (Green Shield Rhythm Storm)
  greenShieldStorm(a, opts) {
    a.targetBoxW = 116;
    a.targetBoxH = 116;
    a.initialSoulMode = 'green';
    a.initialGravity = 'down';
    a.duration = 10.6;
    a.gasterActive = true;

    const L = a.boxLeft(opts);
    const T = a.boxTop(opts);
    a._at(0.05, () => {
      audio.gasterSpeak();
      a.spawnWarning({ x: L + 8, y: T + 8, w: a.targetBoxW - 16, h: 24, duration: 0.6, color: '#33e65a', label: 'DEFEND' });
    });

    scheduleSpearVolley(a, opts, [
      { t: 0.65, dir: 'up', speed: 225, color: 'cyan' },
      { t: 0.99, dir: 'right', speed: 225, color: 'cyan' },
      { t: 1.33, dir: 'down', speed: 225, color: 'cyan' },
      { t: 1.67, dir: 'left', speed: 225, color: 'cyan' },
      { t: 2.01, dir: 'right', speed: 225, color: 'red' },
      { t: 2.80, dir: 'up', speed: 230, color: 'cyan' },
      { t: 3.14, dir: 'left', speed: 230, color: 'cyan' },
      { t: 3.48, dir: 'down', speed: 230, color: 'cyan' },
      { t: 3.92, dir: 'up', speed: 185, color: 'green' },
      { t: 4.55, dir: 'left', speed: 235, color: 'cyan' },
      { t: 4.85, dir: 'left', speed: 235, color: 'red' },
      { t: 5.20, dir: 'right', speed: 235, color: 'cyan' },
      { t: 5.50, dir: 'right', speed: 235, color: 'red' },
      { t: 5.85, dir: 'up', speed: 235, color: 'cyan' },
      { t: 6.15, dir: 'down', speed: 235, color: 'cyan' },
      { t: 6.45, dir: 'up', speed: 235, color: 'cyan' },
      { t: 6.75, dir: 'down', speed: 235, color: 'red' },
      { t: 7.35, dir: 'up', speed: 240, color: 'cyan' },
      { t: 7.62, dir: 'right', speed: 240, color: 'cyan' },
      { t: 7.89, dir: 'down', speed: 240, color: 'cyan' },
      { t: 8.16, dir: 'left', speed: 240, color: 'cyan' },
      { t: 8.43, dir: 'up', speed: 240, color: 'red' },
      { t: 8.70, dir: 'left', speed: 240, color: 'cyan' },
      { t: 8.97, dir: 'down', speed: 240, color: 'cyan' },
      { t: 9.24, dir: 'right', speed: 240, color: 'red' }
    ]);
  },

  // 15. Phase 4: Laser Ricochet (Yellow Targets + Bouncing Shards + Lasers)
  yellowBlasterBreakout(a, opts) {
    a.targetBoxW = 240;
    a.targetBoxH = 190;
    a.initialSoulMode = 'yellow';
    a.initialGravity = 'down';
    a.duration = 10.8;
    a.gasterActive = true;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const B = a.boxBottom(opts);
    const CX = a.boxCenterX(opts);
    const ch = a.diffCharge.bind(a);

    a._at(0.05, () => {
      audio.gasterSpeak();
      a.spawnWarning({ x: L + 20, y: T + 10, w: a.targetBoxW - 40, h: 26, duration: 0.72, color: '#ffe640', label: 'BREAK OUT' });
    });

    scheduleCrackedRow(a, opts, 0.50, { count: 7, h: 18, vy: 74, hp: 1 });

    a._at(2.45, () => {
      a.spawnRicochet({ x: L + 22, y: T + 28, vx: 138, vy: 92, bouncesLeft: 4, color: 'orange', life: 4.4 });
      a.spawnBlaster({ startX: L - 160, startY: T - 140, x: L - 65, y: T - 55, angle: aimAngleTo(L - 65, T - 55, L + 42, B - 24), scale: 0.88, chargeTime: ch(0.76), fireTime: 0.40 });
      a.spawnBlaster({ startX: R + 160, startY: T - 140, x: R + 65, y: T - 55, angle: aimAngleTo(R + 65, T - 55, R - 42, B - 24), scale: 0.88, chargeTime: ch(0.76), fireTime: 0.40 });
    });

    scheduleCrackedRow(a, opts, 4.65, { count: 4, startX: L + 6, spanW: 132, h: 18, vy: 80, hp: 1 });
    scheduleCrackedRow(a, opts, 5.55, { count: 4, startX: R - 138, spanW: 132, h: 18, vy: 80, hp: 1 });

    a._at(7.10, () => {
      a.spawnBlaster({ startX: R + 160, startY: T + 34, x: R + 72, y: T + 34, angle: Math.PI / 2, scale: 0.88, chargeTime: ch(0.80), fireTime: 0.42 });
    });
    a._at(8.35, () => {
      a.spawnDestructible({ x: CX - 24, y: T + 6, w: 48, h: 24, vx: 0, vy: 62, hp: 3, life: 5 });
      a.spawnBlaster({ startX: L + 32, startY: T - 170, x: L + 32, y: T - 68, angle: 0, scale: 0.92, chargeTime: ch(0.82), fireTime: 0.42 });
      a.spawnBlaster({ startX: R - 32, startY: T - 170, x: R - 32, y: T - 68, angle: 0, scale: 0.92, chargeTime: ch(0.82), fireTime: 0.42 });
    });
  },

  // 16. Phase 4: Flip-Flop Gravity (Gravity Slams -> 180-deg Camera Flip + Pendulum Sweep)
  abyssalClockwork(a, opts) {
    a.targetBoxW = 210;
    a.targetBoxH = 190;
    a.initialSoulMode = 'blue';
    a.initialGravity = 'down';
    a.duration = 11.2;
    a.gasterActive = true;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const B = a.boxBottom(opts);
    const CX = a.boxCenterX(opts);
    const CY = a.boxCenterY(opts);
    const ch = a.diffCharge.bind(a);

    a._at(0.05, () => {
      audio.gasterSpeak();
      a.setFourthWallMessage('gravity checks are better upside down.', 2.3);
    });

    const slams = [
      { t: 0.35, dir: 'down', warn: { x: L + 3, y: B - 28, w: 204, h: 25 } },
      { t: 1.75, dir: 'left', warn: { x: L + 3, y: T + 3, w: 25, h: 184 } },
      { t: 3.15, dir: 'up', warn: { x: L + 3, y: T + 3, w: 204, h: 25 } }
    ];
    for (const s of slams) {
      a._at(s.t, (_, api) => {
        api.slamSoul(s.dir);
        a.spawnWarning({ ...s.warn, duration: 0.56, label: '!' });
      });
      a._at(s.t + 0.58, () => {
        if (s.dir === 'down') for (let bx = L + 6; bx < R - 10; bx += 14) a.spawnBone({ x: bx, y: B - 24, w: 9, h: 24, life: 0.25 });
        else if (s.dir === 'up') for (let bx = L + 6; bx < R - 10; bx += 14) a.spawnBone({ x: bx, y: T, w: 9, h: 24, life: 0.25 });
        else for (let by = T + 6; by < B - 10; by += 14) a.spawnBone({ x: L, y: by, w: 24, h: 9, orientation: 'horizontal', life: 0.25 });
      });
    }

    a._at(4.55, (_, api) => {
      api.setSoulMode('red');
      a.setArenaFlip(true, '▼ FLIP-FLOP! ▼');
      a.spawnPendulum({ pivotX: CX, pivotY: T, length: 112, maxAngle: 0.72, freq: 2.9, color: 'white', life: 4.5 });
    });

    a._at(7.45, () => {
      a.setArenaFlip(false, '▲ RIGHT SIDE UP ▲');
    });

    a._at(8.55, (_, api) => {
      a.spawnBlaster({ startX: CX - 240, startY: T - 140, x: CX - 140, y: T - 58, angle: aimAngleTo(CX - 140, T - 58, api.soul.x, api.soul.y), scale: 0.94, chargeTime: ch(0.74), fireTime: 0.42 });
      a.spawnBlaster({ startX: CX + 240, startY: T - 140, x: CX + 140, y: T - 58, angle: aimAngleTo(CX + 140, T - 58, api.soul.x, api.soul.y), scale: 0.94, chargeTime: ch(0.74), fireTime: 0.42 });
    });
  },

  // 17. Phase 4: Shift Change (4-SOUL Baton Pass)
  gasterDualFinale(a, opts) {
    a.targetBoxW = 236;
    a.targetBoxH = 180;
    a.initialSoulMode = 'red';
    a.initialGravity = 'down';
    a.duration = 11.4;
    a.gasterActive = true;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const B = a.boxBottom(opts);
    const CX = a.boxCenterX(opts);
    const CY = a.boxCenterY(opts);

    a._at(0.05, () => {
      audio.gasterSpeak();
      a.setFourthWallMessage('changing mechanics before you settle in.', 2.4);
      a.spawnWarning({ x: L + 20, y: T + 10, w: a.targetBoxW - 40, h: 24, duration: 0.65, color: '#c480ff', label: 'SHIFT' });
    });

    // Act 1: Red Tide + Ricochet
    a._at(0.45, () => {
      a.spawnWaveBones({ edge: 'bottom', startOffset: 6, count: 16, spacing: 14, baseLen: 40, amp: 20, freq: 3.4, waveSpeed: 0.45, color: 'white', life: 2.3 });
      a.spawnRicochet({ x: R - 20, y: T + 20, vx: -135, vy: 110, bouncesLeft: 3, color: 'orange', life: 2.3 });
    });

    // Act 2: Green Guard
    a._at(2.85, (_, api) => {
      a.waveBones = [];
      a.ricochets = [];
      a.blackoutFlash = 0.12;
      audio.blackout();
      api.setSoulMode('green');
    });
    scheduleSpearVolley(a, opts, [
      { t: 3.10, dir: 'up', speed: 225, dist: 185, color: 'cyan' },
      { t: 3.44, dir: 'right', speed: 225, dist: 185, color: 'cyan' },
      { t: 3.78, dir: 'down', speed: 225, dist: 185, color: 'cyan' },
      { t: 4.12, dir: 'left', speed: 225, dist: 185, color: 'red' },
      { t: 4.46, dir: 'up', speed: 190, dist: 185, color: 'green' },
      { t: 4.80, dir: 'down', speed: 225, dist: 185, color: 'red' }
    ]);

    // Act 3: Yellow Targets
    a._at(5.55, (_, api) => {
      a.spears = [];
      a.blackoutFlash = 0.12;
      audio.blackout();
      api.setSoulMode('yellow');
    });
    scheduleCrackedRow(a, opts, 5.75, { count: 6, h: 18, vy: 82, hp: 1 });

    // Act 4: Blue Slam + Paired Blasters
    a._at(7.85, (_, api) => {
      a.destructibles = [];
      a.blackoutFlash = 0.12;
      audio.blackout();
      api.slamSoul('down');
      a.spawnWarning({ x: L + 3, y: B - 28, w: a.targetBoxW - 6, h: 25, duration: 0.60, label: '!' });
    });
    a._at(8.47, () => {
      for (let bx = L + 6; bx < R - 10; bx += 14) a.spawnBone({ x: bx, y: B - 24, w: 9, h: 24, life: 0.25 });
    });
    a._at(9.05, (_, api) => {
      api.setSoulMode('red');
      a.spawnBlaster({ startX: CX - 56, startY: T - 170, x: CX - 56, y: T - 70, angle: 0, scale: 1.0, chargeTime: 0.72, fireTime: 0.44 });
      a.spawnBlaster({ startX: CX + 56, startY: T - 170, x: CX + 56, y: T - 70, angle: 0, scale: 1.0, chargeTime: 0.72, fireTime: 0.44 });
    });
  },

  // 18. Phase 4: Pulse Collapse (Expanding Pulse Rings + Wind Current + Shrinking Box)
  voidSingularity(a, opts) {
    a.targetBoxW = 240;
    a.targetBoxH = 186;
    a.initialSoulMode = 'red';
    a.initialGravity = 'down';
    a.duration = 11.4;
    a.gasterActive = true;

    const L = a.boxLeft(opts);
    const T = a.boxTop(opts);
    const CX = a.boxCenterX(opts);
    const CY = a.boxCenterY(opts);

    a.setBoxSize((t) => {
      const shrink = Math.min(1, t / 8.5);
      return { w: Math.round(240 - shrink * 48), h: Math.round(186 - shrink * 36) };
    });
    a.setWind((t) => ({ x: Math.sin(t * 0.9) * 58, y: 0 }));

    a._at(0.05, () => {
      audio.gasterSpeak();
      a.spawnWarning({ x: L + 18, y: T + 10, w: a.targetBoxW - 36, h: 24, duration: 0.65, color: '#e879f9', label: 'COLLAPSE' });
    });

    a._at(0.65, () => {
      a.spawnPulseRing({ cx: CX, cy: CY, radius: 14, maxRadius: 155, speed: 82, gapAngle: 0, gapWidth: 1.4, rotSpeed: 0.7, color: 'cyan' });
    });
    a._at(2.35, () => {
      a.spawnPulseRing({ cx: CX, cy: CY, radius: 14, maxRadius: 155, speed: 86, gapAngle: Math.PI, gapWidth: 1.35, rotSpeed: -0.7, color: 'white' });
    });
    a._at(4.05, () => {
      a.spawnPulseRing({ cx: CX, cy: CY, radius: 14, maxRadius: 155, speed: 88, gapAngle: Math.PI / 2, gapWidth: 1.35, rotSpeed: 0.75, color: 'orange' });
    });
    a._at(5.85, () => {
      a.spawnPulseRing({ cx: CX, cy: CY, radius: 14, maxRadius: 155, speed: 92, gapAngle: -Math.PI / 2, gapWidth: 1.35, rotSpeed: -0.75, color: 'cyan' });
    });

    a._at(7.65, () => {
      a.spawnBlaster({ startX: CX - 56, startY: T - 170, x: CX - 56, y: T - 70, angle: 0, scale: 0.96, chargeTime: 0.76, fireTime: 0.44 });
      a.spawnBlaster({ startX: CX + 56, startY: T - 170, x: CX + 56, y: T - 70, angle: 0, scale: 0.96, chargeTime: 0.76, fireTime: 0.44 });
    });
    a._at(9.35, () => {
      a.spawnBlaster({ startX: L - 160, startY: CY, x: L - 72, y: CY, angle: -Math.PI / 2, scale: 0.96, chargeTime: 0.76, fireTime: 0.44 });
    });
  },

  // 19. Phase 5: Web Surf (Purple 3-Rails + Rising Bone Tides)
  purpleWebWeave(a, opts) {
    a.targetBoxW = 330;
    a.targetBoxH = 160;
    a.initialSoulMode = 'purple';
    a.duration = 10.8;
    a.gasterActive = true;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const webY = (railIdx) => T + a.targetBoxH * [0.24, 0.50, 0.76][railIdx];

    a._at(0.25, () => a.setFourthWallMessage('spider silks rented out for phase 5.', 2.2));

    const spawnRailPack = (railIdx, side, color = 'purple', spd = 175) => {
      const fromLeft = side === 'left';
      a.spawnBone({
        x: fromLeft ? L - 28 : R + 10,
        y: webY(railIdx) - 8,
        w: 22,
        h: 16,
        vx: fromLeft ? spd : -spd,
        vy: 0,
        color,
        orientation: 'horizontal'
      });
    };

    const waves = [
      { t: 0.45, safe: 2, side: 'right', spd: 175 },
      { t: 1.25, safe: 0, side: 'left', spd: 180 },
      { t: 2.05, safe: 1, side: 'right', spd: 185 },
      { t: 2.85, safe: 2, side: 'left', spd: 188 },
      { t: 3.65, safe: 0, side: 'right', spd: 192 }
    ];
    for (const w of waves) {
      a._at(w.t, () => {
        for (let r = 0; r < 3; r++) {
          if (r !== w.safe) spawnRailPack(r, w.side, r === 1 ? 'white' : 'purple', w.spd);
        }
      });
    }

    // Bottom rail surf tide forcing top/mid rails cleanly
    a._at(4.55, () => {
      a.spawnWaveBones({
        edge: 'bottom',
        startOffset: 6,
        count: 23,
        spacing: 13.8,
        baseLen: 42,
        amp: 12,
        freq: 3.8,
        waveSpeed: 0.48,
        color: 'white',
        life: 3.4
      });
      spawnRailPack(0, 'left', 'purple', 182);
    });

    a._at(5.85, () => spawnRailPack(1, 'right', 'green', 165));

    a._at(7.15, () => {
      a.spawnBlaster({ startX: L - 150, startY: webY(0), x: L - 72, y: webY(0), angle: -Math.PI / 2, scale: 0.9, chargeTime: 0.78, fireTime: 0.42 });
      a.spawnBlaster({ startX: R + 150, startY: webY(2), x: R + 72, y: webY(2), angle: Math.PI / 2, scale: 0.9, chargeTime: 0.78, fireTime: 0.42 });
    });
  },

  // 20. Phase 5: Inverted Pendulum (180-deg Flipped Purple Rails + Swinging Pendulums)
  gasterRuneBarrage(a, opts) {
    a.targetBoxW = 310;
    a.targetBoxH = 166;
    a.initialSoulMode = 'purple';
    a.duration = 11.2;
    a.gasterActive = true;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const CX = a.boxCenterX(opts);
    const CY = a.boxCenterY(opts);
    const webY = (railIdx) => T + a.targetBoxH * [0.24, 0.50, 0.76][railIdx];

    a._at(0.20, () => a.setFourthWallMessage('upside down on puppet strings.', 2.2));
    a._at(0.65, () => a.setArenaFlip(true, '▼ INVERTED RAILS! ▼'));

    [
      { t: 0.45, rails: [0, 2], side: 'right', spd: 185 },
      { t: 1.55, rails: [1], side: 'left', spd: 190 },
      { t: 2.65, rails: [0, 1], side: 'right', spd: 192 }
    ].forEach((rw) => {
      a._at(rw.t, () => {
        for (const r of rw.rails) {
          const fromLeft = rw.side === 'left';
          a.spawnBone({
            x: fromLeft ? L - 26 : R + 8,
            y: webY(r) - 8,
            w: 22,
            h: 16,
            vx: fromLeft ? rw.spd : -rw.spd,
            color: r === 1 ? 'white' : 'purple',
            orientation: 'horizontal'
          });
        }
      });
    });

    a._at(4.15, (_, api) => {
      a.blackoutFlash = 0.14;
      audio.blackout();
      api.setSoulMode('red');
      a.spawnPendulum({ pivotX: CX - 65, pivotY: T, length: 108, maxAngle: 0.65, freq: 2.7, phase: 0, color: 'white', life: 5.0 });
      a.spawnPendulum({ pivotX: CX + 65, pivotY: T, length: 108, maxAngle: 0.65, freq: 2.7, phase: Math.PI, color: 'white', life: 5.0 });
    });

    a._at(7.35, () => a.setArenaFlip(false, '▲ RIGHT SIDE UP ▲'));

    a._at(8.25, () => {
      a.spawnBlaster({ startX: L - 130, startY: T - 110, x: L - 54, y: T - 46, angle: aimAngleTo(L - 54, T - 46, CX, CY), scale: 0.94, chargeTime: 0.78, fireTime: 0.42 });
      a.spawnBlaster({ startX: R + 130, startY: T - 110, x: R + 54, y: T - 46, angle: aimAngleTo(R + 54, T - 46, CX, CY), scale: 0.94, chargeTime: 0.78, fireTime: 0.42 });
    });
  },

  // 21. Phase 5: Conveyor Chaos (Wind Current + Yellow Shooter + Purple Rails)
  voidShatterCascade(a, opts) {
    a.targetBoxW = 290;
    a.targetBoxH = 166;
    a.initialSoulMode = 'yellow';
    a.duration = 11.4;
    a.gasterActive = true;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const B = a.boxBottom(opts);
    const webY = (railIdx) => T + a.targetBoxH * [0.24, 0.50, 0.76][railIdx];

    a.setWind((t) => (t < 7.2 ? { x: Math.cos(t * 1.4) * 65, y: 0 } : { x: 0, y: 0 }));

    a._at(0.20, () => a.setFourthWallMessage('strong draft in room 269.', 2.2));

    scheduleCrackedRow(a, opts, 0.45, { count: 6, h: 18, vy: 72, hp: 2 });
    a._at(2.10, () => {
      a.spawnRicochet({ x: L + 22, y: T + 22, vx: 138, vy: 95, bouncesLeft: 3, color: 'white', life: 3.5 });
      a.spawnBlaster({ startX: L - 150, startY: T + 34, x: L - 72, y: T + 34, angle: -Math.PI / 2, scale: 0.88, chargeTime: 0.78, fireTime: 0.4 });
    });

    a._at(4.05, (_, api) => {
      a.destructibles = [];
      a.ricochets = [];
      a.shots = [];
      a.blackoutFlash = 0.12;
      audio.blackout();
      api.slamSoul('up');
      a.spawnWarning({ x: L + 3, y: T + 3, w: a.targetBoxW - 6, h: 25, duration: 0.65, label: '!' });
    });
    a._at(4.72, () => {
      for (let bx = L + 6; bx < R - 10; bx += 14) a.spawnBone({ x: bx, y: T, w: 9, h: 22, life: 0.28 });
    });
    a._at(5.55, (_, api) => {
      api.slamSoul('down');
      a.spawnWarning({ x: L + 3, y: B - 28, w: a.targetBoxW - 6, h: 25, duration: 0.65, label: '!' });
    });
    a._at(6.22, () => {
      for (let bx = L + 6; bx < R - 10; bx += 14) a.spawnBone({ x: bx, y: B - 22, w: 9, h: 22, life: 0.28 });
    });

    a._at(7.35, (_, api) => {
      a.blackoutFlash = 0.12;
      audio.blackout();
      api.setSoulMode('purple');
    });
    [
      { t: 7.65, safe: 0, side: 'right' },
      { t: 8.45, safe: 2, side: 'left' },
      { t: 9.25, safe: 1, side: 'right' }
    ].forEach((fw) => {
      a._at(fw.t, () => {
        for (let r = 0; r < 3; r++) {
          if (r === fw.safe) continue;
          const fromLeft = fw.side === 'left';
          a.spawnBone({ x: fromLeft ? L - 26 : R + 8, y: webY(r) - 8, w: 22, h: 16, vx: fromLeft ? 190 : -190, color: r === 1 ? 'white' : 'purple', orientation: 'horizontal' });
        }
      });
    });
  },

  // 22. Phase 5: Total Inversion (Double 180-deg Flip + Pulse Rings + Multi-SOUL)
  darkerYetDarker(a, opts) {
    a.targetBoxW = 290;
    a.targetBoxH = 166;
    a.initialSoulMode = 'red';
    a.duration = 12.4;
    a.gasterActive = true;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const B = a.boxBottom(opts);
    const CX = a.boxCenterX(opts);
    const CY = a.boxCenterY(opts);

    a._at(0.15, () => a.setFourthWallMessage('yes, it gets flipped twice.', 2.3));
    a.setBoxTilt((t) => (t > 8.2 ? Math.sin((t - 8.2) * 2.1) * 0.05 : 0));

    a._at(0.45, () => {
      a.spawnWaveBones({ edge: 'bottom', startOffset: 6, count: 20, spacing: 14, baseLen: 38, amp: 20, freq: 3.4, waveSpeed: 0.45, color: 'white', life: 4.5 });
      a.spawnPulseRing({ cx: CX, cy: CY, radius: 16, maxRadius: 165, speed: 90, gapAngle: 0, gapWidth: 1.4, color: 'cyan' });
    });

    a._at(2.15, () => a.setArenaFlip(true, '▼ FLIP #1! ▼'));

    a._at(3.55, (_, api) => {
      a.waveBones = [];
      a.blackoutFlash = 0.12;
      audio.blackout();
      api.setSoulMode('green');
    });
    scheduleSpearVolley(a, opts, [
      { t: 3.85, dir: 'up', speed: 220, dist: 190, color: 'cyan' },
      { t: 4.25, dir: 'left', speed: 220, dist: 190, color: 'red' },
      { t: 4.65, dir: 'down', speed: 220, dist: 190, color: 'cyan' },
      { t: 5.05, dir: 'right', speed: 190, dist: 190, color: 'green' }
    ]);

    a._at(6.05, (_, api) => {
      a.spears = [];
      a.setArenaFlip(false, '▲ FLIP #2! ▲');
      api.setSoulMode('yellow');
    });
    scheduleCrackedRow(a, opts, 6.65, { count: 6, h: 18, vy: 76, hp: 2 });

    a._at(8.55, (_, api) => {
      a.destructibles = [];
      api.slamSoul('down');
      a.spawnWarning({ x: L + 3, y: B - 28, w: a.targetBoxW - 6, h: 25, duration: 0.62, label: '!' });
    });
    a._at(9.20, () => {
      for (let bx = L + 6; bx < R - 10; bx += 14) a.spawnBone({ x: bx, y: B - 22, w: 9, h: 22, life: 0.25 });
    });
    a._at(10.15, (_, api) => {
      api.setSoulMode('red');
      a.spawnBlaster({ startX: CX - 64, startY: T - 170, x: CX - 64, y: T - 70, angle: 0, scale: 0.96, chargeTime: 0.74, fireTime: 0.44 });
      a.spawnBlaster({ startX: CX + 64, startY: T - 170, x: CX + 64, y: T - 70, angle: 0, scale: 0.96, chargeTime: 0.74, fireTime: 0.44 });
    });
  },

  // 23. Phase 5 Grand Finale: Still Undercooked (All Mechanics Medley)
  lastNightApocalypse(a, opts) {
    a.targetBoxW = 304;
    a.targetBoxH = 168;
    a.initialSoulMode = 'red';
    a.duration = 12.8;
    a.gasterActive = true;

    const L = a.boxLeft(opts);
    const R = a.boxRight(opts);
    const T = a.boxTop(opts);
    const B = a.boxBottom(opts);
    const CX = a.boxCenterX(opts);
    const CY = a.boxCenterY(opts);
    const ch = a.diffCharge.bind(a);

    a._at(0.15, () => a.setFourthWallMessage('five minutes longer on medium heat.', 2.4));

    // Act 1: Waving Ocean + Pendulum + Flip
    a._at(0.35, () => {
      a.spawnWaveBones({ edge: 'bottom', startOffset: 6, count: 21, spacing: 14, baseLen: 40, amp: 20, freq: 3.4, waveSpeed: 0.45, color: 'white', life: 3.6 });
      a.spawnPendulum({ pivotX: CX, pivotY: T, length: 98, maxAngle: 0.7, freq: 2.8, color: 'white', life: 3.6 });
    });

    // Act 2: Green Shield Volleys (Upside Down!)
    a._at(3.95, (_, api) => {
      a.waveBones = [];
      a.pendulums = [];
      a.setArenaFlip(true, '▼ GRAND FLIP! ▼');
      api.setSoulMode('green');
    });
    scheduleSpearVolley(a, opts, [
      { t: 4.35, dir: 'up', speed: 235, dist: 190, color: 'cyan' },
      { t: 4.70, dir: 'right', speed: 235, dist: 190, color: 'red' },
      { t: 5.05, dir: 'down', speed: 235, dist: 190, color: 'cyan' },
      { t: 5.40, dir: 'left', speed: 195, dist: 190, color: 'green' },
      { t: 5.80, dir: 'up', speed: 235, dist: 190, color: 'red' }
    ]);

    // Act 3: Flip upright -> Yellow Breakout + Ricochet
    a._at(6.55, (_, api) => {
      a.spears = [];
      a.setArenaFlip(false, '▲ UPRIGHT FINALE ▲');
      api.setSoulMode('yellow');
    });
    scheduleCrackedRow(a, opts, 7.05, { count: 6, h: 18, vy: 76, hp: 2 });

    // Act 4: Blue Slam + Paired Diamond Blasters
    a._at(9.05, (_, api) => {
      a.destructibles = [];
      a.shots = [];
      api.slamSoul('down');
      a.spawnWarning({ x: L + 3, y: B - 28, w: a.targetBoxW - 6, h: 25, duration: 0.60, label: '!' });
    });
    a._at(9.68, () => {
      for (let bx = L + 6; bx < R - 10; bx += 14) a.spawnBone({ x: bx, y: B - 22, w: 9, h: 22, life: 0.25 });
    });

    a._at(10.50, (_, api) => {
      api.setSoulMode('red');
      a.spawnPulseRing({ cx: CX, cy: CY, radius: 16, maxRadius: 165, speed: 94, gapAngle: Math.PI / 2, gapWidth: 1.45, color: 'cyan' });
      a.spawnBlaster({ startX: CX - 70, startY: T - 170, x: CX - 70, y: T - 70, angle: 0, scale: 0.98, chargeTime: ch(0.74), fireTime: 0.44 });
      a.spawnBlaster({ startX: CX + 70, startY: T - 170, x: CX + 70, y: T - 70, angle: 0, scale: 0.98, chargeTime: ch(0.74), fireTime: 0.44 });
    });
  }
};
