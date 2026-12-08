// UNDERCOOKED — Complete 5-Phase Battle Engine

import { audio } from './audio.js';
import { ATTACK_META, ATTACK_NAMES, AttackRunner } from './attacks.js';
import { ARMORS, DEFAULT_INVENTORY, WEAPONS } from './equipment.js';
export { ARMORS, WEAPONS };
import {
  SOUL_SKINS,
  drawBattleBackdrop,
  drawBattleButton,
  drawGasterBlaster,
  drawGasterOverlay,
  drawGasterUnbound,
  drawKnifeSlash,
  drawSansBattle,
  drawSoul,
  drawSoulShard,
  drawSoulTrail
} from './sprites.js';

const BUTTON_LABELS = ['FIGHT', 'ACT', 'ITEM', 'MERCY'];
const BUTTON_XS = [32, 185, 345, 498];
const BUTTON_Y = 428;

const ACHIEVEMENTS_STORAGE_KEY = 'undercooked_achievements_v1';
const LEGACY_ACHIEVEMENTS_KEY = 'undertale_last_night_achievements_v1';
const ENDLESS_BEST_STORAGE_KEY = 'undercooked_endless_best_v1';
const LEGACY_ENDLESS_BEST_KEY = 'undertale_last_night_endless_best_v1';
const ENDLESS_BOARD_STORAGE_KEY = 'undercooked_endless_board_v1';
const LEGACY_ENDLESS_BOARD_KEY = 'undertale_last_night_endless_board_v1';
const NOHIT_STORAGE_KEY = 'undercooked_nohit_v1';
const LEGACY_NOHIT_KEY = 'undertale_last_night_nohit_v1';
const RESETS_STORAGE_KEY = 'undercooked_resets_v1';
const LEGACY_RESETS_KEY = 'undertale_last_night_resets_v1';
const DIFFICULTY_STORAGE_KEY = 'undercooked_difficulty_v1';
const LEGACY_DIFFICULTY_KEY = 'undertale_last_night_difficulty_v1';
const BINGO_STORAGE_KEY = 'undercooked_bingo_v1';
const LEGACY_BINGO_KEY = 'undertale_nafg_bingo_v1';

export const AU_BINGO_DEFS = [
  { id: 'yellow_hall', label: 'Yellow Hallway' },
  { id: 'flaming_eye', label: 'Glowing Blue Eye' },
  { id: 'phase_two', label: 'Unnecessary Phase 2' },
  { id: 'undyne_shield', label: 'Borrowed Undyne Shield' },
  { id: 'mettaton_gun', label: 'Borrowed Mettaton Gun' },
  { id: 'edgy_scar', label: 'Dramatic Chest Scar' },
  { id: 'gaster_cameo', label: 'Uninvited Gaster' },
  { id: 'muffet_webs', label: 'Borrowed Muffet Webs' },
  { id: 'upside_down', label: 'Upside-Down Flip' }
];

export const DIFFICULTIES = {
  normal: {
    id: 'normal',
    label: 'NORMAL',
    shortLabel: 'NORM',
    speedMult: 0.90,
    dmgMult: 0.80,
    krMult: 0.75,
    tempoMult: 0.96,
    color: '#4ade80'
  },
  hard: {
    id: 'hard',
    label: 'HARD',
    shortLabel: 'HARD',
    speedMult: 1.08,
    dmgMult: 1.25,
    krMult: 1.25,
    tempoMult: 1.05,
    color: '#f97316'
  },
  nightmare: {
    id: 'nightmare',
    label: 'NIGHTMARE',
    shortLabel: 'NMARE',
    speedMult: 1.20,
    dmgMult: 1.50,
    krMult: 1.50,
    tempoMult: 1.12,
    color: '#e879f9'
  }
};

export const ACHIEVEMENT_DEFS = [
  { id: 'Wave Rider', title: 'Wave Rider', desc: 'Graze past bone hazards closely to shave Dash cooldown.' },
  { id: 'Shield Master', title: 'Shield Master', desc: 'Block 4+ incoming spears cleanly in Green mode.' },
  { id: 'Sharpshooter', title: 'Sharpshooter', desc: 'Shatter 3+ barricades in Yellow shooter waves.' },
  { id: 'Untouchable Turn', title: 'Untouchable Turn', desc: 'Survive any single attack pattern without taking damage.' },
  { id: 'Phase 1 Cleared', title: 'Phase 1 Cleared', desc: 'Break through his first guard.' },
  { id: 'Gaster Challenger', title: 'Cracks in the Script', desc: 'Reach the uninvited fourth phase.' },
  { id: 'Dawn Savior', title: 'Back to 2015', desc: 'Finish the parody and remember the original.' },
  { id: 'Master of the Night', title: 'Master of the Corridor', desc: 'No-Hit 5 patterns or survive all 24 in Boss Rush.' },
  { id: 'Web Dancer', title: 'Thread Walker', desc: 'Clear a Purple 3-rail wave without getting hit.' },
  { id: 'Style Legend', title: 'Precision Edge', desc: 'Reach Style Rank S or SS during battle.' },
  { id: 'Void Sovereign', title: 'Too Many Phases', desc: 'Outlast Phase 5.' },
  { id: 'Ironman Legend', title: 'Ironman Legend', desc: 'Survive an attack at 1 HP in Ironman mode.' },
  { id: 'Hardcore Survivor', title: 'Hardcore Survivor', desc: 'Finish any run on HARD or NIGHTMARE.' },
  { id: 'Nightmare Sovereign', title: 'Nightmare Sovereign', desc: 'Finish NIGHTMARE difficulty cleanly.' },
  { id: 'Perfect Striker', title: 'Perfect Striker', desc: 'Land a dead-center strike on the FIGHT reticle.' },
  { id: 'Topsy-Turvy', title: 'Broken Horizon', desc: 'Survive a full 180-degree inversion without damage.' },
  { id: 'True Original Fan', title: 'Knows When to Stop', desc: 'Walk away cleanly through Mercy.' },
  { id: 'AU Bingo Master', title: 'Pattern Observer', desc: 'Witness all core mechanics across the encounter.' }
];

const FLAVOR_TEXTS = {
  1: [
    '* You feel your sins crawling on your back.',
    '* Darkness settles heavily over the corridor.',
    '* His expression never moves. His eye watches every twitch.',
    '* Nothing about this gaze expects mercy.'
  ],
  2: [
    '* Blood stains his coat, yet he still refuses to fall.',
    '* His cracked skull leaks a hollow, uneven breathing.',
    '* The air grows suffocatingly heavy.',
    '* Every parry rings sharper than the last.'
  ],
  3: [
    '* Half his face is gone. Whatever stands before you is only malice.',
    '* A cracked human SOUL trembles in his grip.',
    '* The battle box itself shudders under unseen pressure.'
  ],
  4: [
    '* ...Wait. Phase four? Really? Does anyone know when to stop?',
    '* Four SOUL modes in one fight. Somebody definitely skipped balancing.',
    '* At least original Undertale ended cleanly after one battle.'
  ],
  5: [
    '* Five phases deep for what started as one hallway encounter.',
    '* Survive the final course and go replay 2015 Undertale.',
    '* Everything left in the pantry got dumped onto one screen.'
  ]
};

const SANS_SPEECH_BY_TURN = [
  "turn back now, anomaly. i won't let you tear down this timeline again.",
  "the corridor remembers every reset you left behind.",
  "try to keep your footing. the floor won't stay beneath you for long.",
  "nowhere left to hide in a box this small.",
  "you want a real fight? then survive what's coming.",
  "you kept swinging... didn't you. look what's left of my skull.",
  "not even the blade gets through anymore. hold your ground.",
  "the wind in here cuts straight through bone.",
  "don't blink. one mistake ends everything you built.",
  "every light goes out eventually. including yours.",
  "shatter your own way out if you can still aim.",
  "even upside down... i am still watching you.",
  "there is nothing left holding this world together.",
  "...huff... wait. is there really a phase four queued after this?",
  "...yep. phase four. nobody ever knows how to finish a fan game.",
  "armored walls plus ricochets! Toby finished original Undertale faster than this fight.",
  "gravity slams upside down. missing the 2015 original yet?",
  "four SOUL colors in eleven seconds. whoever coded this never tested it.",
  "shrink ray and shockwaves... unless someone left a spare phase five behind the door.",
  "...MY APPEARANCE HERE WAS CONTRACTUALLY OBLIGATED.",
  "...HANGING PURPLE WEBS UPSIDE DOWN WAS NOT IN MY JOB DESCRIPTION.",
  "...A CROSSWIND IN THE VOID?! DO YOU KNOW WHAT THIS DOES TO MY COAT?",
  "...TWO SCREEN FLIPS IN ONE TURN. AT LEAST WE REMOVED THE TP BAR.",
  "...STILL UNDERCOOKED. CONGRATULATIONS. PLEASE GO PLAY THE ORIGINAL GAME NOW."
];

export class BattleEngine {
  constructor(callbacks = {}) {
    this.onVictory = callbacks.onVictory || (() => {});
    this.onReturnTitle = callbacks.onReturnTitle || (() => {});
    this.onOpenAttackSelect = callbacks.onOpenAttackSelect || callbacks.onReturnTitle || (() => {});

    this.runner = new AttackRunner();
    this.assistMode = false;
    this.difficulty = this._loadDifficulty();

    this.unlockedAchievements = this._loadAchievements();
    this.bingoChecked = this._loadBingo();
    this.achievementQueue = [];
    this.endlessBestWave = this._loadEndlessBest();
    this.endlessLeaderboard = this._loadEndlessLeaderboard();
    this.noHitAttacks = this._loadNoHitAttacks();
    this.resetCount = this._loadResetCount();
    this.modifiers = {
      ironman: false,
      hyperSpeed: false,
      invertedGravity: false,
      mirrorBox: false
    };
    this.soulSkin = 'classic';
    this.hasVoidKey = true;

    this.resetBattle({ skipResetCount: true });
  }

  _loadDifficulty() {
    if (typeof localStorage === 'undefined') return 'hard';
    try {
      const raw = localStorage.getItem(DIFFICULTY_STORAGE_KEY) || localStorage.getItem(LEGACY_DIFFICULTY_KEY);
      return raw && DIFFICULTIES[raw] ? raw : 'hard';
    } catch {
      return 'hard';
    }
  }

  _saveDifficulty() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(DIFFICULTY_STORAGE_KEY, this.difficulty);
    } catch {
      // Ignore storage errors
    }
  }

  setDifficulty(diffId) {
    if (!DIFFICULTIES[diffId]) return DIFFICULTIES[this.difficulty] || DIFFICULTIES.hard;
    this.difficulty = diffId;
    this._saveDifficulty();
    return DIFFICULTIES[diffId];
  }

  _loadResetCount() {
    if (typeof localStorage === 'undefined') return 0;
    try {
      const raw = localStorage.getItem(RESETS_STORAGE_KEY) || localStorage.getItem(LEGACY_RESETS_KEY);
      const val = raw ? Number(raw) : 0;
      return Number.isFinite(val) && val >= 0 ? val : 0;
    } catch {
      return 0;
    }
  }

  _saveResetCount() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(RESETS_STORAGE_KEY, String(this.resetCount));
    } catch {
      // Ignore storage errors
    }
  }

  _loadNoHitAttacks() {
    if (typeof localStorage === 'undefined') return new Set();
    try {
      const raw = localStorage.getItem(NOHIT_STORAGE_KEY) || localStorage.getItem(LEGACY_NOHIT_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? new Set(arr.filter((n) => Number.isInteger(n))) : new Set();
    } catch {
      return new Set();
    }
  }

  _saveNoHitAttacks() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(NOHIT_STORAGE_KEY, JSON.stringify([...this.noHitAttacks]));
    } catch {
      // Ignore storage quota errors
    }
  }

  _loadAchievements() {
    if (typeof localStorage === 'undefined') return new Set();
    try {
      const raw = localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY) || localStorage.getItem(LEGACY_ACHIEVEMENTS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? new Set(arr) : new Set();
    } catch {
      return new Set();
    }
  }

  _saveAchievements() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify([...this.unlockedAchievements]));
    } catch {
      // Ignore storage quota errors
    }
  }

  _loadBingo() {
    if (typeof localStorage === 'undefined') return new Set();
    try {
      const raw = localStorage.getItem(BINGO_STORAGE_KEY) || localStorage.getItem(LEGACY_BINGO_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? new Set(arr) : new Set();
    } catch {
      return new Set();
    }
  }

  _saveBingo() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(BINGO_STORAGE_KEY, JSON.stringify([...this.bingoChecked]));
    } catch {
      // Ignore storage quota errors
    }
  }

  markBingo(id) {
    if (!id || !AU_BINGO_DEFS.some((d) => d.id === id)) return;
    if (!this.bingoChecked.has(id)) {
      this.bingoChecked.add(id);
      this._saveBingo();
    }
    const ids = AU_BINGO_DEFS.map((d) => d.id);
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    if (lines.some((ln) => ln.every((i) => this.bingoChecked.has(ids[i])))) {
      this.unlockAchievement('AU Bingo Master');
    }
  }

  _loadEndlessBest() {
    if (typeof localStorage === 'undefined') return 1;
    try {
      const raw = localStorage.getItem(ENDLESS_BEST_STORAGE_KEY) || localStorage.getItem(LEGACY_ENDLESS_BEST_KEY);
      const val = raw ? Number(raw) : 1;
      return Number.isFinite(val) && val >= 1 ? val : 1;
    } catch {
      return 1;
    }
  }

  _saveEndlessBest() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(ENDLESS_BEST_STORAGE_KEY, String(this.endlessBestWave));
    } catch {
      // Ignore storage errors
    }
  }

  _loadEndlessLeaderboard() {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(ENDLESS_BOARD_STORAGE_KEY) || localStorage.getItem(LEGACY_ENDLESS_BOARD_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.slice(0, 5) : [];
    } catch {
      return [];
    }
  }

  recordEndlessRun(wave, rank = 'C') {
    if (!Number.isFinite(wave) || wave < 1) return;
    this.endlessLeaderboard = [
      ...this.endlessLeaderboard,
      { wave, rank, date: new Date().toLocaleDateString() }
    ]
      .sort((a, b) => b.wave - a.wave)
      .slice(0, 5);
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(ENDLESS_BOARD_STORAGE_KEY, JSON.stringify(this.endlessLeaderboard));
      } catch {
        // Ignore storage errors
      }
    }
  }

  unlockAchievement(title) {
    if (!title || this.unlockedAchievements.has(title)) return;
    this.unlockedAchievements.add(title);
    this._saveAchievements();
    audio.achievement();
    this.achievementQueue.push({
      title,
      timer: 3.3,
      maxTimer: 3.3
    });
  }

  _phaseForTurnIndex(idx) {
    if (idx >= 19) return 5;
    if (idx >= 14) return 4;
    if (idx >= 10) return 3;
    if (idx >= 5) return 2;
    return 1;
  }

  _pickNextEndlessAttackIndex(firstWave = false) {
    if (!this.endlessBag || this.endlessBag.length === 0) {
      const pool = Array.from({ length: Math.max(1, ATTACK_NAMES.length - 5) }, (_, k) => k + 5);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      this.endlessBag = pool;
    }
    if (firstWave && this.endlessStartPhase === 4) {
      const p4Idx = this.endlessBag.findIndex((i) => i >= 14);
      if (p4Idx >= 0) {
        return this.endlessBag.splice(p4Idx, 1)[0];
      }
    }
    let next = this.endlessBag.pop();
    if (next === this.endlessCurrentAttackIndex && this.endlessBag.length > 0) {
      this.endlessBag.unshift(next);
      next = this.endlessBag.pop();
    }
    return next;
  }

  resetBattle(options = {}) {
    const turnByPhase = { 1: 0, 2: 5, 3: 10, 4: 14, 5: 19 };

    if (!options.skipResetCount) {
      this.resetCount = (this.resetCount || 0) + 1;
      this._saveResetCount();
    }
    this.usedMouseThisBattle = false;
    this.metaCalloutsUsed = new Set();
    this.buttonOrder = [0, 1, 2, 3];

    if (options.difficulty && DIFFICULTIES[options.difficulty]) {
      this.difficulty = options.difficulty;
      this._saveDifficulty();
    }
    if (options.modifiers) {
      this.modifiers = { ...this.modifiers, ...options.modifiers };
    }
    if (options.soulSkin && SOUL_SKINS[options.soulSkin]) {
      this.soulSkin = options.soulSkin;
    }
    if (typeof options.hasVoidKey === 'boolean') {
      this.hasVoidKey = options.hasVoidKey;
    }

    this.practiceAttackIndex = Number.isInteger(options.practiceAttackIndex)
      ? Math.max(0, Math.min(ATTACK_NAMES.length - 1, options.practiceAttackIndex))
      : null;
    this.endlessMode = Boolean(options.endless) && this.practiceAttackIndex === null;
    this.bossRushMode = Boolean(options.bossRush) && this.practiceAttackIndex === null && !this.endlessMode;
    this.customSpeedMult = Number.isFinite(options.customSpeedMult)
      ? Math.max(0.5, Math.min(2.0, options.customSpeedMult))
      : 1.0;
    this.endlessWave = 1;
    this.endlessStartPhase = options.phase || 4;
    this.endlessBag = [];
    this.endlessCurrentAttackIndex = 14;

    let startPhase = options.phase || 1;
    if (this.practiceAttackIndex !== null) {
      this.turnIndex = this.practiceAttackIndex;
      startPhase = this._phaseForTurnIndex(this.turnIndex);
    } else if (this.endlessMode) {
      this.endlessCurrentAttackIndex = this._pickNextEndlessAttackIndex(true);
      this.turnIndex = this.endlessCurrentAttackIndex;
      startPhase = this.endlessStartPhase;
    } else if (this.bossRushMode) {
      this.turnIndex = 0;
      startPhase = 1;
    } else {
      this.turnIndex = turnByPhase[startPhase] ?? 0;
    }

    this.time = 0;
    this.state = 'INTRO_TRANSITION';
    this.introTimer = 0;

    this.phase = startPhase;
    if (startPhase >= 2) {
      this.markBingo('phase_two');
      this.markBingo('flaming_eye');
    }
    if (startPhase >= 3) this.markBingo('edgy_scar');
    if (startPhase >= 4) this.markBingo('gaster_cameo');
    this._pendingTurnAdvance = 1;
    this.trucePoints = 0;
    this.hitsTaken = 0;
    this.turnHitsTaken = 0;
    this.turnsTaken = 0;

    // Style Rank & Combat Juice state
    this.styleScore = 0;
    this.styleRank = 'C';
    this.styleCombo = 0;
    this.hitstopTimer = 0;
    this.slowMoTimer = 0;
    this.chromaticTimer = 0;
    this.particles = [];
    this.soulTrail = [];
    this.slashArcs = [];

    // Equipment
    this.weaponName = options.weapon && WEAPONS[options.weapon] ? options.weapon : 'Real Knife';
    this.armorName = options.armor && ARMORS[options.armor] ? options.armor : 'The Locket';

    // Player stats
    const ironmanOn = Boolean(this.modifiers?.ironman);
    if (ironmanOn) this.assistMode = false;
    this.stats = {
      name: options.name || 'FRISK',
      lv: 19,
      hp: ironmanOn ? 1 : (options.hp ?? 92),
      maxHp: ironmanOn ? 1 : (options.maxHp ?? 92),
      kr: 0
    };
    this.inventory = options.inventory
      ? options.inventory.map((it) => ({ ...it }))
      : DEFAULT_INVENTORY();

    // Combat Modifiers (TP removed cleanly — Dash & Item Attacks drive offense)
    this.shieldBarrier = false;
    this.breatheCooldown = 0;
    this.usedBreatheThisTurn = false;
    this.arenaFlipAngle = 0;
    this.itemOpeningDelay = 0;
    this.spawnPanCrumbs = 0;
    this.touchDrag = { active: false, lastX: 0, lastY: 0 };
    this.voidInterventionPending = false;
    this.totalBlocks = 0;
    this.yellowShotsFired = 0;
    this.usedYellowThisTurn = false;
    this.sawGasterThisTurn = false;
    this.popups = [];
    this.soulTransitionRing = null;

    this.krTimer = 0;
    this.invulnTimer = 0;
    this.krShieldActive = false;
    this.spawnGreenBonus = false;
    this.tauntSpeedBoost = false;

    // Sans visual state
    this.sans = {
      x: 320,
      y: 205,
      expression: startPhase >= 4 ? 'gaster' : startPhase >= 2 ? 'blueEye' : 'normal',
      pose: 'pockets',
      dodgeOffsetX: 0,
      dodgeTimer: 0,
      flashAlpha: 0,
      hurtShake: 0,
      parryTimer: 0,
      sweat: startPhase >= 2,
      sleeping: false,
      defeated: false
    };

    // Battle Box dimensions & dynamic offset
    this.baseBoxCX = 320;
    this.baseBoxCY = 308;
    this.boxOffsetX = 0;
    this.boxOffsetY = 0;
    this.box = {
      x: 42,
      y: 238,
      w: 556,
      h: 150,
      targetX: 42,
      targetY: 238,
      targetW: 556,
      targetH: 150
    };

    // SOUL Physics (red | blue | green | yellow | purple)
    this.soul = {
      x: 320,
      y: 315,
      vx: 0,
      vy: 0,
      mode: 'red',
      gravity: 'down',
      shieldDir: 'up',
      webLine: 1,
      dashTimer: 0,
      dashCooldown: 0,
      dashDirX: 0,
      dashDirY: 0,
      shotCooldown: 0,
      chargeTimer: 0,
      grazeFlashTimer: 0,
      grounded: false,
      speed: 172,
      inputMoving: false,
      slamJumpLock: 0,
      requireFreshJump: false,
      shieldLockedOut: false
    };

    // Menu Navigation
    this.menuIndex = 0; // 0: FIGHT, 1: ACT, 2: ITEM, 3: MERCY
    this.subIndex = 0;
    this.itemPage = 0;

    // Tactical / Attack Item Buffs & VFX
    this.itemSpeedMult = 1.0;
    this.itemDurationMult = 1.0;
    this.starNovaCharges = 0;
    this.itemEffects = [];

    // Menu Bone Hazards (Phase 2+ Player Menu & Item Menu)
    this.menuBone = {
      active: false,
      x: 620,
      vx: -140,
      hitCooldown: 0
    };
    this.itemMenuBones = {
      active: false,
      x: 590,
      vx: -175,
      row: 0,
      hitCooldown: 0
    };

    // Fight Bar & Slash
    this.fightBar = {
      pos: 0, // -1 .. 1
      dir: 1,
      active: false,
      timer: 0,
      slashTimer: 0,
      showMiss: false,
      damageText: 'MISS',
      damageTimer: 0
    };

    // Dialogue & Speech Bubbles
    this.flavorText = (FLAVOR_TEXTS[this.phase] || FLAVOR_TEXTS[1])[0];
    this.boxDialogue = { text: '', charIdx: 0, timer: 0, onDone: null };
    this.sansBubble = { text: '', charIdx: 0, timer: 0, onDone: null };

    // Climax Sleep Interactive State
    this.climaxSleep = {
      active: false,
      timer: 0,
      choice: null // 'fight' | 'mercy'
    };

    // Game Over Shatter
    this.gameOver = {
      timer: 0,
      shattered: false,
      shards: [],
      choiceIdx: 0
    };

    // Victory Summary
    this.victory = {
      ending: 'truce',
      rank: 'A',
      choiceIdx: 0
    };

    // Single-Attack Practice Clear
    this.practiceClear = {
      choiceIdx: 0,
      noHit: false
    };

    this.screenShake = 0;
    this.phaseBannerTimer = 0;
    this.phaseBannerText = '';
    this.paused = false;
    this.pauseChoice = 0;

    // Track BGM
    const bgmMap = { 1: 'phase1', 2: 'phase2', 3: 'phase3', 4: 'phase4', 5: 'phase5' };
    audio.setTempoMult?.(this.modifiers?.hyperSpeed ? 1.16 : 1.0);
    audio.playBGM(bgmMap[this.phase] || 'phase1');
  }

  _spawnParticles(x, y, color = '#ffffff', count = 8, speed = 110) {
    for (let i = 0; i < count; i++) {
      const a = (i / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.5;
      const spd = speed * (0.45 + Math.random() * 0.85);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 2 + (i % 3) * 2,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6
      });
    }
  }

  _refreshStyleRank() {
    const prev = this.styleRank;
    if (this.styleScore >= 1200) this.styleRank = 'SS';
    else if (this.styleScore >= 720) this.styleRank = 'S';
    else if (this.styleScore >= 420) this.styleRank = 'A';
    else if (this.styleScore >= 180) this.styleRank = 'B';
    else this.styleRank = 'C';
    if (this.styleRank !== prev && (this.styleRank === 'S' || this.styleRank === 'SS')) {
      this.unlockAchievement('Style Legend');
      audio.rankUp?.();
    }
  }

  addScreenShake(amount) {
    this.screenShake = Math.max(this.screenShake, amount);
  }

  addPopup(x, y, text, color = '#ffffff') {
    this.popups.push({
      x,
      y,
      text,
      color,
      vy: -36,
      timer: 0.95,
      maxTimer: 0.95
    });
  }

  setBoxOffset(ox = 0, oy = 0) {
    this.boxOffsetX = ox;
    this.boxOffsetY = oy;
    this.box.targetX = this.baseBoxCX + ox - this.box.targetW / 2;
    this.box.targetY = this.baseBoxCY + oy - this.box.targetH / 2;
  }

  setBoxSize(w, h) {
    const nw = Math.max(118, Math.round(w));
    const nh = Math.max(106, Math.round(h));
    this.box.targetW = nw;
    this.box.targetH = nh;
    this.box.targetX = this.baseBoxCX + (this.boxOffsetX || 0) - nw / 2;
    this.box.targetY = this.baseBoxCY + (this.boxOffsetY || 0) - nh / 2;
  }

  setSoulMode(mode, gravity = 'down') {
    const prevMode = this.soul.mode;
    const prevGrav = this.soul.gravity;
    this.soul.mode = mode;
    this.runner.currentSoulMode = mode;
    if (mode !== 'yellow') {
      this.soul.chargeTimer = 0;
    }
    if (mode !== prevMode) {
      const ringColors = {
        red: '#ff1e1e',
        blue: '#2ce8f5',
        green: '#4ade80',
        yellow: '#ffef3f',
        purple: '#d946ef'
      };
      this.soulTransitionRing = {
        timer: 0.45,
        maxTimer: 0.45,
        color: ringColors[mode] || '#ffffff'
      };
    }
    if (mode === 'green') this.markBingo('undyne_shield');
    else if (mode === 'yellow') this.markBingo('mettaton_gun');
    else if (mode === 'purple') this.markBingo('muffet_webs');
    if (mode === 'blue') {
      let g = gravity;
      if (this.modifiers?.invertedGravity) {
        const flip = { down: 'up', up: 'down', left: 'right', right: 'left' };
        g = flip[g] || g;
      }
      this.soul.gravity = g;
      if (prevMode !== 'blue' || prevGrav !== g) {
        this.soul.grounded = false;
      }
    } else if (mode === 'purple') {
      this.soul.vx = 0;
      this.soul.vy = 0;
      this.soul.grounded = false;
      this.soul.webLine = 1;
      const rails = this.runner.getWebLines(this.box);
      this.soul.y = rails[1] ?? (this.box.y + this.box.h * 0.5);
    } else {
      this.soul.vx = 0;
      this.soul.vy = 0;
      this.soul.grounded = false;
      if (mode === 'green') {
        this.soul.shieldDir = this.soul.shieldDir || 'up';
      }
    }
  }

  slamSoul(dir) {
    let effDir = dir;
    if (this.modifiers?.invertedGravity) {
      const flip = { down: 'up', up: 'down', left: 'right', right: 'left' };
      effDir = flip[dir] || dir;
    }
    this.soul.mode = 'blue';
    this.runner.currentSoulMode = 'blue';
    this.soul.gravity = effDir;
    this.soul.grounded = false;
    this.soul.slamJumpLock = 0.09;
    this.soul.requireFreshJump = true;
    const slamSpeed = 620;
    if (effDir === 'down') {
      this.soul.vy = slamSpeed;
      this.sans.pose = 'slamDown';
    } else if (effDir === 'up') {
      this.soul.vy = -slamSpeed;
      this.sans.pose = 'slamUp';
    } else if (effDir === 'left') {
      this.soul.vx = -slamSpeed;
      this.sans.pose = 'slamLeft';
    } else if (effDir === 'right') {
      this.soul.vx = slamSpeed;
      this.sans.pose = 'slamRight';
    }
    this.sans.expression = 'blueEye';
    audio.slam();
    this.addScreenShake(8);
  }

  enterClimaxSleep() {
    if (this.endlessMode || this.practiceAttackIndex !== null || this.bossRushMode) {
      this.runner.finished = true;
      return;
    }
    this.state = 'CLIMAX_SLEEP';
    this.climaxSleep.active = true;
    this.climaxSleep.timer = 0;
    this.climaxSleep.choice = null;
    this.boxOffsetX = 0;
    this.boxOffsetY = 0;
    this.box.targetW = 240;
    this.box.w = 240;
    this.box.targetX = 200;
    this.box.x = 200;
    this.sans.expression = 'sleeping';
    this.sans.pose = 'pockets';
    this.sans.sleeping = true;
    this.soul.mode = 'red';
    this.runner.bones = [];
    this.runner.blasters = [];
    this.runner.warnings = [];
    audio.stopBGM();
  }

  _restartCurrentMode() {
    const shared = {
      name: this.stats.name,
      maxHp: this.stats.maxHp,
      weapon: this.weaponName,
      armor: this.armorName,
      customSpeedMult: this.customSpeedMult,
      difficulty: this.difficulty,
      modifiers: { ...this.modifiers },
      soulSkin: this.soulSkin,
      hasVoidKey: this.hasVoidKey
    };
    if (this.practiceAttackIndex !== null) {
      this.resetBattle({ ...shared, practiceAttackIndex: this.practiceAttackIndex });
    } else if (this.endlessMode) {
      this.resetBattle({ ...shared, endless: true, phase: this.endlessStartPhase });
    } else if (this.bossRushMode) {
      this.resetBattle({ ...shared, bossRush: true });
    } else {
      this.resetBattle({ ...shared, phase: this.phase });
    }
  }

  update(dt, input) {
    if (this.state === 'DEFEND_ATTACK') {
      if (this.paused) {
        if (input.justPressed('ArrowUp') || input.justPressed('KeyW')) {
          this.pauseChoice = (this.pauseChoice + 2) % 3;
          audio.menuMove();
        } else if (input.justPressed('ArrowDown') || input.justPressed('KeyS')) {
          this.pauseChoice = (this.pauseChoice + 1) % 3;
          audio.menuMove();
        } else if (input.justPressed('KeyP') || input.justPressed('Escape')) {
          this.paused = false;
          audio.menuMove();
        } else if (input.justPressed('KeyZ') || input.justPressed('Enter')) {
          audio.menuSelect();
          if (this.pauseChoice === 0) {
            this.paused = false;
          } else if (this.pauseChoice === 1) {
            this._restartCurrentMode();
          } else {
            this.paused = false;
            this.onReturnTitle();
          }
        }
        return;
      }
      if (input.justPressed('KeyP') || input.justPressed('Escape')) {
        this.paused = true;
        this.pauseChoice = 0;
        audio.menuMove();
        return;
      }
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }
    const rawDt = dt;
    if (this.slowMoTimer > 0) {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - rawDt);
      dt = dt * 0.58;
    }
    this.time += dt;

    if (this.chromaticTimer > 0) {
      this.chromaticTimer = Math.max(0, this.chromaticTimer - rawDt);
    }
    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - rawDt * 28);
    }
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
    if (this.soul.dashTimer > 0) {
      this.soul.dashTimer = Math.max(0, this.soul.dashTimer - dt);
    }
    if (this.soul.dashCooldown > 0) {
      this.soul.dashCooldown = Math.max(0, this.soul.dashCooldown - dt);
    }
    if (this.soul.grazeFlashTimer > 0) {
      this.soul.grazeFlashTimer = Math.max(0, this.soul.grazeFlashTimer - dt);
    }
    if (this.soul.shotCooldown > 0) {
      this.soul.shotCooldown = Math.max(0, this.soul.shotCooldown - dt);
    }
    if (this.soul.slamJumpLock > 0) {
      this.soul.slamJumpLock = Math.max(0, this.soul.slamJumpLock - dt);
    }
    if (this.phaseBannerTimer > 0) {
      this.phaseBannerTimer = Math.max(0, this.phaseBannerTimer - rawDt);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * rawDt;
      p.y += p.vy * rawDt;
      p.life -= rawDt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.soulTrail.length - 1; i >= 0; i--) {
      this.soulTrail[i].life -= rawDt;
      if (this.soulTrail[i].life <= 0) this.soulTrail.splice(i, 1);
    }
    for (let i = this.slashArcs.length - 1; i >= 0; i--) {
      this.slashArcs[i].timer -= rawDt;
      if (this.slashArcs[i].timer <= 0) this.slashArcs.splice(i, 1);
    }
    if (this.soulTransitionRing) {
      this.soulTransitionRing.timer -= dt;
      if (this.soulTransitionRing.timer <= 0) {
        this.soulTransitionRing = null;
      }
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.y += p.vy * dt;
      p.timer -= dt;
      if (p.timer <= 0) {
        this.popups.splice(i, 1);
      }
    }
    if (this.achievementQueue.length > 0) {
      this.achievementQueue[0].timer -= dt;
      if (this.achievementQueue[0].timer <= 0) {
        this.achievementQueue.shift();
      }
    }
    if (this.sans.flashAlpha > 0) {
      this.sans.flashAlpha = Math.max(0, this.sans.flashAlpha - dt * 3);
    }
    if (this.sans.hurtShake > 0) {
      this.sans.hurtShake = Math.max(0, this.sans.hurtShake - dt * 30);
    }
    if (this.sans.parryTimer > 0) {
      this.sans.parryTimer = Math.max(0, this.sans.parryTimer - rawDt);
    }
    if (this.fightBar.damageTimer > 0) {
      this.fightBar.damageTimer -= dt;
      if (this.fightBar.damageTimer <= 0) {
        this.fightBar.showMiss = false;
      }
    }

    // Smooth Battle Box morphing
    const boxLerp = Math.min(1, dt * 13);
    this.box.x += (this.box.targetX - this.box.x) * boxLerp;
    this.box.y += (this.box.targetY - this.box.y) * boxLerp;
    this.box.w += (this.box.targetW - this.box.w) * boxLerp;
    this.box.h += (this.box.targetH - this.box.h) * boxLerp;

    // Dodge animation return
    if (this.sans.dodgeTimer > 0) {
      this.sans.dodgeTimer -= dt;
      const t = this.sans.dodgeTimer;
      this.sans.dodgeOffsetX = Math.sin((t / 0.55) * Math.PI) * -72;
      if (this.sans.dodgeTimer <= 0) {
        this.sans.dodgeOffsetX = 0;
      }
    }

    // KARMA tick down during active fight
    if (
      this.state !== 'GAME_OVER' &&
      this.state !== 'VICTORY_SUMMARY' &&
      this.state !== 'PRACTICE_CLEAR' &&
      this.state !== 'INTRO_TRANSITION' &&
      this.stats.kr > 0
    ) {
      this.krTimer += dt;
      if (this.krTimer >= 0.26) {
        this.krTimer = 0;
        if (this.stats.hp > 1) {
          this.stats.hp -= 1;
          this.stats.kr = Math.max(0, this.stats.kr - 1);
          audio.krTick();
        } else {
          this.stats.kr = 0;
        }
      }
    }

    // Item projectile & blast VFX timers
    if (this.itemEffects && this.itemEffects.length > 0) {
      for (let i = this.itemEffects.length - 1; i >= 0; i--) {
        this.itemEffects[i].timer += dt;
        if (this.itemEffects[i].timer >= this.itemEffects[i].duration) {
          this.itemEffects.splice(i, 1);
        }
      }
    }

    switch (this.state) {
      case 'INTRO_TRANSITION':
        this.introTimer += dt;
        if (this.practiceAttackIndex !== null || this.bossRushMode) {
          if (this.introTimer >= 0.45) {
            this._startDefendAttack();
          }
        } else if (this.introTimer >= 0.65) {
          this._enterPlayerMenu();
        }
        break;
      case 'PLAYER_MENU':
        this._updatePlayerMenu(dt, input);
        break;
      case 'FIGHT_AIM':
        this._updateFightAim(dt, input);
        break;
      case 'FIGHT_SLASH':
        this._updateFightSlash(dt);
        break;
      case 'ACT_MENU':
        this._updateActMenu(input);
        break;
      case 'ITEM_MENU':
        this._updateItemMenu(dt, input);
        break;
      case 'MERCY_MENU':
        this._updateMercyMenu(input);
        break;
      case 'DIALOGUE_TEXT':
        this._updateBoxDialogue(dt, input);
        break;
      case 'SANS_SPEECH':
        this._updateSansSpeech(dt, input);
        break;
      case 'DEFEND_ATTACK':
        this._updateDefendAttack(dt, input);
        break;
      case 'CLIMAX_SLEEP':
        this._updateClimaxSleep(dt, input);
        break;
      case 'GAME_OVER':
        this._updateGameOver(dt, input);
        break;
      case 'VICTORY_SUMMARY':
        this._updateVictory(input);
        break;
      case 'PRACTICE_CLEAR':
        this._updatePracticeClear(input);
        break;
    }
  }

  _enterPlayerMenu() {
    this.state = 'PLAYER_MENU';
    this.arenaFlipAngle = 0;
    this.touchDrag.active = false;
    this.usedBreatheThisTurn = false;
    this.boxOffsetX = 0;
    this.boxOffsetY = 0;
    this.box.targetX = 42;
    this.box.targetY = 238;
    this.box.targetW = 556;
    this.box.targetH = 150;
    this.soul.mode = 'red';

    if (!this.sans.sleeping && !this.sans.defeated) {
      this.sans.pose = 'pockets';
      this.sans.expression = this.phase >= 4 ? 'gaster' : this.phase >= 2 ? 'tired' : 'normal';
    }

    const pool = FLAVOR_TEXTS[this.phase] || FLAVOR_TEXTS[1];
    if (this.phase >= 2 && !this.sans.sleeping && this.practiceAttackIndex === null && this.turnsTaken % 3 === 2) {
      this.flavorText =
        this.turnsTaken % 2 === 0
          ? `* Attempt #${Math.max(1, this.resetCount)}. Still zero plans to add a TP meter.`
          : '* Gaster checks his pocket watch to see why this battle is five phases long.';
    } else {
      this.flavorText = pool[this.turnsTaken % pool.length];
    }

    // 4th-Wall Button Scrambler in Phase 3+
    this.buttonOrder = [0, 1, 2, 3];
    if (
      this.phase >= 3 &&
      !this.sans.sleeping &&
      this.practiceAttackIndex === null &&
      !this.bossRushMode &&
      this.turnsTaken > 0
    ) {
      const order = [0, 1, 2, 3];
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      if (order[0] === 0 && order[1] === 1 && order[2] === 2 && order[3] === 3) {
        [order[0], order[3]] = [order[3], order[0]];
      }
      this.buttonOrder = order;
      this.addPopup(320, 382, 'BUTTONS SHUFFLED!', '#c084fc');
      audio.fourthWallGlitch?.();
    }

    // Activate subtle Menu Bone Hazard in Phase 2+ (not in single-attack practice)
    this.menuBone.active = this.phase >= 2 && !this.sans.sleeping && this.practiceAttackIndex === null;
    this.menuBone.x = 640;
    this.menuBone.vx = this.phase >= 4 ? -195 : this.phase === 3 ? -165 : -130;
    this.menuBone.hitCooldown = 0;
  }

  _updatePlayerMenu(dt, input) {
    if (input.justPressed('ArrowLeft') || input.justPressed('KeyA')) {
      this.menuIndex = (this.menuIndex + 3) % 4;
      audio.menuMove();
    } else if (input.justPressed('ArrowRight') || input.justPressed('KeyD')) {
      this.menuIndex = (this.menuIndex + 1) % 4;
      audio.menuMove();
    }

    // Menu bone hazard update
    if (this.menuBone.active) {
      this.menuBone.x += this.menuBone.vx * dt;
      if (this.menuBone.x < -30) this.menuBone.x = 660;
      if (this.menuBone.hitCooldown > 0) this.menuBone.hitCooldown -= dt;

      const cursorX = BUTTON_XS[this.menuIndex] + 16;
      if (
        this.menuBone.hitCooldown <= 0 &&
        Math.abs(cursorX - (this.menuBone.x + 8)) < 14
      ) {
        this.menuBone.hitCooldown = 0.65;
        if (!this.assistMode && this.stats.hp > 1) {
          this.stats.hp = Math.max(1, this.stats.hp - 1);
          audio.hurt();
          this.addPopup(cursorX, BUTTON_Y - 16, '-1 HP', '#ff4c4c');
        }
      }
    }

    if (input.justPressed('KeyZ') || input.justPressed('Enter')) {
      audio.menuSelect();
      this.subIndex = 0;
      const actionId = this.buttonOrder ? (this.buttonOrder[this.menuIndex] ?? this.menuIndex) : this.menuIndex;
      if (actionId === 0) {
        this.state = 'FIGHT_AIM';
        this.fightBar.pos = -1;
        this.fightBar.dir = 1;
        this.fightBar.active = true;
      } else if (actionId === 1) {
        this.state = 'ACT_MENU';
      } else if (actionId === 2) {
        this.itemPage = 0;
        this.state = 'ITEM_MENU';
        this.itemMenuBones.active = this.phase >= 2 && !this.sans.sleeping && this.practiceAttackIndex === null;
        this.itemMenuBones.x = 590;
        this.itemMenuBones.vx = this.phase >= 4 ? -235 : this.phase === 3 ? -205 : -175;
        this.itemMenuBones.row = 0;
        this.itemMenuBones.hitCooldown = 0.25;
      } else if (actionId === 3) {
        this.state = 'MERCY_MENU';
      }
    }
  }

  _updateFightAim(dt, input) {
    if (input.justPressed('KeyX') || input.justPressed('Escape')) {
      audio.menuMove();
      this._enterPlayerMenu();
      return;
    }

    this.fightBar.pos += this.fightBar.dir * 2.25 * dt;
    if (this.fightBar.pos >= 1.05) {
      // Missed completely without pressing
      this._triggerFightSlash(false);
      return;
    }

    if (input.justPressed('KeyZ') || input.justPressed('Enter')) {
      this._triggerFightSlash(true);
    }
  }

  _triggerFightSlash(swung) {
    this.state = 'FIGHT_SLASH';
    this.fightBar.slashTimer = 0.65;
    if (swung) {
      audio.slash();
      this.slashArcs.push({
        x: this.sans.x,
        y: this.sans.y - 68,
        timer: 0.42,
        maxTimer: 0.42,
        color: this.phase >= 5 ? '#e879f9' : '#ff2a2a'
      });
      if (this.sans.sleeping) {
        if (
          this.phase < 4 &&
          !this.bossRushMode &&
          !this.endlessMode &&
          this.practiceAttackIndex === null
        ) {
          // Phase 3 climax interrupted by Void Intervention -> Phase 4
          this.sans.pose = 'damaged';
          this.sans.expression = 'gaster';
          this.sans.hurtShake = 14;
          this.sans.flashAlpha = 0.85;
          this.sans.sleeping = false;
          this.sans.defeated = false;
          this.voidInterventionPending = true;
          this.fightBar.damageText = 'BLOCKED';
          this.fightBar.showMiss = true;
          this.fightBar.damageTimer = 1.2;
          this.fightBar.slashTimer = 0.95;
          audio.gasterSpeak();
        } else if (
          this.phase === 4 &&
          this.hasVoidKey &&
          !this.bossRushMode &&
          !this.endlessMode &&
          this.practiceAttackIndex === null
        ) {
          // Secret Void Key shatters Phase 4 -> Phase 5
          this.sans.pose = 'damaged';
          this.sans.expression = 'cracked';
          this.sans.hurtShake = 18;
          this.sans.flashAlpha = 0.95;
          this.sans.sleeping = false;
          this.sans.defeated = false;
          this.voidUnboundPending = true;
          this.fightBar.damageText = 'SHATTERED';
          this.fightBar.showMiss = true;
          this.fightBar.damageTimer = 1.3;
          this.fightBar.slashTimer = 1.05;
          this.hitstopTimer = 0.08;
          this.chromaticTimer = 0.35;
          this._spawnParticles(this.sans.x, this.sans.y - 50, '#e879f9', 16, 160);
          audio.gasterUnboundRoar?.();
        } else {
          // Final Climax fatal hit!
          this.sans.pose = 'damaged';
          this.sans.expression = 'cracked';
          this.sans.hurtShake = 18;
          this.sans.flashAlpha = 0.9;
          this.sans.defeated = true;
          this.fightBar.damageText = '9999999';
          this.fightBar.showMiss = true;
          this.fightBar.damageTimer = 1.4;
          this.hitstopTimer = 0.08;
          this._spawnParticles(this.sans.x, this.sans.y - 50, '#ff4c4c', 18, 175);
          audio.hit();
        }
      } else {
        const isPerfectCrit = Math.abs(this.fightBar.pos) <= 0.11;
        if (isPerfectCrit) {
          this.breatheCooldown = 0;
          this.soul.dashCooldown = 0;
          this.styleScore += 220;
          this._refreshStyleRank();
          this.itemDurationMult = Math.min(this.itemDurationMult, 0.90);
          this.unlockAchievement('Perfect Striker');
        }

        if (this.phase === 2) {
          // Authentic Last Breath Phase 2 Bone-Parry * CLANG!
          this.sans.parryTimer = 0.68;
          this.sans.hurtShake = 7;
          this.sans.flashAlpha = 0.32;
          this.sans.expression = 'blueEye';
          this.hitstopTimer = 0.045;
          this.addScreenShake(6);
          this._spawnParticles(this.sans.x, this.sans.y - 64, '#ffef3f', 12, 155);
          audio.parryClang?.();
          this.fightBar.damageText = 'BLOCKED';
          this.fightBar.showMiss = true;
          this.fightBar.damageTimer = 0.95;
          this.fightBar.slashTimer = 0.72;
        } else if (this.phase >= 3) {
          // Phase 3+ Tense Bone Parry / Glancing Evade
          this.sans.parryTimer = 0.56;
          this.sans.hurtShake = 9;
          this.sans.flashAlpha = 0.36;
          this.hitstopTimer = 0.04;
          this.addScreenShake(5);
          this._spawnParticles(this.sans.x, this.sans.y - 64, '#ff3838', 10, 145);
          audio.parryClang?.();
          this.fightBar.damageText = this.phase === 3 ? 'DEFLECTED' : 'MISS';
          this.fightBar.showMiss = true;
          this.fightBar.damageTimer = 0.95;
          this.fightBar.slashTimer = 0.7;
        } else {
          // Phase 1 Classic Undertale Sidestep MISS (clean, serious, zero arcade cheese)
          this.sans.dodgeTimer = 0.55;
          this.sans.pose = 'pockets';
          this.sans.expression = isPerfectCrit ? 'dark' : 'normal';
          this.fightBar.damageText = 'MISS';
          this.fightBar.showMiss = true;
          this.fightBar.damageTimer = 0.95;
        }
      }
    } else {
      this.fightBar.damageText = 'MISS';
      this.fightBar.showMiss = true;
      this.fightBar.damageTimer = 0.7;
    }
  }

  _updateFightSlash(dt) {
    this.fightBar.slashTimer -= dt;
    if (this.fightBar.slashTimer <= 0) {
      if (this.voidUnboundPending) {
        this.voidUnboundPending = false;
        this.turnIndex = 19;
        this._pendingTurnAdvance = 1;
        this._syncPhaseFromTurnIndex();
        this._showSansSpeech(
          '* ...SURPRISE PHASE FIVE. SOMEBODY REALLY SHOULD HAVE TURNED OFF THE STOVE.',
          () => this._startDefendAttack()
        );
      } else if (this.voidInterventionPending) {
        this.voidInterventionPending = false;
        this.turnIndex = 14;
        this._pendingTurnAdvance = 1;
        this._syncPhaseFromTurnIndex();
        this._showSansSpeech(
          "* ...yep. gaster blocked the ending for phase 4. classic fan-game budgeting.",
          () => this._startDefendAttack()
        );
      } else if (this.sans.defeated) {
        this._finishVictory(this.phase >= 5 ? 'void_unbound' : 'strike');
      } else {
        this._advanceTurnAfterAction(1);
      }
    }
  }

  _updateActMenu(input) {
    const acts = ['Check', 'Talk', 'Breathe', 'Press On'];
    if (input.justPressed('KeyX') || input.justPressed('Escape')) {
      audio.menuMove();
      this._enterPlayerMenu();
      return;
    }
    if (
      input.justPressed('ArrowLeft') ||
      input.justPressed('KeyA') ||
      input.justPressed('ArrowRight') ||
      input.justPressed('KeyD')
    ) {
      this.subIndex = this.subIndex ^ 1;
      audio.menuMove();
    } else if (input.justPressed('ArrowUp') || input.justPressed('ArrowDown') || input.justPressed('KeyW') || input.justPressed('KeyS')) {
      this.subIndex = this.subIndex ^ 2;
      audio.menuMove();
    } else if (input.justPressed('KeyZ') || input.justPressed('Enter')) {
      const act = acts[this.subIndex];
      if (act === 'Check') {
        audio.menuSelect();
        const atk = this.phase >= 3 ? '99' : '1';
        const def = this.phase >= 2 ? '?' : '1';
        const flavorCheck =
          this.phase <= 2
            ? '* The easiest enemy. Will not let you leave here alive.'
            : this.phase === 3
              ? '* Holding on by nothing but fractured bones and a stolen SOUL.'
              : '* Honestly, someone bolted way too many phases onto one fight.';
        this._showBoxDialogue(
          `* SANS  ${atk} ATK  ${def} DEF${this.shieldBarrier ? '  [GUARD]' : ''}\n${flavorCheck}`,
          () => this._enterPlayerMenu()
        );
      } else if (act === 'Talk') {
        audio.menuSelect();
        if (this.endlessMode) {
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 5);
          this.stats.kr = Math.max(0, this.stats.kr - 4);
          this._showBoxDialogue(
            '* You ask why there is no end to this.\n* Sans says nothing... (+5 HP)',
            () => this._advanceTurnAfterAction(1)
          );
        } else if (this.phase <= 3) {
          this.trucePoints += 1;
          this._showBoxDialogue(
            '* You try to speak.\n* He stares straight through you in dead silence.',
            () => this._advanceTurnAfterAction(1)
          );
        } else {
          this.trucePoints += 1;
          const line =
            this.trucePoints >= 3
              ? '* You admit original 2015 Undertale is still undefeated.\n* Sans nods slowly... MERCY -> Skip Parody is unlocked!'
              : `* You ask why every fan game needs five phases.\n* "keeps the thumbnail artist busy," Sans mutters. (${this.trucePoints}/3)`;
          this._showBoxDialogue(line, () => this._advanceTurnAfterAction(1));
        }
      } else if (act === 'Breathe') {
        if (this.usedBreatheThisTurn) {
          audio.menuMove();
          this._showBoxDialogue(
            '* Already caught your breath this turn!\n* Pick FIGHT, another ACT, or an ITEM.',
            () => { this.state = 'ACT_MENU'; }
          );
          return;
        }
        if (this.breatheCooldown > 0) {
          audio.menuMove();
          this._showBoxDialogue(
            `* Focus recovery cooling down (${this.breatheCooldown} turn${this.breatheCooldown > 1 ? 's' : ''} left).`,
            () => { this.state = 'ACT_MENU'; }
          );
          return;
        }
        this.usedBreatheThisTurn = true;
        this.breatheCooldown = 2;
        if (this.stats.hp >= this.stats.maxHp && this.stats.kr <= 0) {
          this.shieldBarrier = true;
          audio.shieldBlock();
          this.addPopup(330, 386, 'FOCUS GUARD!', '#38bdf8');
          this._showBoxDialogue(
            '* Deep breath at full HP! A clear Focus Guard forms around you.\n* Next hit absorbed! (Free action)',
            () => this._enterPlayerMenu()
          );
        } else {
          const beforeHp = this.stats.hp;
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 14);
          this.stats.kr = Math.max(0, this.stats.kr - 8);
          const gained = this.stats.hp - beforeHp;
          audio.heal();
          this.addPopup(330, 386, `+${gained} HP`, '#4ade80');
          this._showBoxDialogue(
            `* You steady your breathing amidst all the screen gimmicks.\n* Recovered ${gained} HP & cooled KARMA! (Free action)`,
            () => this._enterPlayerMenu()
          );
        }
      } else if (act === 'Press On') {
        audio.menuSelect();
        this.tauntSpeedBoost = true;
        this._showBoxDialogue(
          this.phase <= 3
            ? '* You refuse to slow down.\n* His eye flares colder (+2 turns).'
            : '* You tap your wristwatch at the extra phases.\n* Sans speeds things along (+2 turns).',
          () => this._advanceTurnAfterAction(2)
        );
      }
    }
  }

  _updateItemMenu(dt, input) {
    if (dt && typeof dt === 'object' && !input) {
      input = dt;
      dt = 1 / 60;
    }
    if (this.itemMenuBones?.active) {
      this.itemMenuBones.x += this.itemMenuBones.vx * dt;
      if (this.itemMenuBones.x < this.box.x + 8) {
        this.itemMenuBones.x = this.box.x + this.box.w - 16;
        this.itemMenuBones.row ^= 1;
      }
      if (this.itemMenuBones.hitCooldown > 0) {
        this.itemMenuBones.hitCooldown -= dt;
      }
    }

    if (input.justPressed('KeyX') || input.justPressed('Escape')) {
      this.itemMenuBones.active = false;
      audio.menuMove();
      this._enterPlayerMenu();
      return;
    }
    if (this.inventory.length === 0) return;

    const totalPages = Math.max(1, Math.ceil(this.inventory.length / 4));
    this.itemPage = Math.max(0, Math.min(totalPages - 1, this.itemPage));
    const pageStart = this.itemPage * 4;
    const pageItems = this.inventory.slice(pageStart, pageStart + 4);
    const count = pageItems.length;
    if (this.subIndex >= count) this.subIndex = Math.max(0, count - 1);

    if (this.itemMenuBones?.active && this.itemMenuBones.hitCooldown <= 0) {
      const col = this.subIndex % 2;
      const row = Math.floor(this.subIndex / 2);
      const cursorX = this.box.x + 36 + col * 255;
      if (row === this.itemMenuBones.row && Math.abs(cursorX - (this.itemMenuBones.x + 10)) < 16) {
        this.itemMenuBones.hitCooldown = 0.65;
        if (!this.assistMode && this.stats.hp > 1) {
          this.stats.hp = Math.max(1, this.stats.hp - 1);
          audio.hurt();
          this.addPopup(cursorX, this.box.y + 30 + row * 40, '-1 HP', '#ff4c4c');
        }
      }
    }

    if (input.justPressed('KeyQ') || input.justPressed('PageUp')) {
      this.itemPage = (this.itemPage - 1 + totalPages) % totalPages;
      this.subIndex = 0;
      audio.menuMove();
    } else if (input.justPressed('KeyE') || input.justPressed('PageDown')) {
      this.itemPage = (this.itemPage + 1) % totalPages;
      this.subIndex = 0;
      audio.menuMove();
    } else if (input.justPressed('ArrowLeft') || input.justPressed('KeyA')) {
      if (this.subIndex % 2 === 0 && totalPages > 1) {
        this.itemPage = (this.itemPage - 1 + totalPages) % totalPages;
        this.subIndex = 0;
      } else {
        this.subIndex = Math.max(0, this.subIndex - 1);
      }
      audio.menuMove();
    } else if (input.justPressed('ArrowRight') || input.justPressed('KeyD')) {
      if ((this.subIndex % 2 === 1 || this.subIndex + 1 >= count) && totalPages > 1) {
        this.itemPage = (this.itemPage + 1) % totalPages;
        this.subIndex = 0;
      } else if (this.subIndex + 1 < count) {
        this.subIndex += 1;
      }
      audio.menuMove();
    } else if (
      input.justPressed('ArrowUp') ||
      input.justPressed('ArrowDown') ||
      input.justPressed('KeyW') ||
      input.justPressed('KeyS')
    ) {
      const next = this.subIndex ^ 2;
      if (next < count) {
        this.subIndex = next;
        audio.menuMove();
      }
    } else if (input.justPressed('KeyZ') || input.justPressed('Enter')) {
      this.itemMenuBones.active = false;
      const actualIdx = pageStart + this.subIndex;
      const item = this.inventory.splice(actualIdx, 1)[0];

      if (item.effect === 'pan_toss') {
        audio.panClang?.();
        this.itemEffects.push({
          kind: 'pan_toss',
          timer: 0,
          duration: 0.72,
          x: 320,
          y: 312,
          tx: this.sans.x,
          ty: this.sans.y - 54
        });
        this.styleScore += 200;
        this._refreshStyleRank();
        this.itemOpeningDelay = Math.max(this.itemOpeningDelay, 1.0);
        this.spawnPanCrumbs = Math.max(this.spawnPanCrumbs, 3);
        this.itemSpeedMult = Math.min(this.itemSpeedMult, 0.90);
        this.sans.dodgeTimer = 0.55;
        this.sans.pose = 'shrug';
        this.sans.expression = 'wink';
        this._spawnParticles(this.sans.x, this.sans.y - 52, '#f59e0b', 14, 150);
        this.addPopup(this.sans.x, this.sans.y - 84, 'CLANG! +3 CRUMBS', '#f59e0b');
        this._showBoxDialogue(
          `* Clang! You hurled the ${item.name}! Sans barely ducked the cookware!\n* Softens opening wave & drops 3 green +5 HP crumbs!`,
          () => this._advanceTurnAfterAction(1)
        );
        return;
      }

      if (item.effect === 'hotdog_stack') {
        audio.itemBlast?.();
        this.itemEffects.push({
          kind: 'hotdog_stack',
          timer: 0,
          duration: 0.75,
          x: 320,
          y: 300,
          tx: this.sans.x,
          ty: this.sans.y - 58
        });
        this.starNovaCharges = Math.max(this.starNovaCharges, 4);
        this.styleScore += 180;
        this._refreshStyleRank();
        this.hitstopTimer = 0.04;
        this.addScreenShake(4);
        this._spawnParticles(this.sans.x, this.sans.y - 50, '#ffef3f', 14, 155);
        this.addPopup(320, 232, 'HEAD SHIELD x4 ARMED!', '#ffef3f');
        this._showBoxDialogue(
          `* Balanced a ridiculous ${item.name} onto your defense!\n* Head Shield armed: destroys up to 4 incoming bones next wave!`,
          () => this._advanceTurnAfterAction(1)
        );
        return;
      }

      if (item.effect === 'pasta') {
        audio.chronoSlow?.();
        this.itemEffects.push({ kind: 'pasta', timer: 0, duration: 0.72, x: 320, y: 300 });
        const beforeHp = this.stats.hp;
        this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + (item.heal || 20));
        this.stats.kr = 0;
        const gained = this.stats.hp - beforeHp;
        this.itemSpeedMult = Math.min(this.itemSpeedMult, 0.74);
        this._spawnParticles(320, 300, '#38bdf8', 14, 130);
        this.addPopup(320, 232, `AL DENTE! 0.74x SPD`, '#38bdf8');
        this._showBoxDialogue(
          `* Ate suspiciously chill ${item.name}. Recovered ${gained} HP & purged KR!\n* Time feels sluggish: Sans's next barrage runs at 0.74x speed!`,
          () => this._advanceTurnAfterAction(1)
        );
        return;
      }

      if (item.effect === 'boomerang') {
        audio.itemThrow?.();
        this.itemEffects.push({
          kind: 'boomerang',
          timer: 0,
          duration: 0.76,
          x: 320,
          y: 312,
          tx: this.sans.x,
          ty: this.sans.y - 54
        });
        this.styleScore += 220;
        this._refreshStyleRank();
        this.itemDurationMult = Math.min(this.itemDurationMult, 0.75);
        this.sans.dodgeTimer = 0.55;
        this.sans.pose = 'shrug';
        this.sans.expression = 'tired';
        this._spawnParticles(this.sans.x, this.sans.y - 52, '#e879f9', 14, 155);
        this.addPopup(this.sans.x, this.sans.y - 84, 'SKIP +2 & -25% WAVE!', '#e879f9');
        this._showBoxDialogue(
          `* You flung the ${item.name}—it banked off the hallway pillar!\n* Skips ahead +2 turns & trims the next pattern by 25%!`,
          () => this._advanceTurnAfterAction(2)
        );
        return;
      }

      if (item.effect === 'ketchup') {
        audio.ketchupPop?.();
        this.itemEffects.push({
          kind: 'ketchup',
          timer: 0,
          duration: 0.72,
          x: 320,
          y: 310,
          tx: this.sans.x,
          ty: this.sans.y - 46
        });
        const beforeHp = this.stats.hp;
        this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + item.heal);
        this.stats.kr = 0;
        const gained = this.stats.hp - beforeHp;
        this.trucePoints += 1;
        this.itemDurationMult = Math.min(this.itemDurationMult, 0.80);
        this.sans.pose = 'shrug';
        this.sans.expression = 'wink';
        this.addPopup(this.sans.x, this.sans.y - 84, 'FAIR TRADE.', '#ff4c4c');
        this._showBoxDialogue(
          `* Tossed Grillby's ${item.name}! +${gained} HP & cleared KARMA!\n* Sans catches it: "alright, 20% shorter turn. spare me later?" (+1 Mercy)`,
          () => this._advanceTurnAfterAction(1)
        );
        return;
      }

      const weaponSpec = WEAPONS[this.weaponName] || WEAPONS['Real Knife'];
      const healAmount = item.heal + (weaponSpec.itemHealBonus || 0);
      const krClear = Math.floor(item.heal * 0.5) + (weaponSpec.itemKrClearBonus || 0);
      const beforeHp = this.stats.hp;
      this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + healAmount);
      this.stats.kr = Math.max(0, this.stats.kr - krClear);
      const gained = this.stats.hp - beforeHp;
      audio.heal();
      const maxStr = this.stats.hp >= this.stats.maxHp ? 'Your HP was maxed out.' : `Recovered ${gained} HP!`;
      const panNote = weaponSpec.itemHealBonus ? ' (Pan bonus!)' : '';
      this._showBoxDialogue(
        `* You ate the ${item.name}.${panNote}\n* ${item.desc}\n* ${maxStr}`,
        () => this._advanceTurnAfterAction(1) // Advance smoothly into the next pattern instead of repeating!
      );
    }
  }

  _updateMercyMenu(input) {
    if (input.justPressed('KeyX') || input.justPressed('Escape')) {
      audio.menuMove();
      this._enterPlayerMenu();
      return;
    }
    if (input.justPressed('KeyZ') || input.justPressed('Enter')) {
      audio.menuSelect();
      const canSpare =
        !this.endlessMode &&
        this.practiceAttackIndex === null &&
        ((this.phase >= 4 && this.trucePoints >= 3) ||
          this.sans.sleeping ||
          (this.phase === 4 && this.turnIndex >= 18 && !this.hasVoidKey) ||
          this.turnIndex >= ATTACK_NAMES.length - 1);
      if (canSpare) {
        this.unlockAchievement('True Original Fan');
        this._showBoxDialogue(
          '* You stop indulging five-phase fan-game escalation and step away.\n* Sans lowers his hand: "smart call. go play the 2015 original."',
          () => this._finishVictory('truce')
        );
      } else {
        this.sans.expression = this.phase <= 3 ? 'dark' : 'wink';
        this.sans.pose = 'pockets';
        this._pendingTurnAdvance = 1;
        const msg = this.endlessMode
          ? "no mercy here."
          : this.phase <= 3
            ? "sparing me won't erase what you did."
            : this._pickFourthWallSpeech("want out? agree with me 3x under ACT -> Talk first.");
        this._showSansSpeech(msg, () => this._startDefendAttack());
      }
    }
  }

  _showBoxDialogue(text, onDone) {
    this.state = 'DIALOGUE_TEXT';
    this.boxDialogue = {
      text,
      charIdx: 0,
      timer: 0,
      onDone
    };
  }

  _updateBoxDialogue(dt, input) {
    const bd = this.boxDialogue;
    if (bd.charIdx < bd.text.length) {
      bd.timer += dt;
      while (bd.timer >= 1 / 46 && bd.charIdx < bd.text.length) {
        bd.timer -= 1 / 46;
        const ch = bd.text[bd.charIdx];
        bd.charIdx++;
        if (ch !== ' ' && ch !== '\n') audio.textBlip('narrator');
      }
      if (input.justPressed('KeyX') || input.justPressed('ShiftLeft') || input.justPressed('ShiftRight')) {
        bd.charIdx = bd.text.length;
      }
      return;
    }

    if (input.justPressed('KeyZ') || input.justPressed('Enter')) {
      audio.menuMove();
      const cb = bd.onDone;
      if (cb) cb();
    }
  }

  _syncPhaseFromTurnIndex() {
    if (this.endlessMode || this.practiceAttackIndex !== null) return;
    const prevPhase = this.phase;
    this.phase = this._phaseForTurnIndex(this.turnIndex);

    if (this.phase !== prevPhase) {
      if (this.phase >= 2) {
        this.markBingo('phase_two');
        this.markBingo('flaming_eye');
      }
      if (this.phase >= 3) this.markBingo('edgy_scar');
      if (this.phase >= 4) this.markBingo('gaster_cameo');
      if (prevPhase === 1 && this.phase >= 2) {
        this.unlockAchievement('Phase 1 Cleared');
      }
      if (this.phase >= 4) {
        this.unlockAchievement('Gaster Challenger');
      }
      audio.phaseShift();
      const bgmMap = { 1: 'phase1', 2: 'phase2', 3: 'phase3', 4: 'phase4', 5: 'phase5' };
      audio.transitionToBGM?.(bgmMap[this.phase] || 'phase3') || audio.playBGM(bgmMap[this.phase] || 'phase3');
      const bannerByPhase = {
        2: 'PHASE 2: SHATTERED RESOLVE',
        3: 'PHASE 3: LAST FRACTURE',
        4: 'PHASE 4: WAIT... AGAIN?!',
        5: 'PHASE 5: STILL UNDERCOOKED'
      };
      this.phaseBannerText = bannerByPhase[this.phase] || 'PHASE SHIFT';
      this.phaseBannerTimer = 2.6;
      this.sans.sweat = true;
    }
  }

  _pickFourthWallSpeech(baseSpeech) {
    if (this.phase <= 3) return baseSpeech;
    if (!this.metaCalloutsUsed) this.metaCalloutsUsed = new Set();
    if (this.assistMode && !this.metaCalloutsUsed.has('assist') && this.turnsTaken >= 1) {
      this.metaCalloutsUsed.add('assist');
      audio.fourthWallGlitch?.();
      return "assist mode ON? honestly, zero judgment. nobody came here for an unfair test.";
    }
    if (audio.muted && !this.metaCalloutsUsed.has('mute') && this.turnsTaken >= 1) {
      this.metaCalloutsUsed.add('mute');
      return "muted the synth tracks? fair enough. Toby's original OST is kind of a tough act to follow.";
    }
    if (this.usedMouseThisBattle && !this.metaCalloutsUsed.has('mouse') && this.turnsTaken >= 1) {
      this.metaCalloutsUsed.add('mouse');
      return "playing by mouse or touchscreen? cool, i'll just quietly move the buttons around next menu.";
    }
    if (this.resetCount >= 3 && !this.metaCalloutsUsed.has('resets') && this.turnIndex >= 2) {
      this.metaCalloutsUsed.add('resets');
      return `attempt #${this.resetCount}. remember: original Undertale is still sitting right there being great.`;
    }
    return baseSpeech;
  }

  _advanceTurnAfterAction(progress = 1) {
    this.turnsTaken += 1;
    if (this.endlessMode) {
      this._pendingTurnAdvance = 1;
      const speech = SANS_SPEECH_BY_TURN[this.endlessCurrentAttackIndex] || SANS_SPEECH_BY_TURN[14];
      this._showSansSpeech(this._pickFourthWallSpeech(speech), () => this._startDefendAttack());
      return;
    }
    if (this.bossRushMode) {
      this._pendingTurnAdvance = 1;
      this._startDefendAttack();
      return;
    }
    if (this.practiceAttackIndex !== null) {
      this._pendingTurnAdvance = 0;
      this._startDefendAttack();
      return;
    }

    this._pendingTurnAdvance = progress;
    const baseSpeech = SANS_SPEECH_BY_TURN[this.turnIndex] || SANS_SPEECH_BY_TURN[0];
    const speech = progress >= 1 ? this._pickFourthWallSpeech(baseSpeech) : baseSpeech;
    this._showSansSpeech(speech, () => this._startDefendAttack());
  }

  _showSansSpeech(text, onDone) {
    this.state = 'SANS_SPEECH';
    this.sans.expression = this.phase >= 4 ? 'gaster' : this.phase >= 2 ? 'blueEye' : 'normal';
    this.sansBubble = {
      text,
      charIdx: 0,
      timer: 0,
      onDone
    };
  }

  _updateSansSpeech(dt, input) {
    const sb = this.sansBubble;
    if (sb.charIdx < sb.text.length) {
      sb.timer += dt;
      while (sb.timer >= 1 / 42 && sb.charIdx < sb.text.length) {
        sb.timer -= 1 / 42;
        const ch = sb.text[sb.charIdx];
        sb.charIdx++;
        if (ch !== ' ' && ch !== '\n') audio.textBlip('sans');
      }
      if (input.justPressed('KeyX') || input.justPressed('ShiftLeft') || input.justPressed('ShiftRight')) {
        sb.charIdx = sb.text.length;
      }
      return;
    }

    if (input.justPressed('KeyZ') || input.justPressed('Enter')) {
      audio.menuMove();
      const cb = sb.onDone;
      if (cb) cb();
    }
  }

  _startDefendAttack() {
    this.state = 'DEFEND_ATTACK';
    this.menuBone.active = false;
    this.itemMenuBones.active = false;
    this.arenaFlipAngle = 0;
    this.touchDrag.active = false;
    if (this.breatheCooldown > 0) this.breatheCooldown -= 1;
    this.turnHitsTaken = 0;
    this.usedYellowThisTurn = false;
    this.sawGasterThisTurn = false;
    this.soul.shotCooldown = 0;
    this.soul.chargeTimer = 0;
    this.boxOffsetX = 0;
    this.boxOffsetY = 0;
    this.baseBoxCX = 320;
    this.baseBoxCY = 308;

    let attackIdx = this.turnIndex;
    if (this.practiceAttackIndex !== null) {
      attackIdx = this.practiceAttackIndex;
    } else if (this.endlessMode) {
      attackIdx = this.endlessCurrentAttackIndex;
    }
    this.activeAttackIdx = attackIdx;

    const attackId = ATTACK_NAMES[attackIdx] || 'openingBadTime';
    const meta = ATTACK_META[attackIdx];
    const attackPhase = meta ? meta.phase : this.phase;
    const boxCX = 320;
    const boxCY = 308;

    const diffSpec = DIFFICULTIES[this.difficulty] || DIFFICULTIES.hard;
    const baseMult = this.tauntSpeedBoost ? 1.15 : 1.0;
    const modSpeedMult = this.modifiers?.hyperSpeed ? 1.35 : 1.0;
    const endlessMult = this.endlessMode ? Math.min(1.42, 1.0 + (this.endlessWave - 1) * 0.03) : 1.0;
    const itemSpd = this.itemSpeedMult || 1.0;
    const itemDur = this.itemDurationMult || 1.0;
    const openDelay = this.itemOpeningDelay || 0;
    const crumbs = this.spawnPanCrumbs || 0;
    const speedMult = baseMult * modSpeedMult * endlessMult * diffSpec.speedMult * itemSpd * (this.customSpeedMult || 1.0);
    audio.setTempoMult?.(
      (this.modifiers?.hyperSpeed ? 1.16 : 1.0) * diffSpec.tempoMult * (this.stats.hp <= 24 ? 1.07 : 1.0)
    );

    this.runner.start(attackId, {
      phase: attackPhase,
      difficulty: this.difficulty,
      speedMult,
      durationMult: itemDur,
      itemOpeningDelay: openDelay,
      spawnPanCrumbs: crumbs,
      spawnGreenBonus: this.spawnGreenBonus,
      boxCX,
      boxCY
    });
    this.itemSpeedMult = 1.0;
    this.itemDurationMult = 1.0;
    this.itemOpeningDelay = 0;
    this.spawnPanCrumbs = 0;
    this.tauntSpeedBoost = false;
    this.spawnGreenBonus = false;
    this.soul.dashTimer = 0;
    this.soul.dashCooldown = 0;
    this.soulTrail = [];

    this.box.targetW = this.runner.targetBoxW;
    this.box.targetH = this.runner.targetBoxH;
    this.box.targetX = boxCX - this.runner.targetBoxW / 2;
    this.box.targetY = boxCY - this.runner.targetBoxH / 2;

    this.soul.x = boxCX;
    this.soul.y = boxCY;
    this.soul.vx = 0;
    this.soul.vy = 0;
    this.setSoulMode(this.runner.initialSoulMode, this.runner.initialGravity);

    if (this.phase === 4 || this.runner.gasterActive) {
      this.sawGasterThisTurn = true;
      this.unlockAchievement('Gaster Challenger');
    }
  }

  _updateDefendAttack(dt, input) {
    this._updateSoulPhysics(dt, input);
    if (this.soul.mode === 'yellow') {
      this.usedYellowThisTurn = true;
    }

    this.runner.update(dt, this);
    if (this.state !== 'DEFEND_ATTACK') return;

    this.arenaFlipAngle = this.runner.arenaFlip || 0;
    if (Math.abs(this.arenaFlipAngle) > 0.25) {
      this.markBingo('upside_down');
      this.runner.sawFlipThisTurn = true;
    }

    if (this.runner.gasterActive) {
      this.sawGasterThisTurn = true;
      if (this.phase >= 2) {
        this.unlockAchievement('Gaster Challenger');
      }
    }

    // Re-clamp after platforms, wind, or box morphing
    this._clampSoulInsideBox();

    // Hot Dog Stack Shield: vaporize nearby non-color bones or targets
    if (this.starNovaCharges > 0) {
      const sx = this.soul.x;
      const sy = this.soul.y;
      for (const b of this.runner.bones) {
        if (this.starNovaCharges <= 0) break;
        if (b.collected || b.color === 'green' || b.color === 'blue' || b.color === 'orange') continue;
        const cx = Math.max(b.x, Math.min(sx, b.x + b.w));
        const cy = Math.max(b.y, Math.min(sy, b.y + b.h));
        if (Math.hypot(sx - cx, sy - cy) < 20) {
          b.collected = true;
          this.starNovaCharges -= 1;
          this._spawnParticles(cx, cy, '#ffef3f', 7, 110);
          audio.targetBreak?.();
          this.addPopup(sx, sy - 18, `BLOCKED! (${this.starNovaCharges})`, '#ffef3f');
        }
      }
      if (this.starNovaCharges > 0 && this.runner.destructibles?.length) {
        for (let i = this.runner.destructibles.length - 1; i >= 0 && this.starNovaCharges > 0; i--) {
          const d = this.runner.destructibles[i];
          const cx = Math.max(d.x, Math.min(sx, d.x + d.w));
          const cy = Math.max(d.y, Math.min(sy, d.y + d.h));
          if (Math.hypot(sx - cx, sy - cy) < 22) {
            this.runner.destructibles.splice(i, 1);
            this.runner.targetsBroken += 1;
            this.starNovaCharges -= 1;
            this._spawnParticles(cx, cy, '#ffef3f', 7, 110);
            audio.targetBreak?.();
            this.addPopup(sx, sy - 18, `BLOCKED! (${this.starNovaCharges})`, '#ffef3f');
          }
        }
      }
    }

    // Check collisions
    const col = this.runner.checkCollisions(this.soul, this.box) || {};
    const { hit = false, healed = 0, grazed = 0, blocked = 0 } = col;

    if (healed > 0) {
      this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + healed);
      audio.heal();
      this.addPopup(this.soul.x, this.soul.y - 16, `+${healed} HP`, '#4ade80');
    }

    if (grazed > 0) {
      this.soul.dashCooldown = Math.max(0, this.soul.dashCooldown - 0.12 * grazed);
      this.soul.grazeFlashTimer = 0.14;
      this.styleCombo += grazed;
      const isCloseCall = this.soul.dashTimer > 0 || grazed >= 2;
      this.styleScore += (isCloseCall ? 65 : 35) * grazed;
      this._refreshStyleRank();
      if (isCloseCall) {
        this.slowMoTimer = 0.14;
        this.addPopup(this.soul.x, this.soul.y - 20, 'CLOSE CALL!', '#2ce8f5');
      }
      this._spawnParticles(this.soul.x, this.soul.y, '#70f8ff', 4, 70);
      this.unlockAchievement('Wave Rider');
    }

    if (blocked > 0) {
      this.totalBlocks += blocked;
      this.styleCombo += blocked;
      this.styleScore += 45 * blocked;
      this._refreshStyleRank();
      this._spawnParticles(this.soul.x, this.soul.y, '#4ade80', 5, 85);
      this.addPopup(this.soul.x, this.soul.y - 18, 'BLOCKED!', '#4ade80');
      if (this.totalBlocks >= 4) {
        this.unlockAchievement('Shield Master');
      }
    }

    if (this.runner.targetsBroken >= 3) {
      this.unlockAchievement('Sharpshooter');
    }

    if (hit && this.invulnTimer <= 0) {
      this._applyBulletHit();
      if (this.state === 'GAME_OVER') return;
    }

    if (this.runner.finished) {
      this.arenaFlipAngle = 0;
      this.touchDrag.active = false;
      this.krShieldActive = false;
      this.starNovaCharges = 0;

      const armorSpec = ARMORS[this.armorName] || ARMORS['The Locket'];
      if (armorSpec.endTurnHeal > 0 && this.stats.hp < this.stats.maxHp) {
        this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + armorSpec.endTurnHeal);
        audio.heal();
        this.addPopup(330, 386, `+${armorSpec.endTurnHeal} HP`, '#4ade80');
      }

      if (this.turnHitsTaken === 0) {
        this.styleScore += 180;
        this._refreshStyleRank();
        this.unlockAchievement('Untouchable Turn');
        if (this.runner.sawFlipThisTurn) {
          this.unlockAchievement('Topsy-Turvy');
        }
        if (this.modifiers?.ironman) {
          this.unlockAchievement('Ironman Legend');
        }
        const meta = ATTACK_META[this.activeAttackIdx];
        if (meta && String(meta.soulMode).includes('purple')) {
          this.unlockAchievement('Web Dancer');
        }
        if (Number.isInteger(this.activeAttackIdx)) {
          this.noHitAttacks.add(this.activeAttackIdx);
          this._saveNoHitAttacks();
          if (this.noHitAttacks.size >= 5) {
            this.unlockAchievement('Master of the Night');
          }
        }
      }
      if (this.usedYellowThisTurn && this.yellowShotsFired >= 3 && this.turnHitsTaken <= 1) {
        this.unlockAchievement('Sharpshooter');
      }

      if (this.practiceAttackIndex !== null) {
        if (this.practiceAttackIndex === 4) {
          this.unlockAchievement('Phase 1 Cleared');
        }
        this.state = 'PRACTICE_CLEAR';
        this.practiceClear = {
          choiceIdx: 0,
          noHit: this.turnHitsTaken === 0
        };
        return;
      }

      if (this.endlessMode) {
        this.endlessWave += 1;
        if (this.endlessWave > this.endlessBestWave) {
          this.endlessBestWave = this.endlessWave;
          this._saveEndlessBest();
        }
        // Restock 1 tactical attack item every 4 waves if bag has room
        if (this.endlessWave % 4 === 0 && this.inventory.length < 10) {
          const restock = {
            name: 'Burnt Pan',
            heal: 0,
            kind: 'attack',
            effect: 'pan_toss',
            tag: 'ATK',
            color: '#f59e0b',
            desc: 'Clangs off Sans: delays opening wave + drops 3 green +5HP crumbs.'
          };
          this.inventory.push(restock);
          this.addPopup(320, 214, '+1 BURNT PAN RESTOCK!', '#f59e0b');
        }
        this.endlessCurrentAttackIndex = this._pickNextEndlessAttackIndex(false);
        this.turnIndex = this.endlessCurrentAttackIndex;
        this._enterPlayerMenu();
        return;
      }

      if (this.bossRushMode) {
        this.turnsTaken += 1;
        this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 10);
        this.stats.kr = Math.max(0, this.stats.kr - 4);
        audio.heal();
        if (this.turnIndex >= ATTACK_NAMES.length - 1) {
          this.unlockAchievement('Master of the Night');
          this._finishVictory('boss_rush');
          return;
        }
        this.turnIndex += 1;
        this._syncPhaseFromTurnIndex();
        this.addPopup(320, 224, `RUSH ${this.turnIndex + 1}/${ATTACK_NAMES.length} (+10 HP)`, '#4ade80');
        this._startDefendAttack();
        return;
      }

      if (this._pendingTurnAdvance > 0) {
        const prevIdx = this.turnIndex;
        if (prevIdx >= ATTACK_NAMES.length - 1) {
          this._pendingTurnAdvance = 0;
          this.enterClimaxSleep();
          return;
        }
        if (prevIdx === 18 && !this.hasVoidKey) {
          this._pendingTurnAdvance = 0;
          this.enterClimaxSleep();
          return;
        }
        this.turnIndex = Math.min(ATTACK_NAMES.length - 1, this.turnIndex + this._pendingTurnAdvance);
        this._pendingTurnAdvance = 0;
        if (prevIdx <= 4 && this.turnIndex >= 5) {
          this.unlockAchievement('Phase 1 Cleared');
        }
        this._syncPhaseFromTurnIndex();
      }
      this._enterPlayerMenu();
    }
  }

  _toWorldCoords(cx, cy) {
    const ang = this.arenaFlipAngle || 0;
    if (Math.abs(ang) <= 0.001) return { x: cx, y: cy };
    const dx = cx - 320;
    const dy = cy - 240;
    const cos = Math.cos(-ang);
    const sin = Math.sin(-ang);
    return {
      x: 320 + dx * cos - dy * sin,
      y: 240 + dx * sin + dy * cos
    };
  }

  handleTouchDragStart(cx, cy) {
    if (this.state !== 'DEFEND_ATTACK' || this.paused) return false;
    const pt = this._toWorldCoords(cx, cy);
    this.touchDrag = {
      active: true,
      lastX: pt.x,
      lastY: pt.y,
      accumY: 0,
      accumX: 0
    };
    return true;
  }

  handleTouchDragMove(cx, cy, dt = 1 / 60) {
    if (!this.touchDrag?.active || this.state !== 'DEFEND_ATTACK' || this.paused) return false;
    const pt = this._toWorldCoords(cx, cy);
    const dx = pt.x - this.touchDrag.lastX;
    const dy = pt.y - this.touchDrag.lastY;
    this.touchDrag.lastX = pt.x;
    this.touchDrag.lastY = pt.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.4) return true;

    const maxStep = Math.max(4, 310 * Math.max(1 / 120, dt));
    const clampScale = dist > maxStep ? maxStep / dist : 1;
    const sx = dx * clampScale;
    const sy = dy * clampScale;

    if (this.soul.mode === 'green') {
      if (Math.hypot(dx, dy) >= 8) {
        this.soul.shieldDir =
          Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : dy >= 0 ? 'down' : 'up';
      }
    } else if (this.soul.mode === 'purple') {
      this.soul.x += sx;
      this.touchDrag.accumY += dy;
      if (this.touchDrag.accumY <= -18) {
        if (this.soul.webLine > 0) {
          this.soul.webLine -= 1;
          audio.webMove?.();
        }
        this.touchDrag.accumY = 0;
      } else if (this.touchDrag.accumY >= 18) {
        if (this.soul.webLine < 2) {
          this.soul.webLine += 1;
          audio.webMove?.();
        }
        this.touchDrag.accumY = 0;
      }
      this.soul.inputMoving = Math.abs(sx) > 0.3;
    } else if (this.soul.mode === 'blue') {
      const g = this.soul.gravity;
      if (g === 'down' || g === 'up') {
        this.soul.x += sx;
        const jumpDelta = g === 'down' ? -dy : dy;
        if (this.soul.grounded && jumpDelta >= 6) {
          this.soul.vy = (g === 'down' ? -1 : 1) * 335;
          this.soul.grounded = false;
        }
      } else {
        this.soul.y += sy;
        const jumpDelta = g === 'right' ? -dx : dx;
        if (this.soul.grounded && jumpDelta >= 6) {
          this.soul.vx = (g === 'right' ? -1 : 1) * 335;
          this.soul.grounded = false;
        }
      }
      this.soul.inputMoving = true;
    } else {
      this.soul.x += sx;
      this.soul.y += sy;
      this.soul.inputMoving = true;
    }
    this._clampSoulInsideBox();
    return true;
  }

  handleTouchDragEnd() {
    if (this.touchDrag) this.touchDrag.active = false;
  }

  _updateSoulPhysics(dt, input) {
    const rawLeft = input.isDown('ArrowLeft') || input.isDown('KeyA');
    const rawRight = input.isDown('ArrowRight') || input.isDown('KeyD');
    const rawUp = input.isDown('ArrowUp') || input.isDown('KeyW');
    const rawDown = input.isDown('ArrowDown') || input.isDown('KeyS');
    const hConflict = rawLeft && rawRight;
    const vConflict = rawUp && rawDown;
    const multiDirConflict = hConflict || vConflict;
    const heldDirCount = (rawLeft ? 1 : 0) + (rawRight ? 1 : 0) + (rawUp ? 1 : 0) + (rawDown ? 1 : 0);
    const isFlipped = Math.abs(this.arenaFlipAngle || 0) > Math.PI * 0.5;
    const hFlip = Boolean(this.modifiers?.mirrorBox) !== isFlipped;
    const left = hFlip ? rawRight : rawLeft;
    const right = hFlip ? rawLeft : rawRight;
    const up = isFlipped ? rawDown : rawUp;
    const down = isFlipped ? rawUp : rawDown;

    const hSign = hFlip ? -1 : 1;
    const vSign = isFlipped ? -1 : 1;
    const hasAnalog = Boolean(
      input.analogActive && (Math.abs(input.analogX || 0) > 0.01 || Math.abs(input.analogY || 0) > 0.01)
    );
    let moveX = (right ? 1 : 0) - (left ? 1 : 0);
    let moveY = (down ? 1 : 0) - (up ? 1 : 0);
    if (hasAnalog && (this.soul.mode === 'red' || this.soul.mode === 'yellow' || (moveX === 0 && moveY === 0))) {
      const ax = Math.max(-1, Math.min(1, (input.analogX || 0) * hSign));
      const ay = Math.max(-1, Math.min(1, (input.analogY || 0) * vSign));
      if (Math.abs(ax) > 0.01 || Math.abs(ay) > 0.01) {
        moveX = ax;
        moveY = ay;
      }
    }

    const effUp = up || moveY < -0.45;
    const effDown = down || moveY > 0.45;
    const effLeft = left || moveX < -0.45;
    const effRight = right || moveX > 0.45;

    // Record Soul Afterimage Trail during Dash or intense speeds
    if (this.soul.dashTimer > 0 || (this.phase >= 4 && this.soul.inputMoving && Math.floor(this.time * 30) % 2 === 0)) {
      this.soulTrail.push({
        x: this.soul.x,
        y: this.soul.y,
        mode: this.soul.mode,
        gravity: this.soul.gravity,
        dashing: this.soul.dashTimer > 0,
        life: this.soul.dashTimer > 0 ? 0.24 : 0.14,
        maxLife: 0.24
      });
      if (this.soulTrail.length > 14) this.soulTrail.shift();
    }

    // Trigger SOUL Dash on X / Shift (gives brief burst + i-frames)
    const dashPressed =
      input.justPressed('KeyX') || input.justPressed('ShiftLeft') || input.justPressed('ShiftRight');
    if (dashPressed && this.soul.mode !== 'green' && this.soul.dashCooldown <= 0) {
      const weaponSpec = WEAPONS[this.weaponName] || WEAPONS['Real Knife'];
      const armorSpec = ARMORS[this.armorName] || ARMORS['The Locket'];
      let dx = moveX;
      let dy = moveY;
      if (this.soul.mode === 'purple') dy = 0;
      if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05) {
        if (this.soul.mode === 'blue') dy = this.soul.gravity === 'up' ? 1 : -1;
        else dx = 1;
      }
      const len = Math.hypot(dx, dy) || 1;
      this.soul.dashDirX = dx / len;
      this.soul.dashDirY = dy / len;
      this.soul.dashTimer = 0.15;
      this.soul.dashCooldown = 0.95 * (weaponSpec.dashCooldownMult || 1.0);
      this.invulnTimer = Math.max(this.invulnTimer, 0.14 + (armorSpec.dashInvulnBonus || 0));
      audio.dash?.();
      this._spawnParticles(this.soul.x, this.soul.y, '#2ce8f5', 7, 130);
    }

    if (this.soul.dashTimer > 0) {
      const dashSpd = 435;
      this.soul.x += this.soul.dashDirX * dashSpd * dt;
      if (this.soul.mode !== 'purple') {
        this.soul.y += this.soul.dashDirY * dashSpd * dt;
      }
      this.soul.inputMoving = true;
      return;
    }

    if (this.soul.mode === 'green') {
      // Conflicting / mashed 3-4 direction keys lock out Green Shield blocking!
      if (multiDirConflict || heldDirCount >= 3) {
        this.soul.shieldLockedOut = true;
      } else {
        this.soul.shieldLockedOut = false;
        const rawUpJ = input.justPressed('ArrowUp') || input.justPressed('KeyW');
        const rawDownJ = input.justPressed('ArrowDown') || input.justPressed('KeyS');
        const rawLeftJ = input.justPressed('ArrowLeft') || input.justPressed('KeyA');
        const rawRightJ = input.justPressed('ArrowRight') || input.justPressed('KeyD');
        const upJust = isFlipped ? rawDownJ : rawUpJ;
        const downJust = isFlipped ? rawUpJ : rawDownJ;
        const leftJust = hFlip ? rawRightJ : rawLeftJ;
        const rightJust = hFlip ? rawLeftJ : rawRightJ;

        if (upJust) {
          this.soul.shieldDir = 'up';
        } else if (downJust) {
          this.soul.shieldDir = 'down';
        } else if (leftJust) {
          this.soul.shieldDir = 'left';
        } else if (rightJust) {
          this.soul.shieldDir = 'right';
        } else if (hasAnalog) {
          const ax = (input.analogX || 0) * hSign;
          const ay = (input.analogY || 0) * vSign;
          if (Math.hypot(ax, ay) > 0.18) {
            this.soul.shieldDir = Math.abs(ax) >= Math.abs(ay)
              ? (ax >= 0 ? 'right' : 'left')
              : (ay >= 0 ? 'down' : 'up');
          }
        } else if (!this.touchDrag?.active) {
          const activeDirs = [];
          if (up) activeDirs.push('up');
          if (down) activeDirs.push('down');
          if (left) activeDirs.push('left');
          if (right) activeDirs.push('right');
          if (activeDirs.length === 1) {
            this.soul.shieldDir = activeDirs[0];
          } else if (activeDirs.length >= 2 && !activeDirs.includes(this.soul.shieldDir)) {
            this.soul.shieldDir = activeDirs[0];
          }
        }
      }
      this.soul.vx = 0;
      this.soul.vy = 0;
      this.soul.inputMoving = multiDirConflict;
      this.soul.x = this.box.x + this.box.w / 2;
      this.soul.y = this.box.y + this.box.h / 2;
    } else if (this.soul.mode === 'purple') {
      const rails = this.runner.getWebLines(this.box);
      const railUpJust = isFlipped
        ? (input.justPressed('ArrowDown') || input.justPressed('KeyS'))
        : (input.justPressed('ArrowUp') || input.justPressed('KeyW'));
      const railDownJust = isFlipped
        ? (input.justPressed('ArrowUp') || input.justPressed('KeyW'))
        : (input.justPressed('ArrowDown') || input.justPressed('KeyS'));
      if (!multiDirConflict && railUpJust && this.soul.webLine > 0) {
        this.soul.webLine -= 1;
        audio.webMove?.();
      } else if (!multiDirConflict && railDownJust && this.soul.webLine < 2) {
        this.soul.webLine += 1;
        audio.webMove?.();
      }
      const targetY = rails[this.soul.webLine] ?? (this.box.y + this.box.h * 0.5);
      const railLerp = Math.min(1, dt * 28);
      this.soul.y += (targetY - this.soul.y) * railLerp;
      this.soul.vx = moveX * 190;
      this.soul.vy = 0;
      this.soul.x += this.soul.vx * dt;
      this.soul.inputMoving = Math.abs(moveX) > 0.05 || multiDirConflict || Boolean(this.touchDrag?.active);
    } else if (this.soul.mode === 'red' || this.soul.mode === 'yellow') {
      const spd = this.soul.speed;
      this.soul.vx = moveX * spd;
      this.soul.vy = moveY * spd;
      this.soul.inputMoving =
        Math.abs(moveX) > 0.05 || Math.abs(moveY) > 0.05 || multiDirConflict || Boolean(this.touchDrag?.active);
      this.soul.x += this.soul.vx * dt;
      this.soul.y += this.soul.vy * dt;

      if (this.soul.mode === 'yellow') {
        const weaponSpec = WEAPONS[this.weaponName] || WEAPONS['Real Knife'];
        const fastGun = Boolean(weaponSpec.yellowFastCharge);
        const cdTap = fastGun ? 0.12 : 0.16;
        const chargeNeed = fastGun ? 0.28 : 0.38;
        const autoReleaseAt = fastGun ? 0.54 : 0.68;

        const fireJustPressed = input.justPressed('KeyZ') || input.justPressed('Enter');
        const fireHeld = input.isDown('KeyZ') || input.isDown('Enter');
        if (fireJustPressed) {
          if (this.soul.shotCooldown <= 0) {
            this.runner.spawnPlayerShot(this.soul.x, this.soul.y - 10, false);
            this.soul.shotCooldown = cdTap;
            this.yellowShotsFired += 1;
          }
          this.soul.chargeTimer = 0.001;
        } else if (fireHeld) {
          this.soul.chargeTimer += dt;
          if (this.soul.chargeTimer >= autoReleaseAt && this.soul.shotCooldown <= 0) {
            this.runner.spawnPlayerShot(this.soul.x, this.soul.y - 12, true);
            this.soul.shotCooldown = 0.24;
            this.soul.chargeTimer = 0;
            this.yellowShotsFired += 1;
            this.addPopup(this.soul.x, this.soul.y - 18, 'BIG SHOT!', '#ffef3f');
          }
        } else {
          if (this.soul.chargeTimer >= chargeNeed && this.soul.shotCooldown <= 0) {
            this.runner.spawnPlayerShot(this.soul.x, this.soul.y - 12, true);
            this.soul.shotCooldown = 0.22;
            this.yellowShotsFired += 1;
            this.addPopup(this.soul.x, this.soul.y - 18, 'BIG SHOT!', '#ffef3f');
          }
          this.soul.chargeTimer = 0;
        }
      }
    } else {
      // BLUE SOUL 4-direction gravity & variable-height jump (opposing/4-key conflict locked!)
      const grav = this.soul.gravity;
      const gravityAccel = 920;
      const jumpSpeed = 335;
      const latSpeed = 165;

      this.soul.inputMoving = multiDirConflict || Boolean(this.touchDrag?.active);
      const conflictDisablesJump = multiDirConflict || heldDirCount >= 3;

      if (grav === 'down' || grav === 'up') {
        const gDir = grav === 'down' ? 1 : -1;
        const jumpRaw = grav === 'down' ? effUp : effDown;
        if (!jumpRaw && !conflictDisablesJump) {
          this.soul.requireFreshJump = false;
        }
        const jumpKey =
          jumpRaw &&
          !conflictDisablesJump &&
          this.soul.slamJumpLock <= 0 &&
          !this.soul.requireFreshJump;

        this.soul.vx = moveX * latSpeed;
        if (Math.abs(moveX) > 0.05) this.soul.inputMoving = true;

        if (this.soul.grounded && jumpKey) {
          this.soul.vy = -gDir * jumpSpeed;
          this.soul.grounded = false;
          this.soul.inputMoving = true;
        }
        if (!jumpKey && this.soul.vy * -gDir > 95) {
          this.soul.vy *= 0.82;
        }

        const prevY = this.soul.y;
        this.soul.vy += gDir * gravityAccel * dt;
        this.soul.x += this.soul.vx * dt;
        this.soul.y += this.soul.vy * dt;

        let onPlatform = false;
        if (grav === 'down' && this.soul.vy >= 0) {
          for (const p of this.runner.platforms) {
            const onX = this.soul.x + 6 > p.x && this.soul.x - 6 < p.x + p.w;
            const prevFoot = prevY + 8;
            const soulFoot = this.soul.y + 8;
            if (onX && prevFoot <= p.y + 6 && soulFoot >= p.y - 1) {
              this.soul.y = p.y - 8;
              this.soul.vy = 0;
              this.soul.grounded = true;
              onPlatform = true;
              this.soul.x += p.vx * dt;
              break;
            }
          }
        }
        if (grav === 'down' && !onPlatform) {
          this.soul.grounded = false;
        }
      } else {
        const gDir = grav === 'right' ? 1 : -1;
        const jumpRaw = grav === 'right' ? effLeft : effRight;
        if (!jumpRaw && !conflictDisablesJump) {
          this.soul.requireFreshJump = false;
        }
        const jumpKey =
          jumpRaw &&
          !conflictDisablesJump &&
          this.soul.slamJumpLock <= 0 &&
          !this.soul.requireFreshJump;

        this.soul.vy = moveY * latSpeed;
        if (Math.abs(moveY) > 0.05) this.soul.inputMoving = true;

        if (this.soul.grounded && jumpKey) {
          this.soul.vx = -gDir * jumpSpeed;
          this.soul.grounded = false;
          this.soul.inputMoving = true;
        }
        if (!jumpKey && this.soul.vx * -gDir > 95) {
          this.soul.vx *= 0.82;
        }

        this.soul.vx += gDir * gravityAccel * dt;
        this.soul.x += this.soul.vx * dt;
        this.soul.y += this.soul.vy * dt;
      }
    }

    // Apply subtle environmental wind current during red/yellow/blue dodges
    if ((this.runner.windX || this.runner.windY) && (this.soul.mode === 'red' || this.soul.mode === 'yellow' || this.soul.mode === 'blue')) {
      const windScale = this.assistMode ? 0.7 : 1.0;
      this.soul.x += (this.runner.windX || 0) * windScale * dt;
      this.soul.y += (this.runner.windY || 0) * windScale * dt;
    }
  }

  _clampSoulInsideBox() {
    if (this.soul.mode === 'green') {
      this.soul.x = this.box.x + this.box.w / 2;
      this.soul.y = this.box.y + this.box.h / 2;
      return;
    }

    const margin = 10;
    const minX = this.box.x + margin;
    const maxX = this.box.x + this.box.w - margin;
    const minY = this.box.y + margin;
    const maxY = this.box.y + this.box.h - margin;

    if (this.soul.mode === 'blue') {
      const g = this.soul.gravity;
      if (g === 'down' && this.soul.y >= maxY) {
        this.soul.y = maxY;
        this.soul.vy = 0;
        this.soul.grounded = true;
      } else if (g === 'up' && this.soul.y <= minY) {
        this.soul.y = minY;
        this.soul.vy = 0;
        this.soul.grounded = true;
      } else if (g === 'left' && this.soul.x <= minX) {
        this.soul.x = minX;
        this.soul.vx = 0;
        this.soul.grounded = true;
      } else if (g === 'right' && this.soul.x >= maxX) {
        this.soul.x = maxX;
        this.soul.vx = 0;
        this.soul.grounded = true;
      } else if (g !== 'down') {
        this.soul.grounded = false;
      } else if (this.soul.vy !== 0) {
        // Keep grounded state false if airborne and not resting on platform
        if (this.soul.y < maxY - 1) this.soul.grounded = false;
      }
    }

    if (this.soul.x < minX) {
      this.soul.x = minX;
      if (this.soul.vx < 0) this.soul.vx = 0;
    }
    if (this.soul.x > maxX) {
      this.soul.x = maxX;
      if (this.soul.vx > 0) this.soul.vx = 0;
    }
    if (this.soul.y < minY) {
      this.soul.y = minY;
      if (this.soul.vy < 0) this.soul.vy = 0;
    }
    if (this.soul.y > maxY) {
      this.soul.y = maxY;
      if (this.soul.vy > 0) this.soul.vy = 0;
    }
  }

  _applyBulletHit() {
    const weaponSpec = WEAPONS[this.weaponName] || WEAPONS['Real Knife'];
    const armorSpec = ARMORS[this.armorName] || ARMORS['The Locket'];
    const invulnBonus = weaponSpec.invulnBonus || 0;

    // Barrier absorbs next hit cleanly
    if (this.shieldBarrier) {
      this.shieldBarrier = false;
      this.invulnTimer = 0.45 + invulnBonus;
      this.addScreenShake(4);
      audio.shieldBlock();
      this.addPopup(this.soul.x, this.soul.y - 18, 'BARRIER!', '#38bdf8');
      return;
    }

    this.hitsTaken += 1;
    this.turnHitsTaken += 1;
    this.styleCombo = 0;
    this.styleScore = Math.max(0, this.styleScore - 160);
    this._refreshStyleRank();
    this.hitstopTimer = 0.055;
    this.chromaticTimer = 0.22;
    this._spawnParticles(this.soul.x, this.soul.y, '#ff3333', 10, 145);
    this.invulnTimer = 0.35 + invulnBonus;
    this.addScreenShake(6);

    if (this.assistMode) {
      this.stats.hp = Math.max(1, this.stats.hp - 1);
      audio.hurt();
      this.addPopup(this.soul.x, this.soul.y - 16, '-1 HP', '#ffa024');
      return;
    }

    const diffSpec = DIFFICULTIES[this.difficulty] || DIFFICULTIES.hard;
    const baseDmg = (5 + (this.phase >= 3 ? 3 : this.phase === 2 ? 2 : 0)) * diffSpec.dmgMult;
    const dmg = Math.max(1, Math.round(baseDmg) - (armorSpec.dmgReduction || 0));
    const baseKr = (this.krShieldActive ? 3 : 6) * diffSpec.krMult;
    const addKr = Math.max(0, Math.round(baseKr) - (armorSpec.krReduction || 0));

    this.stats.hp -= dmg;
    this.stats.kr = Math.min(this.stats.hp, this.stats.kr + addKr);
    audio.hurt();
    this.addPopup(this.soul.x, this.soul.y - 16, `-${dmg}`, '#ff4c4c');

    if (this.stats.hp <= 0) {
      this.stats.hp = 0;
      this.stats.kr = 0;
      this._triggerGameOver();
    }
  }

  _updateClimaxSleep(dt, input) {
    this.climaxSleep.timer += dt;

    // Move Red SOUL inside the Battle Box, and pushing left/right walls drags the Battle Box!
    const left = input.isDown('ArrowLeft') || input.isDown('KeyA');
    const right = input.isDown('ArrowRight') || input.isDown('KeyD');
    const up = input.isDown('ArrowUp') || input.isDown('KeyW');
    const down = input.isDown('ArrowDown') || input.isDown('KeyS');

    const moveX = (right ? 1 : 0) - (left ? 1 : 0);
    const moveY = (down ? 1 : 0) - (up ? 1 : 0);

    this.soul.x += moveX * 195 * dt;
    this.soul.y += moveY * 195 * dt;

    // If pushing against Left wall -> drag box toward FIGHT!
    if (this.soul.x <= this.box.x + 12 && moveX < 0) {
      this.box.targetX = Math.max(20, this.box.targetX - 180 * dt);
      this.box.x = this.box.targetX;
    }
    // If pushing against Right wall -> drag box toward MERCY!
    if (this.soul.x >= this.box.x + this.box.w - 12 && moveX > 0) {
      this.box.targetX = Math.min(620 - this.box.w, this.box.targetX + 180 * dt);
      this.box.x = this.box.targetX;
    }

    this._clampSoulInsideBox();

    // Check if box reached FIGHT (left) or MERCY (right)
    if (this.box.x <= 72) {
      audio.menuSelect();
      this.state = 'FIGHT_AIM';
      this.fightBar.pos = -1;
      this.fightBar.dir = 1;
      this.box.targetX = 42;
      this.box.targetW = 556;
    } else if (this.box.x + this.box.w >= 568) {
      audio.menuSelect();
      this.box.targetX = 42;
      this.box.targetW = 556;
      this._showBoxDialogue(
        '* You dragged the box away from conflict and touched MERCY.\n* Dawn breaks softly over the sleeping skeleton.',
        () => this._finishVictory('truce')
      );
    }
  }

  _triggerGameOver() {
    this.state = 'GAME_OVER';
    this.gameOver.timer = 0;
    this.gameOver.shattered = false;
    this.gameOver.shards = [];
    this.gameOver.choiceIdx = 0;
    if (this.endlessMode) {
      this.recordEndlessRun(this.endlessWave, this.styleRank);
    }
    audio.setTempoMult?.(1.0);
    audio.stopBGM();
    audio.soulCrack();
  }

  _updateGameOver(dt, input) {
    const go = this.gameOver;
    go.timer += dt;

    if (!go.shattered && go.timer >= 0.75) {
      go.shattered = true;
      audio.soulShatter();
      audio.playBGM('gameover');
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.3;
        go.shards.push({
          x: this.soul.x,
          y: this.soul.y,
          vx: Math.cos(ang) * (95 + i * 18),
          vy: Math.sin(ang) * (95 + i * 12) - 90,
          rot: i,
          vrot: (i % 2 === 0 ? 1 : -1) * 7
        });
      }
    }

    for (const sh of go.shards) {
      sh.vy += 260 * dt;
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.rot += sh.vrot * dt;
    }

    if (go.timer >= 1.5) {
      if (
        input.justPressed('ArrowLeft') ||
        input.justPressed('ArrowRight') ||
        input.justPressed('KeyA') ||
        input.justPressed('KeyD')
      ) {
        go.choiceIdx = go.choiceIdx ^ 1;
        audio.menuMove();
      } else if (input.justPressed('KeyZ') || input.justPressed('Enter')) {
        audio.menuSelect();
        if (go.choiceIdx === 0) {
          this._restartCurrentMode();
        } else if (this.practiceAttackIndex !== null) {
          this.onOpenAttackSelect();
        } else {
          this.onReturnTitle();
        }
      } else if (input.justPressed('KeyX') || input.justPressed('Escape')) {
        if (this.practiceAttackIndex !== null) {
          this.onOpenAttackSelect();
        } else {
          this.onReturnTitle();
        }
      }
    }
  }

  _finishVictory(endingType) {
    this.state = 'VICTORY_SUMMARY';
    this.victory.ending = endingType;
    this.victory.choiceIdx = 0;
    if (this.hitsTaken <= 2) this.victory.rank = 'S';
    else if (this.hitsTaken <= 6) this.victory.rank = 'A';
    else if (this.hitsTaken <= 12) this.victory.rank = 'B';
    else this.victory.rank = 'C';
    this.unlockAchievement('Dawn Savior');
    if (endingType === 'void_unbound' || this.phase >= 5) {
      this.unlockAchievement('Void Sovereign');
    }
    if (this.difficulty === 'hard' || this.difficulty === 'nightmare') {
      this.unlockAchievement('Hardcore Survivor');
    }
    if (this.difficulty === 'nightmare') {
      this.unlockAchievement('Nightmare Sovereign');
    }
    audio.setTempoMult?.(1.0);
    audio.playBGM('victory');
  }

  _updateVictory(input) {
    if (
      input.justPressed('ArrowLeft') ||
      input.justPressed('ArrowRight') ||
      input.justPressed('KeyA') ||
      input.justPressed('KeyD')
    ) {
      this.victory.choiceIdx = this.victory.choiceIdx ^ 1;
      audio.menuMove();
    } else if (input.justPressed('KeyZ') || input.justPressed('Enter')) {
      audio.menuSelect();
      if (this.victory.choiceIdx === 0) {
        if (this.victory.ending === 'boss_rush') {
          this.onReturnTitle();
        } else {
          this.onVictory({
            ending: this.victory.ending,
            rank: this.victory.rank,
            hitsTaken: this.hitsTaken,
            turnsTaken: this.turnsTaken
          });
          this.onReturnTitle();
        }
      } else {
        this.resetBattle({
          bossRush: this.victory.ending === 'boss_rush',
          phase: 1,
          name: this.stats.name,
          maxHp: this.stats.maxHp,
          weapon: this.weaponName,
          armor: this.armorName,
          customSpeedMult: this.customSpeedMult,
          difficulty: this.difficulty,
          modifiers: { ...this.modifiers },
          soulSkin: this.soulSkin,
          hasVoidKey: this.hasVoidKey
        });
      }
    }
  }

  _updatePracticeClear(input) {
    if (input.justPressed('ArrowLeft') || input.justPressed('ArrowUp') || input.justPressed('KeyA') || input.justPressed('KeyW')) {
      this.practiceClear.choiceIdx = (this.practiceClear.choiceIdx + 2) % 3;
      audio.menuMove();
    } else if (input.justPressed('ArrowRight') || input.justPressed('ArrowDown') || input.justPressed('KeyD') || input.justPressed('KeyS')) {
      this.practiceClear.choiceIdx = (this.practiceClear.choiceIdx + 1) % 3;
      audio.menuMove();
    } else if (input.justPressed('KeyX') || input.justPressed('Escape')) {
      audio.menuMove();
      this.onOpenAttackSelect();
    } else if (input.justPressed('KeyZ') || input.justPressed('Enter')) {
      audio.menuSelect();
      if (this.practiceClear.choiceIdx === 0) {
        this.stats.hp = this.stats.maxHp;
        this.stats.kr = 0;
        this._startDefendAttack();
      } else if (this.practiceClear.choiceIdx === 1) {
        this._enterPlayerMenu();
      } else {
        this.onOpenAttackSelect();
      }
    }
  }

  // --- RENDER ---

  render(ctx) {
    if (this.state === 'GAME_OVER') {
      this._renderGameOver(ctx);
      this._renderAchievementToast(ctx);
      return;
    }
    if (this.state === 'VICTORY_SUMMARY') {
      this._renderVictory(ctx);
      this._renderAchievementToast(ctx);
      return;
    }
    if (this.state === 'PRACTICE_CLEAR') {
      this._renderPracticeClear(ctx);
      this._renderAchievementToast(ctx);
      return;
    }

    ctx.save();
    if (this.screenShake > 0) {
      const sx = (Math.random() - 0.5) * this.screenShake * 2;
      const sy = (Math.random() - 0.5) * this.screenShake * 2;
      ctx.translate(sx, sy);
    }

    // 180-deg Arena Camera Flip Transform (rotates stage cleanly around center while keeping UI legible)
    const flipRot = this.state === 'DEFEND_ATTACK' ? (this.arenaFlipAngle || 0) : 0;
    ctx.save();
    if (Math.abs(flipRot) > 0.001) {
      ctx.translate(320, 240);
      ctx.rotate(flipRot);
      ctx.translate(-320, -240);
    }

    // Pure Undertale Black Battle Backdrop
    drawBattleBackdrop(ctx, {
      phase: this.phase,
      time: this.time,
      width: 640,
      height: 480
    });

    // Boss Character: Phase 5 Secret Boss Mystery Man OR Sans + Phase 4 Gaster Overlay
    if (this.phase >= 5 && (!this.sans.defeated || this.fightBar.damageTimer > 0)) {
      drawGasterUnbound(ctx, this.sans.x, this.sans.y + 8, {
        time: this.time,
        flashAlpha: this.sans.flashAlpha,
        hurtShake: this.sans.hurtShake
      });
    } else {
      if (!this.sans.defeated && ((this.phase >= 2 && this.runner.gasterActive) || this.phase === 4)) {
        const gasterOpts = {
          time: this.time,
          alpha: this.phase === 4 ? 0.85 : 0.68,
          activeHands: Boolean(this.runner.gasterActive || this.phase === 4),
          handGlow: false
        };
        if (typeof this.runner.gasterAlpha === 'number') gasterOpts.alpha = this.runner.gasterAlpha;
        if (typeof this.runner.leftHandX === 'number') gasterOpts.leftHandX = this.runner.leftHandX;
        if (typeof this.runner.leftHandY === 'number') gasterOpts.leftHandY = this.runner.leftHandY;
        if (typeof this.runner.rightHandX === 'number') gasterOpts.rightHandX = this.runner.rightHandX;
        if (typeof this.runner.rightHandY === 'number') gasterOpts.rightHandY = this.runner.rightHandY;
        drawGasterOverlay(ctx, this.sans.x, this.sans.y, gasterOpts);
      }

      if (!this.sans.defeated || this.fightBar.damageTimer > 0) {
        drawSansBattle(ctx, this.sans.x, this.sans.y, {
          time: this.time,
          expression: this.sans.expression,
          pose: this.sans.pose,
          phase: this.phase,
          dodgeOffsetX: this.sans.dodgeOffsetX,
          flashAlpha: this.sans.flashAlpha,
          hurtShake: this.sans.hurtShake,
          sweat: this.sans.sweat,
          parryAlpha: Math.max(0, Math.min(1, (this.sans.parryTimer || 0) / 0.68))
        });
      }
    }

    // Crisp Undertale Knife Slash VFX across the Boss
    for (const sa of this.slashArcs) {
      const p = 1 - sa.timer / sa.maxTimer;
      drawKnifeSlash(ctx, sa.x, sa.y, p);
    }

    // Tactical / Attack Item projectile & blast VFX (per-effect ctx.save/restore preserves transforms!)
    if (this.itemEffects && this.itemEffects.length > 0) {
      for (const ef of this.itemEffects) {
        const p = Math.min(1, ef.timer / ef.duration);
        ctx.save();
        if (ef.kind === 'pan_toss') {
          const t = Math.min(1, p * 1.45);
          const px = ef.x + (ef.tx - ef.x) * t;
          const py = ef.y + (ef.ty - ef.y) * t - Math.sin(t * Math.PI) * 44;
          ctx.translate(px, py);
          ctx.rotate(p * 18);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(-7, -7, 14, 14);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(-5, -5, 10, 10);
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(6, -2, 8, 4);
        } else if (ef.kind === 'hotdog_stack') {
          const arcY = ef.y + (ef.ty - ef.y) * Math.min(1, p * 1.35) - Math.sin(Math.min(1, p * 1.35) * Math.PI) * 52;
          const bx = ef.x + (ef.tx - ef.x) * Math.min(1, p * 1.35);
          if (p < 0.72) {
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(bx - 8, arcY - 6, 16, 12);
            ctx.fillStyle = '#ff4c4c';
            ctx.fillRect(bx - 6, arcY - 2, 12, 4);
          } else {
            const rp = (p - 0.72) / 0.28;
            ctx.globalAlpha = 1 - rp;
            ctx.strokeStyle = '#ffef3f';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(ef.tx, ef.ty, 10 + rp * 54, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (ef.kind === 'pasta') {
          ctx.globalAlpha = 1 - p;
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(ef.x, ef.y, 12 + p * 74, 0, Math.PI * 2);
          ctx.stroke();
        } else if (ef.kind === 'boomerang') {
          const angle = p * Math.PI;
          const bx = ef.x + Math.sin(angle * 2) * 90 + (ef.tx - ef.x) * Math.sin(angle);
          const by = ef.y + (ef.ty - ef.y) * Math.sin(angle);
          ctx.translate(bx, by);
          ctx.rotate(p * 24);
          ctx.fillStyle = '#e879f9';
          ctx.fillRect(-10, -2, 12, 4);
          ctx.fillRect(-2, -10, 4, 10);
        } else if (ef.kind === 'ketchup') {
          const t = Math.min(1, p * 1.3);
          const kx = ef.x + (ef.tx - ef.x) * t;
          const ky = ef.y + (ef.ty - ef.y) * t - Math.sin(t * Math.PI) * 60;
          ctx.translate(kx, ky);
          ctx.rotate(t * 10);
          ctx.fillStyle = '#ff3030';
          ctx.fillRect(-4, -8, 8, 16);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-2, -11, 4, 3);
        }
        ctx.restore();
      }
    }

    // MISS, BLOCKED, DEFLECTED, or 9999999 Damage Popup
    if (this.fightBar.showMiss) {
      ctx.save();
      ctx.font = 'bold 22px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle =
        this.fightBar.damageText === 'MISS'
          ? '#d4d4e0'
          : this.fightBar.damageText === 'BLOCKED' || this.fightBar.damageText === 'DEFLECTED'
            ? '#ffef3f'
            : '#ff2a2a';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 5;
      const popY = 92 - (1.0 - Math.min(1, this.fightBar.damageTimer)) * 18;
      ctx.strokeText(this.fightBar.damageText, this.sans.x, popY);
      ctx.fillText(this.fightBar.damageText, this.sans.x, popY);
      ctx.restore();
    }

    // Sans Speech Bubble
    if (this.state === 'SANS_SPEECH') {
      this._renderSansSpeechBubble(ctx);
    }

    // Battle Box (supports 4th-Wall visual tilt transform during Gaster/fracture attacks)
    const boxTilt = this.state === 'DEFEND_ATTACK' ? (this.runner.boxAngle || 0) : 0;
    const boxCX = this.box.x + this.box.w / 2;
    const boxCY = this.box.y + this.box.h / 2;
    ctx.save();
    if (Math.abs(boxTilt) > 0.001) {
      ctx.translate(boxCX, boxCY);
      ctx.rotate(boxTilt);
      ctx.translate(-boxCX, -boxCY);
    }

    ctx.fillStyle = '#000000';
    ctx.fillRect(this.box.x, this.box.y, this.box.w, this.box.h);
    ctx.strokeStyle = Math.abs(boxTilt) > 0.005 ? '#e879f9' : '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(this.box.x, this.box.y, this.box.w, this.box.h);

    // Contents inside Battle Box
    if (this.state === 'PLAYER_MENU') {
      this._renderFlavorText(ctx);
    } else if (this.state === 'FIGHT_AIM' || this.state === 'FIGHT_SLASH') {
      this._renderFightTarget(ctx);
    } else if (this.state === 'ACT_MENU') {
      this._renderActMenu(ctx);
    } else if (this.state === 'ITEM_MENU') {
      this._renderItemMenu(ctx);
    } else if (this.state === 'MERCY_MENU') {
      this._renderMercyMenu(ctx);
    } else if (this.state === 'DIALOGUE_TEXT') {
      this._renderBoxDialogue(ctx);
    } else if (this.state === 'DEFEND_ATTACK') {
      this.runner.currentSoulMode = this.soul.mode;
      this.runner.renderInsideBox(ctx, this.box);
      drawSoulTrail(ctx, this.soulTrail, this.soul.mode, {
        gravity: this.soul.gravity,
        skin: this.soulSkin
      });
      const flash = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 24) % 2 === 0;
      if (this.soul.mode === 'yellow' && this.soul.chargeTimer >= 0.12) {
        const chargePct = Math.min(1, this.soul.chargeTimer / 0.38);
        ctx.save();
        ctx.strokeStyle = chargePct >= 1 ? '#ffffff' : '#ffef3f';
        ctx.lineWidth = chargePct >= 1 ? 2.5 : 1.5;
        ctx.globalAlpha = 0.45 + chargePct * 0.45;
        ctx.beginPath();
        ctx.arc(this.soul.x, this.soul.y, 11 + chargePct * 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      drawSoul(ctx, this.soul.x, this.soul.y, this.soul.mode, {
        gravity: this.soul.gravity,
        shieldDir: this.soul.shieldDir,
        flash,
        grazeFlash: this.soul.grazeFlashTimer > 0,
        skin: this.soulSkin,
        dashing: this.soul.dashTimer > 0,
        dashReady: this.soul.dashCooldown <= 0,
        shieldLockedOut: Boolean(this.soul.shieldLockedOut)
      });
      // Render combat particles inside Battle Box
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.6)));
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        ctx.restore();
      }
      if (this.soulTransitionRing) {
        const prog = 1 - this.soulTransitionRing.timer / this.soulTransitionRing.maxTimer;
        ctx.save();
        ctx.strokeStyle = this.soulTransitionRing.color;
        ctx.globalAlpha = Math.max(0, 1 - prog);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(this.soul.x, this.soul.y, 10 + prog * 28, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (this.shieldBarrier) {
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.65 + 0.25 * Math.sin(this.time * 8);
        ctx.beginPath();
        ctx.arc(this.soul.x, this.soul.y, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (this.starNovaCharges > 0) {
        ctx.save();
        ctx.strokeStyle = '#ffef3f';
        ctx.lineWidth = 2;
        for (let k = 0; k < this.starNovaCharges; k++) {
          const ang = this.time * 4.5 + (k * Math.PI * 2) / this.starNovaCharges;
          const ox = this.soul.x + Math.cos(ang) * 18;
          const oy = this.soul.y + Math.sin(ang) * 18;
          ctx.fillStyle = '#ffef3f';
          ctx.fillRect(Math.round(ox) - 2, Math.round(oy) - 2, 4, 4);
        }
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(this.soul.x, this.soul.y, 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (this.state === 'CLIMAX_SLEEP') {
      this._renderClimaxSleepPrompt(ctx);
      drawSoul(ctx, this.soul.x, this.soul.y, 'red');
    }

    // 4th-Wall Gaster Box-Grip Hands seizing outer borders in Phase 3+ Gaster turns
    if (
      !this.sans.defeated &&
      ((this.phase >= 3 && this.runner.gasterActive) || (this.phase === 4 && this.state === 'DEFEND_ATTACK'))
    ) {
      this._drawGasterBoxGripHands(ctx);
    }

    ctx.restore();
    // Blaster overlay (drawn above Battle Box border inside stage rotation)
    if (this.state === 'DEFEND_ATTACK') {
      this.runner.renderOverlay(ctx);
    }

    // End 180-deg Arena Camera Flip Transform so UI & HUD always stay upright!
    ctx.restore();

    // Upright Screen Flip Warning Alert Banner
    if (this.runner.flipBannerTimer > 0 && this.runner.flipBannerText && this.state === 'DEFEND_ATTACK') {
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.runner.flipBannerTimer);
      ctx.fillStyle = 'rgba(20, 10, 32, 0.9)';
      ctx.fillRect(195, 196, 250, 26);
      ctx.strokeStyle = Math.floor(this.time * 16) % 2 === 0 ? '#ffef3f' : '#e879f9';
      ctx.lineWidth = 2;
      ctx.strokeRect(195, 196, 250, 26);
      ctx.fillStyle = '#ffef3f';
      ctx.font = 'bold 10px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.runner.flipBannerText, 320, 214);
      ctx.restore();
    }

    // Compact Dash Cooldown Indicator
    this._renderDashHud(ctx);

    // HP & KR Status Bar Row
    this._renderHpRow(ctx);

    // 4 Action Buttons (uses this.buttonOrder for Phase 3/4 4th-Wall Scrambler)
    BUTTON_LABELS.forEach((_, idx) => {
      const actionId = this.buttonOrder ? (this.buttonOrder[idx] ?? idx) : idx;
      const lbl = BUTTON_LABELS[actionId] || BUTTON_LABELS[idx];
      const selected =
        this.state !== 'DEFEND_ATTACK' &&
        this.state !== 'SANS_SPEECH' &&
        this.state !== 'CLIMAX_SLEEP' &&
        this.menuIndex === idx;
      drawBattleButton(ctx, BUTTON_XS[idx], BUTTON_Y, lbl, selected, this.soul.mode);
    });

    // Menu Bone Warning Rail & Sliding Bone above buttons (Phase 2+, never obscures button labels)
    if (this.menuBone.active && this.state === 'PLAYER_MENU') {
      const railY = BUTTON_Y - 10;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 68, 68, 0.35)';
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(32, railY + 4);
      ctx.lineTo(608, railY + 4);
      ctx.stroke();
      ctx.setLineDash([]);
      const bx = Math.round(this.menuBone.x);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx, railY + 1, 14, 6);
      ctx.fillRect(bx - 2, railY, 4, 8);
      ctx.fillRect(bx + 12, railY, 4, 8);
      ctx.fillStyle = '#ff4444';
      ctx.fillRect(bx + 2, railY + 3, 10, 2);
      ctx.restore();
    }

    // Mode Badge only in Endless / Boss Rush / Practice; clean unobstructed black top framing in Story Battle!
    this._renderModeHudBadge(ctx);
    this._renderPopups(ctx);

    // Chromatic glitch border flash on damage or Void Unbound transition
    if (this.chromaticTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.42, this.chromaticTimer * 1.4);
      ctx.strokeStyle = '#ff2244';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, 632, 472);
      ctx.strokeStyle = '#2ce8f5';
      ctx.strokeRect(10, 8, 620, 464);
      ctx.restore();
    }

    // Phase Banner Toast
    if (this.phaseBannerTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.phaseBannerTimer);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.fillRect(150, 14, 340, 28);
      ctx.strokeStyle = this.phase >= 4 ? '#c084fc' : this.phase === 3 ? '#ff4444' : '#2ce8f5';
      ctx.lineWidth = 2;
      ctx.strokeRect(150, 14, 340, 28);
      ctx.fillStyle = '#ffffff';
      ctx.font = '11px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.phaseBannerText, 320, 33);
      ctx.restore();
    }

    // Battle Pause Overlay
    if (this.paused && this.state === 'DEFEND_ATTACK') {
      this._renderPauseOverlay(ctx);
    }

    // Achievement Toast Notification (top-right)
    this._renderAchievementToast(ctx);

    ctx.restore();
  }

  _renderPauseOverlay(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(4, 4, 10, 0.78)';
    ctx.fillRect(0, 0, 640, 480);

    const pw = 296;
    const ph = 186;
    const px = 320 - pw / 2;
    const py = 148;
    ctx.fillStyle = '#07070f';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = '#2ce8f5';
    ctx.lineWidth = 3;
    ctx.strokeRect(px, py, pw, ph);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffef3f';
    ctx.font = '15px "Press Start 2P", monospace';
    ctx.fillText('PAUSED', 320, py + 34);

    const opts = ['Resume Battle', 'Restart Battle', 'Return to Title'];
    ctx.textAlign = 'left';
    ctx.font = '11px "Press Start 2P", monospace';
    opts.forEach((lbl, i) => {
      const oy = py + 76 + i * 32;
      if (this.pauseChoice === i) {
        drawSoul(ctx, px + 42, oy - 5, 'red', { scale: 0.85 });
        ctx.fillStyle = '#ffef3f';
      } else {
        ctx.fillStyle = '#ffffff';
      }
      ctx.fillText(lbl, px + 62, oy);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillText('[P] / [Esc]: Resume   [Z]: Confirm', 320, py + ph - 14);
    ctx.restore();
  }

  _drawGasterBoxGripHands(ctx) {
    const midY = this.box.y + this.box.h / 2;
    const lx = this.box.x - 4;
    const rx = this.box.x + this.box.w + 4;
    const bob = Math.sin(this.time * 5) * 3;
    ctx.save();
    for (const [sideX, dir] of [[lx, 1], [rx, -1]]) {
      const cx = Math.round(sideX - dir * 8);
      const cy = Math.round(midY + bob);
      // Tendril into the void
      ctx.fillStyle = 'rgba(192, 132, 252, 0.25)';
      ctx.fillRect(cx - dir * 18, cy - 6, 18, 12);
      // Palm gripping border
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(cx - 5, cy - 11, 10, 22);
      // Hole in palm (Void stigma)
      ctx.fillStyle = '#0a0714';
      ctx.fillRect(cx - 2, cy - 3, 4, 6);
      // Fingers curling onto white box border
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx + dir * 4, cy - 11, 7, 4);
      ctx.fillRect(cx + dir * 4, cy - 4, 8, 4);
      ctx.fillRect(cx + dir * 4, cy + 3, 8, 4);
      ctx.fillRect(cx + dir * 3, cy + 9, 6, 3);
    }
    ctx.restore();
  }

  _renderDashHud(ctx) {
    if (this.state !== 'DEFEND_ATTACK' || this.soul.mode === 'green') return;
    const weaponSpec = WEAPONS[this.weaponName] || WEAPONS['Real Knife'];
    const maxCd = 0.95 * (weaponSpec.dashCooldownMult || 1.0);
    const ready = this.soul.dashCooldown <= 0;
    const pct = ready ? 1 : Math.max(0, 1 - this.soul.dashCooldown / maxCd);

    ctx.save();
    const bx = 14;
    const by = 374;
    const bw = 74;
    const bh = 16;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = ready ? '#2ce8f5' : '#475569';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = ready ? '#2ce8f5' : '#64748b';
    ctx.fillRect(bx + 2, by + 11, Math.round((bw - 4) * pct), 3);
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.fillStyle = ready ? '#ffef3f' : '#94a3b8';
    ctx.fillText(ready ? 'DASH[X]' : 'WAIT..', bx + 5, by + 9);
    ctx.restore();
  }

  _renderModeHudBadge(ctx) {
    if (!this.endlessMode && !this.bossRushMode && this.practiceAttackIndex === null) return;

    ctx.save();
    if (this.endlessMode) {
      ctx.fillStyle = 'rgba(12, 8, 22, 0.85)';
      ctx.fillRect(12, 12, 232, 30);
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2;
      ctx.strokeRect(12, 12, 232, 30);
      ctx.fillStyle = '#fed7aa';
      ctx.font = '10px "Press Start 2P", monospace';
      ctx.fillText(`WAVE ${this.endlessWave}  BEST:${this.endlessBestWave}`, 22, 32);
    } else if (this.bossRushMode) {
      ctx.fillStyle = 'rgba(24, 10, 12, 0.88)';
      ctx.fillRect(12, 12, 238, 30);
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.strokeRect(12, 12, 238, 30);
      ctx.fillStyle = '#ffedd5';
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.fillText(`BOSS RUSH  ${this.turnIndex + 1}/${ATTACK_NAMES.length}`, 22, 31);
    } else if (this.practiceAttackIndex !== null) {
      const meta = ATTACK_META[this.practiceAttackIndex];
      const title = meta ? meta.title : `Attack ${this.practiceAttackIndex + 1}`;
      ctx.fillStyle = 'rgba(8, 12, 24, 0.85)';
      ctx.fillRect(12, 12, 290, 30);
      ctx.strokeStyle = '#2ce8f5';
      ctx.lineWidth = 2;
      ctx.strokeRect(12, 12, 290, 30);
      ctx.fillStyle = '#cffafe';
      ctx.font = '9px "Press Start 2P", monospace';
      const label = `#${this.practiceAttackIndex + 1} ${title}`.slice(0, 28);
      ctx.fillText(label, 20, 31);
    }
    ctx.restore();
  }

  _renderBossHud(ctx) {
    if (this.endlessMode || this.practiceAttackIndex !== null || this.bossRushMode) return;
    if (this.phaseBannerTimer > 0) return;

    const total = ATTACK_NAMES.length;
    const staminaPct = Math.max(0, Math.min(1, 1 - this.turnIndex / total));
    const phaseAccent =
      this.phase >= 5
        ? '#e879f9'
        : this.phase === 4
          ? '#c084fc'
          : this.phase === 3
            ? '#ff4c4c'
            : this.phase === 2
              ? '#2ce8f5'
              : '#e2e8f0';

    ctx.save();
    const x = 14;
    const y = 12;
    const w = 186;
    const h = 30;
    ctx.fillStyle = 'rgba(8, 8, 16, 0.84)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = phaseAccent;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = phaseAccent;
    ctx.font = '8px "Press Start 2P", monospace';
    const titleStr = this.phase >= 5 ? `VOID UNBOUND ${this.turnIndex + 1}/${total}` : `PHASE ${this.phase}/5  ${this.turnIndex + 1}/${total}`;
    ctx.fillText(titleStr, x + 8, y + 13);

    // Boss Stamina Bar
    ctx.fillStyle = '#1f1f2e';
    ctx.fillRect(x + 8, y + 19, w - 16, 6);
    ctx.fillStyle = phaseAccent;
    ctx.fillRect(x + 8, y + 19, Math.round((w - 16) * staminaPct), 6);
    ctx.restore();
  }

  _renderDiffSoulBadge(ctx) {
    const diffSpec = DIFFICULTIES[this.difficulty] || DIFFICULTIES.hard;
    const soulColors = {
      red: '#ff3030',
      blue: '#2ce8f5',
      green: '#4ade80',
      yellow: '#ffef3f',
      purple: '#e879f9'
    };
    const soulMode = (this.soul.mode || 'red').toLowerCase();
    const soulClr = soulColors[soulMode] || '#ffffff';

    ctx.save();
    const x = 14;
    const y = 46;
    ctx.fillStyle = 'rgba(8, 8, 16, 0.84)';
    ctx.fillRect(x, y, 164, 20);
    ctx.strokeStyle = diffSpec.color;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, 76, 20);
    ctx.fillStyle = diffSpec.color;
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillText(diffSpec.shortLabel, x + 7, y + 13);

    ctx.strokeStyle = soulClr;
    ctx.strokeRect(x + 80, y, 84, 20);
    ctx.fillStyle = soulClr;
    ctx.fillText(soulMode.toUpperCase(), x + 88, y + 13);
    ctx.restore();
  }

  _renderStyleRankBadge(ctx) {
    if (this.state !== 'DEFEND_ATTACK' && this.styleScore <= 0) return;
    const colors = { SS: '#e879f9', S: '#ffef3f', A: '#2ce8f5', B: '#4ade80', C: '#cbd5e1' };
    const clr = colors[this.styleRank] || '#ffffff';
    ctx.save();
    ctx.fillStyle = 'rgba(8, 8, 16, 0.85)';
    ctx.fillRect(496, 12, 130, 34);
    ctx.strokeStyle = clr;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(496, 12, 130, 34);
    ctx.fillStyle = clr;
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillText(`RANK ${this.styleRank}`, 506, 28);
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillStyle = '#cbd5e1';
    const dashTxt = this.soul.dashCooldown <= 0 ? 'DASH OK' : 'DASH ..';
    ctx.fillText(`x${this.styleCombo} ${dashTxt}`, 506, 40);
    ctx.restore();
  }

  _renderPopups(ctx) {
    if (this.popups.length === 0) return;
    ctx.save();
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    for (const p of this.popups) {
      const alpha = Math.max(0, Math.min(1, p.timer / (p.maxTimer * 0.55)));
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.strokeText(p.text, Math.round(p.x), Math.round(p.y));
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
    }
    ctx.restore();
  }

  _renderAchievementToast(ctx) {
    if (this.achievementQueue.length === 0) return;
    const toast = this.achievementQueue[0];
    const fadeIn = Math.min(1, (toast.maxTimer - toast.timer) / 0.25);
    const fadeOut = Math.min(1, toast.timer / 0.4);
    const alpha = Math.max(0, Math.min(fadeIn, fadeOut));

    ctx.save();
    ctx.globalAlpha = alpha;
    const w = 236;
    const h = 44;
    const x = 628 - w;
    const y = 12;
    ctx.fillStyle = 'rgba(10, 10, 18, 0.94)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#ffef3f';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = '#ffef3f';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillText('★ ACHIEVEMENT UNLOCKED', x + 10, y + 17);
    ctx.fillStyle = '#ffffff';
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillText(toast.title, x + 10, y + 35);
    ctx.restore();
  }

  _wrapText(ctx, text, maxWidth) {
    const paragraphs = text.split('\n');
    const out = [];
    for (const para of paragraphs) {
      const words = para.split(' ');
      let cur = '';
      for (const w of words) {
        const test = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(test).width > maxWidth && cur) {
          out.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur || para === '') out.push(cur);
    }
    return out;
  }

  _renderFlavorText(ctx) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px "Press Start 2P", monospace';
    const lines = this._wrapText(ctx, this.flavorText, 505);
    lines.forEach((line, i) => {
      ctx.fillText(line, this.box.x + 24, this.box.y + 42 + i * 30);
    });
    ctx.restore();
  }

  _renderBoxDialogue(ctx) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.font = '13px "Press Start 2P", monospace';
    const shown = this.boxDialogue.text.slice(0, this.boxDialogue.charIdx);
    const lines = this._wrapText(ctx, shown, 505);
    lines.forEach((line, i) => {
      if (i < 4) ctx.fillText(line, this.box.x + 22, this.box.y + 38 + i * 28);
    });
    if (this.boxDialogue.charIdx >= this.boxDialogue.text.length) {
      ctx.fillStyle = '#9090a8';
      ctx.font = '10px "Press Start 2P", monospace';
      ctx.fillText('[Z] Continue', this.box.x + 410, this.box.y + 136);
    }
    ctx.restore();
  }

  _renderSansSpeechBubble(ctx) {
    const bx = 392;
    const by = 48;
    const bw = 224;
    const bh = 118;

    ctx.save();
    // Clean minimal speaker tag above speech bubble
    const spkLabel = this.phase >= 5 ? 'GASTER' : 'SANS';
    ctx.fillStyle = this.phase >= 5 ? '#1b1030' : '#101424';
    ctx.fillRect(bx + 4, by - 17, 74, 16);
    ctx.strokeStyle = this.phase >= 5 ? '#e879f9' : '#2ce8f5';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx + 4, by - 17, 74, 16);
    ctx.fillStyle = this.phase >= 5 ? '#e879f9' : '#2ce8f5';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillText(spkLabel, bx + 12, by - 5);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 10);
    ctx.fill();
    // Pointer tail toward Sans's head
    ctx.beginPath();
    ctx.moveTo(bx, by + 48);
    ctx.lineTo(bx - 22, by + 56);
    ctx.lineTo(bx, by + 66);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#07070b';
    ctx.font = 'bold 17px "VT323", "Courier New", monospace';
    const shown = this.sansBubble.text.slice(0, this.sansBubble.charIdx);
    const lines = this._wrapText(ctx, shown, bw - 22);
    lines.forEach((line, i) => {
      if (i < 5) ctx.fillText(line, bx + 12, by + 22 + i * 19);
    });
    if (this.sansBubble.charIdx >= this.sansBubble.text.length) {
      ctx.fillStyle = '#555568';
      ctx.font = 'bold 14px "VT323", monospace';
      ctx.fillText('[Z]', bx + bw - 30, by + bh - 8);
    }
    ctx.restore();
  }

  _renderFightTarget(ctx) {
    const cx = this.box.x + this.box.w / 2;
    const cy = this.box.y + this.box.h / 2;
    const rx = 248;
    const ry = 54;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // Authentic Undertale curved eye-shaped multicolored target reticle clipped smoothly
    const traceEyePath = () => {
      ctx.beginPath();
      ctx.moveTo(cx - rx, cy);
      ctx.quadraticCurveTo(cx, cy - ry * 1.48, cx + rx, cy);
      ctx.quadraticCurveTo(cx, cy + ry * 1.48, cx - rx, cy);
      ctx.closePath();
    };

    ctx.save();
    traceEyePath();
    ctx.clip();

    // Vertical accuracy bands from outer red -> amber -> yellow -> crisp center green
    const bands = [
      { halfW: rx, color: '#b91c1c' },
      { halfW: 190, color: '#ea580c' },
      { halfW: 118, color: '#eab308' },
      { halfW: 54, color: '#84cc16' },
      { halfW: 20, color: '#22c55e' }
    ];
    for (const b of bands) {
      ctx.fillStyle = b.color;
      ctx.fillRect(cx - b.halfW, cy - ry - 6, b.halfW * 2, ry * 2 + 12);
    }

    // Dark geometric grid crosslines & crisp white vertical scale ticks
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy);
    ctx.lineTo(cx + rx, cy);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (const tickOff of [-200, -160, -120, -80, -40, 40, 80, 120, 160, 200]) {
      ctx.fillRect(cx + tickOff - 1, cy - 36, 2, 72);
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 2, cy - 46, 4, 92);
    ctx.restore();

    // Crisp white Undertale outer eye rim
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    traceEyePath();
    ctx.stroke();

    // Moving strike bar (flashes black/white on impact during FIGHT_SLASH)
    const barX = Math.round(cx + this.fightBar.pos * 238);
    const blinkInvert = this.state === 'FIGHT_SLASH' && Math.floor(this.time * 24) % 2 === 0;
    ctx.fillStyle = blinkInvert ? '#000000' : '#ffffff';
    ctx.fillRect(barX - 6, this.box.y + 10, 12, this.box.h - 20);
    ctx.strokeStyle = blinkInvert ? '#ffffff' : '#000000';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(barX - 6, this.box.y + 10, 12, this.box.h - 20);
    ctx.restore();
  }

  _renderActMenu(ctx) {
    const breatheLbl = this.breatheCooldown > 0 ? `Breathe (CD ${this.breatheCooldown})` : 'Breathe (+14HP)';
    const acts = ['Check', 'Talk', breatheLbl, 'Press On'];
    ctx.save();
    ctx.font = '13px "Press Start 2P", monospace';
    acts.forEach((act, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ax = this.box.x + 54 + col * 246;
      const ay = this.box.y + 42 + row * 40;
      const locked = idx === 2 && (this.breatheCooldown > 0 || this.usedBreatheThisTurn);
      if (this.subIndex === idx) {
        drawSoul(ctx, ax - 20, ay - 5, 'red', { scale: 0.85 });
        ctx.fillStyle = locked ? '#b89d38' : '#ffef3f';
      } else {
        ctx.fillStyle = locked ? '#6e6e85' : '#ffffff';
      }
      ctx.fillText(`* ${act}`, ax, ay);
    });
    ctx.fillStyle = '#9090a8';
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillText('[Z] Select   [X] Back', this.box.x + 24, this.box.y + 136);
    ctx.fillStyle = this.breatheCooldown > 0 ? '#94a3b8' : '#4ade80';
    ctx.fillText(this.breatheCooldown > 0 ? `BREATHE CD: ${this.breatheCooldown}` : 'BREATHE: READY', this.box.x + 356, this.box.y + 136);
    ctx.restore();
  }

  _renderItemMenu(ctx) {
    ctx.save();
    if (this.inventory.length === 0) {
      ctx.fillStyle = '#9090a8';
      ctx.font = '14px "Press Start 2P", monospace';
      ctx.fillText('* Your pockets are empty.', this.box.x + 36, this.box.y + 52);
      ctx.restore();
      return;
    }

    const totalPages = Math.max(1, Math.ceil(this.inventory.length / 4));
    const pageItems = this.inventory.slice(this.itemPage * 4, this.itemPage * 4 + 4);
    ctx.font = '13px "Press Start 2P", monospace';
    pageItems.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ix = this.box.x + 54 + col * 255;
      const iy = this.box.y + 44 + row * 40;
      if (this.subIndex === idx) {
        drawSoul(ctx, ix - 18, iy - 5, 'red', { scale: 0.85 });
      }
      const isSpecial = item.kind === 'attack' || item.kind === 'tactical';
      ctx.fillStyle = this.subIndex === idx ? (item.color || '#ffef3f') : isSpecial ? (item.color || '#2ce8f5') : '#ffffff';
      const prefix = item.tag && item.tag !== 'HEAL' ? `[${item.tag}] ` : '* ';
      ctx.fillText(`${prefix}${item.name}`, ix, iy);
    });

    // Item Menu Bone Attack Hazard (Phase 2+)
    if (this.itemMenuBones?.active) {
      const railY = this.box.y + 40 + this.itemMenuBones.row * 40;
      ctx.strokeStyle = 'rgba(255, 68, 68, 0.42)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(this.box.x + 12, railY);
      ctx.lineTo(this.box.x + this.box.w - 12, railY);
      ctx.stroke();
      ctx.setLineDash([]);

      const bx = Math.round(this.itemMenuBones.x);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx, railY - 3, 14, 6);
      ctx.fillRect(bx - 2, railY - 4, 4, 8);
      ctx.fillRect(bx + 12, railY - 4, 4, 8);
      ctx.fillStyle = '#ff4444';
      ctx.fillRect(bx + 2, railY - 1, 10, 2);

      ctx.fillStyle = '#ff5c5c';
      ctx.font = '8px "Press Start 2P", monospace';
      ctx.fillText('! DODGE MENU BONE', this.box.x + this.box.w - 156, this.box.y + 18);
    }

    const selItem = pageItems[this.subIndex] || pageItems[0];
    if (selItem?.desc) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '15px "VT323", "Courier New", monospace';
      ctx.fillText(selItem.desc, this.box.x + 24, this.box.y + 114);
    }

    ctx.fillStyle = '#ffef3f';
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillText(`PAGE ${this.itemPage + 1}/${totalPages}`, this.box.x + 426, this.box.y + 138);
    ctx.fillStyle = '#9090a8';
    ctx.fillText('[Z] Use  [X] Back', this.box.x + 24, this.box.y + 138);
    ctx.restore();
  }

  _renderMercyMenu(ctx) {
    ctx.save();
    const ready =
      !this.endlessMode &&
      this.practiceAttackIndex === null &&
      ((this.phase >= 4 && this.trucePoints >= 3) ||
        this.sans.sleeping ||
        (this.phase === 4 && this.turnIndex >= 18 && !this.hasVoidKey) ||
        this.turnIndex >= ATTACK_NAMES.length - 1);
    drawSoul(ctx, this.box.x + 52, this.box.y + 48, 'red', { scale: 0.9 });
    ctx.fillStyle = ready ? '#ffef3f' : '#ffffff';
    ctx.font = '15px "Press Start 2P", monospace';
    ctx.fillText(this.phase >= 4 || ready ? '* Skip Parody' : '* Spare', this.box.x + 74, this.box.y + 54);

    ctx.fillStyle = ready ? '#4ade80' : '#9090a8';
    ctx.font = '10px "Press Start 2P", monospace';
    const subMsg = this.endlessMode
      ? 'No mercy in endless mode.'
      : this.phase <= 3 && !ready
        ? 'His resolve has not broken.'
        : ready
          ? 'Stop adding phases. Go play original Undertale.'
          : `Use ACT -> Talk (${this.trucePoints}/3) to wrap up early.`;
    ctx.fillText(subMsg, this.box.x + 36, this.box.y + 114);
    ctx.restore();
  }

  _renderClimaxSleepPrompt(ctx) {
    const cx = this.box.x + this.box.w / 2;
    ctx.save();
    ctx.fillStyle = '#ffef3f';
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(this.phase <= 3 ? 'HIS STRENGTH FINALLY GAVE OUT...' : 'HE QUIT MID-SHIFT AGAIN.', cx, this.box.y + 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('<- LEFT: DELIVER THE FINAL BLOW', cx, this.box.y + 124);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('RIGHT: WALK AWAY ->', cx, this.box.y + 144);
    ctx.restore();
  }

  _renderHpRow(ctx) {
    const y = 398;
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px "Press Start 2P", monospace';
    ctx.fillText(this.stats.name, 34, y + 15);
    ctx.fillText(`LV ${this.stats.lv}`, 144, y + 15);

    ctx.font = '11px "Press Start 2P", monospace';
    ctx.fillText('HP', 240, y + 14);

    const barX = 274;
    const barW = 112;
    const barH = 18;
    const safeHp = Math.max(0, this.stats.hp - this.stats.kr);
    const lowHp = this.stats.hp > 0 && this.stats.hp <= Math.ceil(this.stats.maxHp * 0.28);
    const lowPulse = lowHp ? 0.5 + 0.5 * Math.sin(this.time * 12) : 0;

    if (lowHp) {
      ctx.fillStyle = `rgba(255, 48, 48, ${(0.25 + lowPulse * 0.35).toFixed(2)})`;
      ctx.fillRect(barX - 3, y - 3, barW + 6, barH + 6);
    }

    // Missing HP (Red)
    ctx.fillStyle = '#ff1a1a';
    ctx.fillRect(barX, y, barW, barH);
    // Pure HP (Yellow, pulses warm orange when critical)
    ctx.fillStyle = lowHp && lowPulse > 0.65 ? '#ff9b26' : '#ffef3f';
    ctx.fillRect(barX, y, (safeHp / this.stats.maxHp) * barW, barH);
    // KARMA poison segment (Purple)
    if (this.stats.kr > 0) {
      ctx.fillStyle = '#d926ff';
      const safeW = (safeHp / this.stats.maxHp) * barW;
      const krW = (this.stats.kr / this.stats.maxHp) * barW;
      ctx.fillRect(barX + safeW, y, krW, barH);
    }

    // KR Label
    ctx.fillStyle = this.stats.kr > 0 ? '#d926ff' : '#ffffff';
    ctx.font = '12px "Press Start 2P", monospace';
    ctx.fillText('KR', 396, y + 15);

    ctx.fillStyle = this.stats.kr > 0 ? '#d926ff' : (lowHp && lowPulse > 0.55 ? '#ff5c5c' : '#ffffff');
    ctx.font = '14px "Press Start 2P", monospace';
    const hpStr = `${String(this.stats.hp).padStart(2, '0')} / ${this.stats.maxHp}`;
    ctx.fillText(hpStr, 434, y + 15);

    if (this.shieldBarrier) {
      ctx.fillStyle = '#38bdf8';
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.fillText('SHIELD', 554, y + 14);
    } else if (this.assistMode) {
      ctx.fillStyle = '#4ade80';
      ctx.font = '10px "Press Start 2P", monospace';
      ctx.fillText('ASSIST', 558, y + 14);
    }
    ctx.restore();
  }

  _renderGameOver(ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 640, 480);

    const go = this.gameOver;
    if (!go.shattered) {
      const split = go.timer > 0.35 ? 3 : 0;
      drawSoul(ctx, this.soul.x, this.soul.y, 'red', { cracked: go.timer > 0.25, splitOffset: split });
    } else {
      for (const sh of go.shards) {
        drawSoulShard(ctx, sh.x, sh.y, sh.rot, '#ff1e1e');
      }
    }

    if (go.timer >= 1.2) {
      const alpha = Math.min(1, (go.timer - 1.2) / 0.8);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '34px "Press Start 2P", monospace';
      ctx.fillText('GAME OVER', 320, 152);

      ctx.font = '12px "Press Start 2P", monospace';
      ctx.fillStyle = '#e0e0ec';
      if (this.endlessMode) {
        ctx.fillText(`SURVIVED ${this.endlessWave} WAVES | BEST ${this.endlessBestWave}`, 320, 224);
        ctx.fillText('The silence returns to the corridor.', 320, 260);
      } else {
        ctx.fillText(`${this.stats.name}... stay determined.`, 320, 232);
        ctx.fillText(this.phase >= 4 ? 'Seriously, original Undertale is right there.' : 'Do not let this be how it ends.', 320, 266);
      }

      if (go.timer >= 1.5) {
        const retryLabel = this.practiceAttackIndex !== null
          ? `Retry Attack #${this.practiceAttackIndex + 1}`
          : this.endlessMode
            ? 'Retry Endless'
            : this.bossRushMode
              ? 'Retry Boss Rush'
              : `Retry Phase ${this.phase}`;
        const exitLabel = this.practiceAttackIndex !== null
          ? 'Attack Select'
          : 'Return to Title';
        const opts = [
          { label: retryLabel, x: 170 },
          { label: exitLabel, x: 458 }
        ];
        ctx.font = '11px "Press Start 2P", monospace';
        opts.forEach((opt, i) => {
          const oy = 355;
          if (go.choiceIdx === i) {
            const w = ctx.measureText(opt.label).width;
            drawSoul(ctx, opt.x - w / 2 - 16, oy - 6, 'red', { scale: 0.9 });
            ctx.fillStyle = '#ffef3f';
          } else {
            ctx.fillStyle = '#ffffff';
          }
          ctx.fillText(opt.label, opt.x, oy);
        });
      }
      ctx.restore();
    }
  }

  _renderVictory(ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 640, 480);

    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, 544, 384);

    const isBossRush = this.victory.ending === 'boss_rush';
    const isTruce = this.victory.ending === 'truce';
    const isVoidUnbound = this.victory.ending === 'void_unbound';
    ctx.textAlign = 'center';
    ctx.fillStyle = isVoidUnbound ? '#e879f9' : isBossRush ? '#f97316' : isTruce ? '#ffd770' : '#ff4c4c';
    ctx.font = '21px "Press Start 2P", monospace';
    ctx.fillText(
      isVoidUnbound
        ? 'PHASE 5 CLEARED!'
        : isBossRush
          ? 'ALL 24 PATTERNS CLEARED!'
          : isTruce
            ? 'SKIPPED OUT EARLY!'
            : 'UNDERCOOKED CLEARED!',
      320,
      110
    );

    ctx.fillStyle = '#ffffff';
    ctx.font = '11px "Press Start 2P", monospace';
    ctx.fillText(
      isVoidUnbound
        ? 'Okay, five phases was definitely too much. Go replay original Undertale.'
        : isBossRush
          ? `Survived all ${ATTACK_NAMES.length} courses. Compliments to the chef.`
          : isTruce
            ? 'Smart choice: enjoy original Undertale instead of extra sequels.'
            : 'Zero TP bars were harmed in the clearing of this battle.',
      320,
      154
    );

    ctx.font = '14px "Press Start 2P", monospace';
    ctx.fillText(`TURNS SURVIVED: ${this.turnsTaken}`, 320, 214);
    ctx.fillText(`HITS TAKEN:     ${this.hitsTaken}`, 320, 248);

    ctx.fillStyle = '#2ce8f5';
    ctx.font = '24px "Press Start 2P", monospace';
    ctx.fillText(`RANK: ${this.victory.rank}`, 320, 304);

    const opts = [
      { label: 'Return to Title', x: 190, soulX: 88 },
      { label: isBossRush ? 'Rush Again' : 'Fight Again', x: 456, soulX: 382 }
    ];
    opts.forEach((opt, i) => {
      const oy = 376;
      if (this.victory.choiceIdx === i) {
        drawSoul(ctx, opt.soulX, oy - 5, 'red', { scale: 0.9 });
        ctx.fillStyle = '#ffef3f';
      } else {
        ctx.fillStyle = '#ffffff';
      }
      ctx.font = '11px "Press Start 2P", monospace';
      ctx.fillText(opt.label, opt.x, oy);
    });
    ctx.restore();
  }

  _renderPracticeClear(ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 640, 480);

    const meta = ATTACK_META[this.practiceAttackIndex] || {
      index: this.practiceAttackIndex,
      title: ATTACK_NAMES[this.practiceAttackIndex] || 'Attack',
      phase: this.phase,
      soulMode: 'red'
    };

    ctx.save();
    ctx.strokeStyle = '#2ce8f5';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 56, 544, 368);

    ctx.textAlign = 'center';
    ctx.fillStyle = this.practiceClear.noHit ? '#ffef3f' : '#4ade80';
    ctx.font = '20px "Press Start 2P", monospace';
    ctx.fillText(
      this.practiceClear.noHit ? 'NO-HIT CLEAR!' : 'ATTACK CLEARED!',
      320,
      118
    );

    ctx.fillStyle = '#ffffff';
    ctx.font = '13px "Press Start 2P", monospace';
    ctx.fillText(`#${meta.index + 1} ${meta.title}`, 320, 166);

    ctx.fillStyle = '#9898ad';
    ctx.font = '11px "Press Start 2P", monospace';
    ctx.fillText(`PHASE ${meta.phase}   |   HITS TAKEN: ${this.turnHitsTaken}   |   STYLE: ${this.styleRank}`, 320, 212);

    const opts = [
      { label: 'Replay Attack', y: 286 },
      { label: 'Battle Menu (Items/ACT)', y: 326 },
      { label: 'Back to Attack List', y: 366 }
    ];
    ctx.font = '12px "Press Start 2P", monospace';
    opts.forEach((opt, i) => {
      if (this.practiceClear.choiceIdx === i) {
        const w = ctx.measureText(opt.label).width;
        drawSoul(ctx, 328 - w / 2 - 18, opt.y - 5, 'red', { scale: 0.9 });
        ctx.fillStyle = '#ffef3f';
      } else {
        ctx.fillStyle = '#ffffff';
      }
      ctx.fillText(opt.label, 328, opt.y);
    });
    ctx.restore();
  }

  handlePointerMove(x, y) {
    if (this.paused && this.state === 'DEFEND_ATTACK') {
      if (x >= 180 && x <= 460 && y >= 204 && y <= 304) {
        const idx = Math.floor((y - 208) / 32);
        if (idx >= 0 && idx < 3 && this.pauseChoice !== idx) {
          this.pauseChoice = idx;
          audio.menuMove();
        }
      }
      return;
    }
    if (this.state === 'PLAYER_MENU') {
      if (y >= BUTTON_Y && y <= BUTTON_Y + 42) {
        for (let i = 0; i < BUTTON_XS.length; i++) {
          if (x >= BUTTON_XS[i] && x <= BUTTON_XS[i] + 110) {
            if (this.menuIndex !== i) {
              this.menuIndex = i;
              audio.menuMove();
            }
            return;
          }
        }
      }
    } else if (this.state === 'ACT_MENU') {
      const col = x >= this.box.x + 280 ? 1 : 0;
      const row = Math.floor((y - (this.box.y + 18)) / 40);
      if (row >= 0 && row < 2) {
        const idx = row * 2 + col;
        if (idx >= 0 && idx < 4 && this.subIndex !== idx) {
          this.subIndex = idx;
          audio.menuMove();
        }
      }
    } else if (this.state === 'ITEM_MENU') {
      const pageItems = this.inventory.slice(this.itemPage * 4, this.itemPage * 4 + 4);
      const col = x >= this.box.x + 295 ? 1 : 0;
      const row = y >= this.box.y + 58 ? 1 : 0;
      const idx = row * 2 + col;
      if (y >= this.box.y + 18 && y <= this.box.y + 102 && idx < pageItems.length && this.subIndex !== idx) {
        this.subIndex = idx;
        audio.menuMove();
      }
    } else if (this.state === 'GAME_OVER' && this.gameOver.timer >= 1.5) {
      if (y >= 330 && y <= 385) {
        const nextIdx = x >= 320 ? 1 : 0;
        if (this.gameOver.choiceIdx !== nextIdx) {
          this.gameOver.choiceIdx = nextIdx;
          audio.menuMove();
        }
      }
    } else if (this.state === 'VICTORY_SUMMARY') {
      if (y >= 348 && y <= 404) {
        const nextIdx = x >= 320 ? 1 : 0;
        if (this.victory.choiceIdx !== nextIdx) {
          this.victory.choiceIdx = nextIdx;
          audio.menuMove();
        }
      }
    } else if (this.state === 'PRACTICE_CLEAR') {
      const ys = [286, 326, 366];
      for (let i = 0; i < ys.length; i++) {
        if (Math.abs(y - ys[i]) <= 18) {
          if (this.practiceClear.choiceIdx !== i) {
            this.practiceClear.choiceIdx = i;
            audio.menuMove();
          }
          return;
        }
      }
    }
  }

  handlePointerDown(x, y, input) {
    const fireKey = (code) => {
      if (input.tap) input.tap(code);
      else input.triggerPress(code);
    };
    this.handlePointerMove(x, y);
    if (this.paused && this.state === 'DEFEND_ATTACK') {
      if (x >= 180 && x <= 460 && y >= 204 && y <= 304) {
        fireKey('KeyZ');
      } else {
        this.paused = false;
        audio.menuMove();
      }
      return;
    }
    if (this.state === 'PLAYER_MENU') {
      if (y >= BUTTON_Y && y <= BUTTON_Y + 42) {
        for (let i = 0; i < BUTTON_XS.length; i++) {
          if (x >= BUTTON_XS[i] && x <= BUTTON_XS[i] + 110) {
            this.menuIndex = i;
            fireKey('KeyZ');
            return;
          }
        }
      }
    } else if (this.state === 'FIGHT_AIM') {
      if (y >= this.box.y && y <= this.box.y + this.box.h) {
        fireKey('KeyZ');
      }
    } else if (this.state === 'ACT_MENU') {
      if (y >= this.box.y + 114 && y <= this.box.y + 148 && x < this.box.x + 240) {
        fireKey('KeyX');
        return;
      }
      if (y >= this.box.y + 12 && y <= this.box.y + 110) {
        fireKey('KeyZ');
      }
    } else if (this.state === 'ITEM_MENU') {
      if (y >= this.box.y + 122 && y <= this.box.y + 148) {
        if (x >= this.box.x + 390) {
          const totalPages = Math.max(1, Math.ceil(this.inventory.length / 4));
          if (totalPages > 1) {
            this.itemPage = (this.itemPage + 1) % totalPages;
            this.subIndex = 0;
            audio.menuMove();
          }
        } else {
          fireKey('KeyX');
        }
        return;
      }
      if (y >= this.box.y + 18 && y <= this.box.y + 102 && this.inventory.length > 0) {
        fireKey('KeyZ');
      }
    } else if (this.state === 'MERCY_MENU') {
      if (y >= this.box.y && y <= this.box.y + this.box.h) {
        fireKey('KeyZ');
      }
    } else if (this.state === 'DIALOGUE_TEXT') {
      if (this.boxDialogue.charIdx < this.boxDialogue.text.length) {
        this.boxDialogue.charIdx = this.boxDialogue.text.length;
      } else {
        fireKey('KeyZ');
      }
    } else if (this.state === 'SANS_SPEECH') {
      if (this.sansBubble.charIdx < this.sansBubble.text.length) {
        this.sansBubble.charIdx = this.sansBubble.text.length;
      } else {
        fireKey('KeyZ');
      }
    } else if (this.state === 'GAME_OVER' && this.gameOver.timer >= 1.5 && y >= 330 && y <= 385) {
      fireKey('KeyZ');
    } else if (this.state === 'VICTORY_SUMMARY' && y >= 348 && y <= 404) {
      fireKey('KeyZ');
    } else if (this.state === 'PRACTICE_CLEAR' && y >= 264 && y <= 388) {
      fireKey('KeyZ');
    }
  }
}
