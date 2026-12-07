// UNDERCOOKED — Minimalist Undertale Parody Game Loop, Input, Menus & Touch Orchestration

import { ATTACK_META } from './attacks.js';
import { TRACK_CATALOG, audio } from './audio.js';
import { AU_BINGO_DEFS, ACHIEVEMENT_DEFS, BattleEngine, DIFFICULTIES } from './battle.js';
import { ARMORS, WEAPONS } from './equipment.js';
import { SOUL_SKINS, drawSansBattle, drawSoul } from './sprites.js';

const MODIFIERS_STORAGE_KEY = 'undercooked_modifiers_v1';
const PROFILE_STORAGE_KEY = 'undercooked_profile_v1';

const AU_SUBTITLES = [
  'NOBODY ASKED FOR AU #4,827',
  "PLEASE DON'T OPEN FIVE MORE PHASES",
  'THE 2015 ORIGINAL WAS RIGHT THERE',
  'WE LEFT IT ON THE STOVE TOO LONG',
  'EVEN THE BONES ARE GETTING SEASICK',
  'NOW WITH 180 DEGREES OF REGRET',
  'ZERO TP BARS WERE HARMED THIS BUILD',
  'WHO INVITED MYSTERY MAN TO PHASE FIVE'
];

class InputManager {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.virtualHeld = new Set();
    this.virtualSources = new Map();
    this.prevPadButtons = {};
    this.analogX = 0;
    this.analogY = 0;
    this.analogActive = false;
  }

  triggerPress(code) {
    if (!this.held.has(code)) {
      this.pressed.add(code);
    }
    this.held.add(code);
  }

  tap(code) {
    this.pressed.add(code);
  }

  release(code) {
    this.held.delete(code);
  }

  setPointerVirtual(sourceId, code, down) {
    let sources = this.virtualSources.get(code);
    if (!sources) {
      sources = new Set();
      this.virtualSources.set(code, sources);
    }
    const wasDown = sources.size > 0;
    if (down) {
      sources.add(sourceId);
      if (!wasDown) {
        this.pressed.add(code);
      }
      this.virtualHeld.add(code);
    } else {
      sources.delete(sourceId);
      if (sources.size === 0) {
        this.virtualHeld.delete(code);
      }
    }
  }

  setVirtual(code, down) {
    this.setPointerVirtual('default', code, down);
  }

  setAnalogVector(dx, dy, { snapCardinal = true, sourceId = 'vstick' } = {}) {
    const mag = Math.hypot(dx, dy);
    if (!Number.isFinite(mag) || mag < 0.16) {
      this.analogX = 0;
      this.analogY = 0;
      this.analogActive = false;
      this.setPointerVirtual(sourceId, 'ArrowLeft', false);
      this.setPointerVirtual(sourceId, 'ArrowRight', false);
      this.setPointerVirtual(sourceId, 'ArrowUp', false);
      this.setPointerVirtual(sourceId, 'ArrowDown', false);
      return;
    }

    const clampedMag = Math.min(1, mag);
    let ux = dx / mag;
    let uy = dy / mag;
    if (snapCardinal) {
      const ang = Math.atan2(uy, ux);
      const snapRad = (26 * Math.PI) / 180;
      const nearestCardinal = Math.round(ang / (Math.PI / 2)) * (Math.PI / 2);
      if (Math.abs(ang - nearestCardinal) <= snapRad) {
        ux = Math.round(Math.cos(nearestCardinal));
        uy = Math.round(Math.sin(nearestCardinal));
      }
    }

    this.analogX = ux * clampedMag;
    this.analogY = uy * clampedMag;
    this.analogActive = true;

    const dead = 0.30;
    this.setPointerVirtual(sourceId, 'ArrowLeft', this.analogX < -dead);
    this.setPointerVirtual(sourceId, 'ArrowRight', this.analogX > dead);
    this.setPointerVirtual(sourceId, 'ArrowUp', this.analogY < -dead);
    this.setPointerVirtual(sourceId, 'ArrowDown', this.analogY > dead);
  }

  setJoystickVector(dx, dy) {
    this.setAnalogVector(dx, dy, { snapCardinal: true, sourceId: 'vstick' });
  }

  pollGamepad() {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads && pads[0];
    if (!gp) return;

    const map = [
      { idx: 12, code: 'ArrowUp' },
      { idx: 13, code: 'ArrowDown' },
      { idx: 14, code: 'ArrowLeft' },
      { idx: 15, code: 'ArrowRight' },
      { idx: 0, code: 'KeyZ' },
      { idx: 1, code: 'KeyX' },
      { idx: 2, code: 'KeyC' }
    ];

    for (const m of map) {
      const btn = gp.buttons[m.idx];
      const down = Boolean(btn && btn.pressed);
      const prev = Boolean(this.prevPadButtons[m.code]);
      if (down && !prev) this.pressed.add(m.code);
      this.prevPadButtons[m.code] = down;
    }

    if (gp.axes && gp.axes.length >= 2) {
      this.prevPadButtons['StickLeft'] = gp.axes[0] < -0.45;
      this.prevPadButtons['StickRight'] = gp.axes[0] > 0.45;
      this.prevPadButtons['StickUp'] = gp.axes[1] < -0.45;
      this.prevPadButtons['StickDown'] = gp.axes[1] > 0.45;
    }
  }

  isDown(code) {
    if (this.held.has(code) || this.virtualHeld.has(code) || this.prevPadButtons[code]) {
      return true;
    }
    if (code === 'ArrowLeft' && this.prevPadButtons['StickLeft']) return true;
    if (code === 'ArrowRight' && this.prevPadButtons['StickRight']) return true;
    if (code === 'ArrowUp' && this.prevPadButtons['StickUp']) return true;
    if (code === 'ArrowDown' && this.prevPadButtons['StickDown']) return true;
    return false;
  }

  justPressed(code) {
    return this.pressed.has(code);
  }

  endFrame() {
    this.pressed.clear();
  }
}

export class UndercookedGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.input = new InputManager();

    this.mode = 'TITLE'; // TITLE | MODES_MENU | SKIP_MANIFESTO | CONTROLS_LORE | ATTACK_SELECT | BATTLE
    this.titleIndex = 0;
    this.modesIndex = 0;
    this.auSubtitleIdx = 0;
    this._auSubRect = null;
    this.skipChoiceIdx = 0;
    this._skipRects = [];
    this.attackSelectIndex = 0;
    this.attackSelectPage = 0;
    this.customSpeedMult = 1.0;
    this.time = 0;
    this.assistEnabled = false;
    this.touchPcEnabled = false;

    this._titleRects = [];
    this._modesRects = [];
    this._attackCardRects = [];
    this._attackBarButtons = [];
    this._attackPageButtons = [];
    this._onHudSync = null;

    this.profile = this._loadProfile();
    this.modifiers = this._loadModifiers();

    this.battle = new BattleEngine({
      onVictory: () => this.returnToTitle(),
      onReturnTitle: () => this.returnToTitle(),
      onOpenAttackSelect: () => this.openAttackSelect()
    });
    this._applyProfileToBattle();

    this.lastTime = 0;
  }

  _loadProfile() {
    const base = {
      name: 'FRISK',
      weapon: 'Real Knife',
      armor: 'The Locket',
      soulSkin: 'classic'
    };
    if (typeof localStorage === 'undefined') return base;
    try {
      const raw =
        localStorage.getItem(PROFILE_STORAGE_KEY) ||
        localStorage.getItem('undercooked_save_v1') ||
        localStorage.getItem('undertale_last_night_save_v1');
      if (!raw) return base;
      const d = JSON.parse(raw);
      return {
        name: typeof d?.name === 'string' && d.name.trim() ? d.name.trim().slice(0, 10) : base.name,
        weapon: d?.weapon && WEAPONS[d.weapon] ? d.weapon : base.weapon,
        armor: d?.armor && ARMORS[d.armor] ? d.armor : base.armor,
        soulSkin: d?.soulSkin && SOUL_SKINS[d.soulSkin] ? d.soulSkin : base.soulSkin
      };
    } catch {
      return base;
    }
  }

  saveProfile() {
    this._applyProfileToBattle();
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(this.profile));
    } catch {
      // Ignore storage errors
    }
  }

  _applyProfileToBattle() {
    if (!this.battle) return;
    this.battle.stats.name = this.profile.name;
    this.battle.weaponName = this.profile.weapon;
    this.battle.armorName = this.profile.armor;
    this.battle.soulSkin = this.profile.soulSkin;
  }

  _loadModifiers() {
    const base = { ironman: false, hyperSpeed: false, invertedGravity: false, mirrorBox: false };
    if (typeof localStorage === 'undefined') return base;
    try {
      const raw =
        localStorage.getItem(MODIFIERS_STORAGE_KEY) ||
        localStorage.getItem('undertale_last_night_modifiers_v1');
      const parsed = raw ? JSON.parse(raw) : {};
      return { ...base, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
    } catch {
      return base;
    }
  }

  _saveModifiers() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(MODIFIERS_STORAGE_KEY, JSON.stringify(this.modifiers));
    } catch {
      // Ignore storage errors
    }
  }

  returnToTitle() {
    this.mode = 'TITLE';
    audio.setTempoMult?.(1.0);
    if (audio.ctx && audio.ctx.state === 'running') {
      audio.playBGM('title');
    } else {
      audio.stopBGM();
    }
    this._onHudSync?.();
  }

  jumpToBattlePhase(phase = 1) {
    audio.ensureContext();
    this.mode = 'BATTLE';
    this.battle.assistMode = this.assistEnabled;
    this.battle.resetBattle({
      phase,
      name: this.profile.name,
      weapon: this.profile.weapon,
      armor: this.profile.armor,
      soulSkin: this.profile.soulSkin,
      hasVoidKey: true,
      modifiers: this.modifiers,
      customSpeedMult: this.customSpeedMult
    });
    this._onHudSync?.();
  }

  startAttackPractice(index) {
    audio.ensureContext();
    this.mode = 'BATTLE';
    this.battle.assistMode = this.assistEnabled;
    this.battle.resetBattle({
      practiceAttackIndex: index,
      name: this.profile.name,
      weapon: this.profile.weapon,
      armor: this.profile.armor,
      soulSkin: this.profile.soulSkin,
      hasVoidKey: true,
      modifiers: this.modifiers,
      customSpeedMult: this.customSpeedMult
    });
    this._onHudSync?.();
  }

  startEndlessBattle() {
    audio.ensureContext();
    this.mode = 'BATTLE';
    this.battle.assistMode = this.assistEnabled;
    this.battle.resetBattle({
      endless: true,
      phase: 4,
      name: this.profile.name,
      weapon: this.profile.weapon,
      armor: this.profile.armor,
      soulSkin: this.profile.soulSkin,
      hasVoidKey: true,
      modifiers: this.modifiers,
      customSpeedMult: this.customSpeedMult
    });
    this._onHudSync?.();
  }

  startBossRush() {
    audio.ensureContext();
    this.mode = 'BATTLE';
    this.battle.assistMode = this.assistEnabled;
    this.battle.resetBattle({
      bossRush: true,
      phase: 1,
      name: this.profile.name,
      weapon: this.profile.weapon,
      armor: this.profile.armor,
      soulSkin: this.profile.soulSkin,
      hasVoidKey: true,
      modifiers: this.modifiers,
      customSpeedMult: this.customSpeedMult
    });
    this._onHudSync?.();
  }

  cycleSpeedMultiplier() {
    const speeds = [0.75, 1.0, 1.25, 1.5];
    const idx = speeds.findIndex((s) => Math.abs(s - this.customSpeedMult) < 0.05);
    this.customSpeedMult = speeds[(idx + 1) % speeds.length];
    audio.menuMove();
  }

  cycleDifficulty() {
    const order = ['normal', 'hard', 'nightmare'];
    const idx = order.indexOf(this.battle.difficulty);
    const nextId = order[(idx + 1) % order.length];
    this.battle.setDifficulty(nextId);
    audio.menuMove();
    this._onHudSync?.();
    return nextId;
  }

  openAttackSelect() {
    audio.ensureContext();
    audio.stopBGM();
    this.attackSelectPage = Math.floor((this.attackSelectIndex || 0) / 12);
    this.mode = 'ATTACK_SELECT';
    this._onHudSync?.();
  }

  openModesMenu() {
    audio.ensureContext();
    this.modesIndex = 0;
    this.mode = 'MODES_MENU';
    this._onHudSync?.();
  }

  rerollAuSubtitle() {
    this.auSubtitleIdx = (this.auSubtitleIdx + 1) % AU_SUBTITLES.length;
    audio.menuMove();
    return AU_SUBTITLES[this.auSubtitleIdx];
  }

  openSkipManifesto() {
    audio.ensureContext();
    audio.setTempoMult?.(1.0);
    if (audio.ctx && audio.ctx.state === 'running') {
      audio.playBGM('victory');
    }
    this.battle.unlockAchievement('True Original Fan');
    this.skipChoiceIdx = 0;
    this.mode = 'SKIP_MANIFESTO';
    this._onHudSync?.();
  }

  getTitleOptions() {
    return [
      { label: 'PLAY', action: () => this.jumpToBattlePhase(1) },
      { label: 'PRACTICE', action: () => this.openAttackSelect() },
      { label: 'MODES', action: () => this.openModesMenu() },
      { label: 'SKIP GAME', action: () => this.openSkipManifesto() }
    ];
  }

  getModesMenuOptions() {
    return [
      { label: 'Phase 1: Warm-Up', action: () => this.jumpToBattlePhase(1) },
      { label: 'Phase 2: Waving Bone Tide', action: () => this.jumpToBattlePhase(2) },
      { label: 'Phase 3: Burners & Slash', action: () => this.jumpToBattlePhase(3) },
      { label: 'Phase 4: Upside-Down Logic', action: () => this.jumpToBattlePhase(4) },
      { label: 'Phase 5: Mystery Man', action: () => this.jumpToBattlePhase(5) },
      { label: `Boss Rush (${ATTACK_META.length} Attacks)`, action: () => this.startBossRush() },
      { label: 'Endless Leftovers Mode', action: () => this.startEndlessBattle() },
      { label: 'Controls & Kitchen Notes', action: () => { this.mode = 'CONTROLS_LORE'; this._onHudSync?.(); } },
      { label: 'Back to Title', action: () => this.returnToTitle() }
    ];
  }

  handleCanvasHover(x, y) {
    if (this.mode === 'TITLE') {
      for (const r of this._titleRects) {
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          if (this.titleIndex !== r.idx) {
            this.titleIndex = r.idx;
            audio.menuMove();
          }
          return;
        }
      }
    } else if (this.mode === 'MODES_MENU') {
      for (const r of this._modesRects) {
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          if (this.modesIndex !== r.idx) {
            this.modesIndex = r.idx;
            audio.menuMove();
          }
          return;
        }
      }
    } else if (this.mode === 'SKIP_MANIFESTO') {
      for (const r of this._skipRects) {
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          if (this.skipChoiceIdx !== r.idx) {
            this.skipChoiceIdx = r.idx;
            audio.menuMove();
          }
          return;
        }
      }
    } else if (this.mode === 'ATTACK_SELECT') {
      for (const r of this._attackCardRects) {
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          if (this.attackSelectIndex !== r.idx) {
            this.attackSelectIndex = r.idx;
            audio.menuMove();
          }
          return;
        }
      }
    } else if (this.mode === 'BATTLE') {
      this.battle.handlePointerMove?.(x, y);
    }
  }

  handleCanvasClick(x, y) {
    if (this.mode === 'TITLE') {
      const sr = this._auSubRect;
      if (sr && x >= sr.x && x <= sr.x + sr.w && y >= sr.y && y <= sr.y + sr.h) {
        this.rerollAuSubtitle();
        return;
      }
      for (const r of this._titleRects) {
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          this.titleIndex = r.idx;
          audio.menuSelect();
          const opts = this.getTitleOptions();
          opts[this.titleIndex]?.action();
          return;
        }
      }
    } else if (this.mode === 'MODES_MENU') {
      for (const r of this._modesRects) {
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          this.modesIndex = r.idx;
          audio.menuSelect();
          this.getModesMenuOptions()[r.idx]?.action();
          return;
        }
      }
    } else if (this.mode === 'SKIP_MANIFESTO') {
      for (const r of this._skipRects) {
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          this.skipChoiceIdx = r.idx;
          audio.menuSelect();
          if (r.idx === 0) this.jumpToBattlePhase(1);
          else this.returnToTitle();
          return;
        }
      }
    } else if (this.mode === 'ATTACK_SELECT') {
      for (const btn of this._attackPageButtons) {
        if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
          btn.action();
          return;
        }
      }
      for (const btn of this._attackBarButtons) {
        if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
          btn.action();
          return;
        }
      }
      for (const r of this._attackCardRects) {
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          this.attackSelectIndex = r.idx;
          this.attackSelectPage = Math.floor(r.idx / 12);
          audio.menuSelect();
          this.startAttackPractice(r.idx);
          return;
        }
      }
    } else if (this.mode === 'CONTROLS_LORE') {
      audio.menuMove();
      this.mode = 'TITLE';
    } else if (this.mode === 'BATTLE') {
      this.battle.usedMouseThisBattle = true;
      this.battle.handlePointerDown?.(x, y, this.input);
    }
  }

  update(dt) {
    this.time += dt;
    this.input.pollGamepad();

    if (this.mode === 'TITLE') {
      const opts = this.getTitleOptions();
      if (this.input.justPressed('ArrowLeft') || this.input.justPressed('KeyA') ||
          this.input.justPressed('ArrowRight') || this.input.justPressed('KeyD')) {
        this.titleIndex = this.titleIndex ^ 1;
        audio.menuMove();
      } else if (this.input.justPressed('ArrowUp') || this.input.justPressed('KeyW') ||
                 this.input.justPressed('ArrowDown') || this.input.justPressed('KeyS')) {
        this.titleIndex = this.titleIndex ^ 2;
        audio.menuMove();
      } else if (this.input.justPressed('KeyR')) {
        this.rerollAuSubtitle();
      } else if (this.input.justPressed('KeyZ') || this.input.justPressed('Enter')) {
        audio.menuSelect();
        opts[this.titleIndex]?.action();
      }
    } else if (this.mode === 'MODES_MENU') {
      const opts = this.getModesMenuOptions();
      if (this.input.justPressed('ArrowUp') || this.input.justPressed('KeyW')) {
        this.modesIndex = (this.modesIndex - 1 + opts.length) % opts.length;
        audio.menuMove();
      } else if (this.input.justPressed('ArrowDown') || this.input.justPressed('KeyS')) {
        this.modesIndex = (this.modesIndex + 1) % opts.length;
        audio.menuMove();
      } else if (this.input.justPressed('KeyZ') || this.input.justPressed('Enter')) {
        audio.menuSelect();
        opts[this.modesIndex]?.action();
      } else if (this.input.justPressed('KeyX') || this.input.justPressed('Escape')) {
        audio.menuMove();
        this.returnToTitle();
      }
    } else if (this.mode === 'SKIP_MANIFESTO') {
      if (
        this.input.justPressed('ArrowLeft') ||
        this.input.justPressed('ArrowRight') ||
        this.input.justPressed('KeyA') ||
        this.input.justPressed('KeyD')
      ) {
        this.skipChoiceIdx = this.skipChoiceIdx ^ 1;
        audio.menuMove();
      } else if (this.input.justPressed('KeyZ') || this.input.justPressed('Enter')) {
        audio.menuSelect();
        if (this.skipChoiceIdx === 0) this.jumpToBattlePhase(1);
        else this.returnToTitle();
      } else if (this.input.justPressed('KeyX') || this.input.justPressed('Escape')) {
        audio.menuMove();
        this.returnToTitle();
      }
    } else if (this.mode === 'ATTACK_SELECT') {
      this._updateAttackSelect();
    } else if (this.mode === 'CONTROLS_LORE') {
      if (
        this.input.justPressed('KeyX') ||
        this.input.justPressed('KeyZ') ||
        this.input.justPressed('Enter') ||
        this.input.justPressed('Escape')
      ) {
        audio.menuMove();
        this.returnToTitle();
      }
    } else if (this.mode === 'BATTLE') {
      this.battle.assistMode = this.assistEnabled;
      this.battle.update(dt, this.input);
    }

    this.input.endFrame();
  }

  _updateAttackSelect() {
    const count = ATTACK_META.length;
    if (count === 0) return;
    const PER_PAGE = 12;
    const pageCount = Math.max(1, Math.ceil(count / PER_PAGE));

    if (this.input.justPressed('ArrowLeft') || this.input.justPressed('KeyA')) {
      this.attackSelectIndex = (this.attackSelectIndex - 1 + count) % count;
      this.attackSelectPage = Math.floor(this.attackSelectIndex / PER_PAGE);
      audio.menuMove();
    } else if (this.input.justPressed('ArrowRight') || this.input.justPressed('KeyD')) {
      this.attackSelectIndex = (this.attackSelectIndex + 1) % count;
      this.attackSelectPage = Math.floor(this.attackSelectIndex / PER_PAGE);
      audio.menuMove();
    } else if (this.input.justPressed('ArrowUp') || this.input.justPressed('KeyW')) {
      let next = this.attackSelectIndex - 2;
      if (next < 0) {
        const col = this.attackSelectIndex % 2;
        next = count - 1;
        while (next % 2 !== col && next > 0) next -= 1;
      }
      this.attackSelectIndex = next;
      this.attackSelectPage = Math.floor(this.attackSelectIndex / PER_PAGE);
      audio.menuMove();
    } else if (this.input.justPressed('ArrowDown') || this.input.justPressed('KeyS')) {
      let next = this.attackSelectIndex + 2;
      if (next >= count) next = this.attackSelectIndex % 2;
      this.attackSelectIndex = next;
      this.attackSelectPage = Math.floor(this.attackSelectIndex / PER_PAGE);
      audio.menuMove();
    } else if (this.input.justPressed('KeyQ')) {
      this.attackSelectPage = (this.attackSelectPage - 1 + pageCount) % pageCount;
      this.attackSelectIndex = Math.min(count - 1, this.attackSelectPage * PER_PAGE);
      audio.menuMove();
    } else if (this.input.justPressed('KeyE')) {
      this.attackSelectPage = (this.attackSelectPage + 1) % pageCount;
      this.attackSelectIndex = Math.min(count - 1, this.attackSelectPage * PER_PAGE);
      audio.menuMove();
    } else if (this.input.justPressed('KeyC')) {
      this.cycleSpeedMultiplier();
    } else if (this.input.justPressed('KeyZ') || this.input.justPressed('Enter')) {
      audio.menuSelect();
      this.startAttackPractice(this.attackSelectIndex);
    } else if (this.input.justPressed('KeyX') || this.input.justPressed('Escape')) {
      audio.menuMove();
      this.returnToTitle();
    }
  }

  render() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;

    if (this.mode === 'TITLE') {
      this._renderTitle(ctx);
    } else if (this.mode === 'MODES_MENU') {
      this._renderModesMenu(ctx);
    } else if (this.mode === 'SKIP_MANIFESTO') {
      this._renderSkipManifesto(ctx);
    } else if (this.mode === 'ATTACK_SELECT') {
      this._renderAttackSelect(ctx);
    } else if (this.mode === 'CONTROLS_LORE') {
      this._renderControlsGuide(ctx);
    } else if (this.mode === 'BATTLE') {
      this.battle.render(ctx);
    }
  }

  _fitText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let out = text;
    while (out.length > 3 && ctx.measureText(`${out}…`).width > maxWidth) {
      out = out.slice(0, -1);
    }
    return `${out}…`;
  }

  _renderTitle(ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 640, 480);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px "Press Start 2P", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('UNDERCOOKED', 320, 62);

    const subText = AU_SUBTITLES[this.auSubtitleIdx] || AU_SUBTITLES[0];
    this._auSubRect = { x: 48, y: 74, w: 544, h: 24 };
    ctx.fillStyle = '#ffef3f';
    ctx.font = 'bold 10px "Press Start 2P", monospace';
    ctx.fillText(`${subText}  [R]`, 320, 92);

    // Classic 1-bit Undertale monochrome Sans standing on pure black
    drawSansBattle(ctx, 320, 286, {
      time: this.time,
      expression: 'normal',
      pose: 'pockets',
      phase: 1
    });

    // Clean 4-option classic Undertale 2x2 Menu
    const opts = this.getTitleOptions();
    const coords = [
      { x: 196, y: 356 },
      { x: 444, y: 356 },
      { x: 196, y: 398 },
      { x: 444, y: 398 }
    ];
    this._titleRects = [];
    ctx.font = '14px "Press Start 2P", monospace';
    ctx.textAlign = 'left';
    opts.forEach((opt, idx) => {
      const pos = coords[idx];
      const w = ctx.measureText(opt.label).width;
      const textLeft = Math.round(pos.x - w / 2);
      this._titleRects.push({ idx, x: textLeft - 34, y: pos.y - 20, w: w + 48, h: 32 });
      if (idx === this.titleIndex) {
        drawSoul(ctx, textLeft - 20, pos.y - 5, 'red', { scale: 0.9 });
        ctx.fillStyle = '#ffef3f';
      } else {
        ctx.fillStyle = '#ffffff';
      }
      ctx.fillText(opt.label, textLeft, pos.y);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillText('[Z] / Click: Select   •   [R] Subtitle   •   [M] Mute', 320, 452);
    ctx.restore();
  }

  _renderModesMenu(ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 640, 480);

    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(72, 36, 496, 408);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffef3f';
    ctx.font = '15px "Press Start 2P", monospace';
    ctx.fillText('MODES & PHASES', 320, 74);

    const opts = this.getModesMenuOptions();
    this._modesRects = [];
    ctx.textAlign = 'left';
    ctx.font = '11px "Press Start 2P", monospace';
    opts.forEach((opt, idx) => {
      const oy = 116 + idx * 32;
      this._modesRects.push({ idx, x: 96, y: oy - 18, w: 448, h: 28 });
      if (idx === this.modesIndex) {
        drawSoul(ctx, 126, oy - 5, 'red', { scale: 0.9 });
        ctx.fillStyle = '#ffef3f';
      } else {
        ctx.fillStyle = '#ffffff';
      }
      ctx.fillText(this._fitText(ctx, opt.label, 396), 148, oy);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillText('[Z] Confirm   •   [X / Esc] Back to Title', 320, 424);
    ctx.restore();
  }

  _renderSkipManifesto(ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 640, 480);

    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(44, 42, 552, 396);

    drawSoul(ctx, 320, 78, 'red', { scale: 1.25 });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffef3f';
    ctx.font = '17px "Press Start 2P", monospace';
    ctx.fillText('YOU SKIPPED OUT EARLY!', 320, 124);

    ctx.fillStyle = '#2ce8f5';
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillText('★ TROPHY UNLOCKED: True Original Fan', 320, 150);

    const lines = [
      'Every indie hit spawns ten thousand fan games—',
      'usually featuring the same hallway and glowing eye.',
      '',
      'You took one look at five extra phases,',
      'waving bone oceans, and an upside-down screen,',
      'and went back to play 2015 Undertale instead.',
      '',
      'Honestly? Sans respects the time management.'
    ];
    ctx.font = '20px "VT323", "Courier New", monospace';
    lines.forEach((ln, i) => {
      ctx.fillStyle = i >= 6 ? '#4ade80' : '#f8fafc';
      ctx.fillText(ln, 320, 190 + i * 22);
    });

    const choices = [
      { label: 'Play Parody Anyway', x: 184 },
      { label: 'Back to Title', x: 472 }
    ];
    this._skipRects = [];
    ctx.font = '11px "Press Start 2P", monospace';
    choices.forEach((c, idx) => {
      const oy = 398;
      const w = ctx.measureText(c.label).width;
      this._skipRects.push({ idx, x: c.x - w / 2 - 24, y: oy - 18, w: w + 40, h: 30 });
      if (this.skipChoiceIdx === idx) {
        drawSoul(ctx, c.x - w / 2 - 16, oy - 5, 'red', { scale: 0.9 });
        ctx.fillStyle = '#ffef3f';
      } else {
        ctx.fillStyle = '#ffffff';
      }
      ctx.fillText(c.label, c.x, oy);
    });

    ctx.restore();
  }

  _wrapText(ctx, text, maxWidth) {
    const words = String(text || '').split(' ');
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  _renderAttackSelect(ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 640, 480);

    const PER_PAGE = 12;
    const total = ATTACK_META.length;
    const pageCount = Math.max(1, Math.ceil(total / PER_PAGE));
    const page = Math.max(0, Math.min(pageCount - 1, this.attackSelectPage || 0));
    const startIdx = page * PER_PAGE;
    const slice = ATTACK_META.slice(startIdx, startIdx + PER_PAGE);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffef3f';
    ctx.font = '13px "Press Start 2P", monospace';
    ctx.fillText('ATTACK PRACTICE SELECT', 320, 24);

    const noHitCount = this.battle.noHitAttacks.size;
    ctx.fillStyle = '#9898ad';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillText(
      `${total} Patterns (Phases 1-5)  |  ★ NO-HIT: ${noHitCount}/${total}  |  PAGE ${page + 1}/${pageCount}`,
      320,
      40
    );

    const diffSpec = DIFFICULTIES[this.battle.difficulty] || DIFFICULTIES.hard;
    this._attackPageButtons = [
      {
        x: 24,
        y: 47,
        w: 98,
        h: 20,
        color: '#2ce8f5',
        label: '< [Q] PREV',
        action: () => {
          this.attackSelectPage = (page - 1 + pageCount) % pageCount;
          this.attackSelectIndex = Math.min(total - 1, this.attackSelectPage * PER_PAGE);
          audio.menuMove();
        }
      },
      {
        x: 210,
        y: 47,
        w: 220,
        h: 20,
        color: diffSpec.color,
        label: `DIFF: ${diffSpec.label}`,
        action: () => this.cycleDifficulty()
      },
      {
        x: 518,
        y: 47,
        w: 98,
        h: 20,
        color: '#2ce8f5',
        label: 'NEXT [E] >',
        action: () => {
          this.attackSelectPage = (page + 1) % pageCount;
          this.attackSelectIndex = Math.min(total - 1, this.attackSelectPage * PER_PAGE);
          audio.menuMove();
        }
      }
    ];

    for (const pb of this._attackPageButtons) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(pb.x, pb.y, pb.w, pb.h);
      ctx.strokeStyle = pb.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pb.x, pb.y, pb.w, pb.h);
      ctx.fillStyle = pb.color;
      ctx.font = '8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(pb.label, pb.x + pb.w / 2, pb.y + 14);
    }

    const phaseColors = {
      1: '#ffffff',
      2: '#2ce8f5',
      3: '#fb923c',
      4: '#c084fc',
      5: '#e879f9'
    };
    const soulColors = {
      red: '#ff2a2a',
      blue: '#38bdf8',
      green: '#4ade80',
      yellow: '#facc15',
      purple: '#d946ef',
      'purple+red': '#d946ef',
      mixed: '#e879f9'
    };

    const startX = 24;
    const startY = 74;
    const cardW = 290;
    const cardH = 38;
    const gapX = 12;
    const gapY = 6;

    this._attackCardRects = [];

    slice.forEach((item, localIdx) => {
      const idx = startIdx + localIdx;
      const col = localIdx % 2;
      const row = Math.floor(localIdx / 2);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);
      const selected = idx === this.attackSelectIndex;
      const noHitCleared = this.battle.noHitAttacks.has(idx);

      this._attackCardRects.push({ idx, x, y, w: cardW, h: cardH });

      ctx.fillStyle = '#000000';
      ctx.fillRect(x, y, cardW, cardH);
      ctx.strokeStyle = selected ? '#ffef3f' : noHitCleared ? '#854d0e' : '#52525b';
      ctx.lineWidth = selected ? 2 : 1;
      ctx.strokeRect(x, y, cardW, cardH);

      if (selected) {
        drawSoul(ctx, x + 12, y + 19, 'red', { scale: 0.65 });
      } else {
        ctx.fillStyle = noHitCleared ? '#facc15' : '#52525b';
        ctx.font = '10px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(noHitCleared ? '★' : '·', x + 12, y + 23);
      }

      const pColor = phaseColors[item.phase] || '#ffffff';
      const modeKey = String(item.soulMode || 'red').toLowerCase();
      const sColor = soulColors[modeKey] || '#e879f9';

      ctx.textAlign = 'left';
      ctx.fillStyle = selected ? '#ffef3f' : '#ffffff';
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.fillText(this._fitText(ctx, `${idx + 1}. ${item.title}`, cardW - 90), x + 24, y + 16);

      ctx.fillStyle = pColor;
      ctx.font = '7px "Press Start 2P", monospace';
      ctx.fillText(`PH${item.phase}`, x + 24, y + 30);

      ctx.fillStyle = sColor;
      ctx.fillText(String(item.soulMode || 'RED').toUpperCase(), x + 64, y + 30);

      const stars = Math.min(5, Math.max(1, item.stars || 3));
      ctx.textAlign = 'right';
      ctx.fillStyle = noHitCleared ? '#facc15' : '#94a3b8';
      ctx.fillText('★'.repeat(stars), x + cardW - 8, y + 23);
    });

    const sel = ATTACK_META[this.attackSelectIndex];
    ctx.fillStyle = '#000000';
    ctx.fillRect(24, 348, 592, 76);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 348, 592, 76);

    if (sel) {
      const noHitStr = this.battle.noHitAttacks.has(sel.index) ? '  ★ NO-HIT' : '';
      const starsStr = '★'.repeat(sel.stars || 3) + '☆'.repeat(Math.max(0, 5 - (sel.stars || 3)));
      ctx.textAlign = 'left';
      ctx.fillStyle = '#2ce8f5';
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.fillText(
        `#${sel.index + 1} ${sel.title}  |  PHASE ${sel.phase}  |  ${String(sel.soulMode || 'red').toUpperCase()}${noHitStr}`,
        38,
        369
      );
      ctx.textAlign = 'right';
      ctx.fillStyle = '#facc15';
      ctx.fillText(starsStr, 602, 369);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '16px "VT323", "Courier New", monospace';
      const descLines = this._wrapText(ctx, sel.desc || 'Practice this attack pattern.', 562);
      descLines.slice(0, 2).forEach((ln, i) => {
        ctx.fillText(ln, 38, 392 + i * 17);
      });
    }

    const barBtns = [
      {
        x: 24,
        y: 436,
        w: 136,
        h: 28,
        color: '#ffef3f',
        label: `[C] SPD: ${this.customSpeedMult.toFixed(2)}x`,
        action: () => this.cycleSpeedMultiplier()
      },
      {
        x: 170,
        y: 436,
        w: 158,
        h: 28,
        color: '#2ce8f5',
        label: '[Z] PRACTICE',
        action: () => {
          audio.menuSelect();
          this.startAttackPractice(this.attackSelectIndex);
        }
      },
      {
        x: 338,
        y: 436,
        w: 154,
        h: 28,
        color: '#fb923c',
        label: `BOSS RUSH (${total})`,
        action: () => {
          audio.menuSelect();
          this.startBossRush();
        }
      },
      {
        x: 502,
        y: 436,
        w: 114,
        h: 28,
        color: '#94a3b8',
        label: '[X] TITLE',
        action: () => {
          audio.menuMove();
          this.returnToTitle();
        }
      }
    ];
    this._attackBarButtons = barBtns;
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    for (const b of barBtns) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = b.color;
      ctx.fillText(b.label, b.x + b.w / 2, b.y + 18);
    }

    ctx.restore();
  }

  _renderControlsGuide(ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 640, 480);

    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 26, 584, 428);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffef3f';
    ctx.font = '15px "Press Start 2P", monospace';
    ctx.fillText('CONTROLS & KITCHEN NOTES', 320, 62);

    ctx.textAlign = 'left';
    ctx.font = '9px "Press Start 2P", monospace';
    const rows = [
      { c: '#4ade80', t: 'RULE ZERO:     The 2015 original is better. Still, have fun!' },
      { c: '#ffffff', t: 'MOVE / SHIELD: Arrows / WASD / D-Pad / Stick / Arena Drag' },
      { c: '#ffef3f', t: 'FIGHT & ITEMS: Center [Z] bar = CRIT. 5 Item Attacks!' },
      { c: '#2ce8f5', t: 'DASH / GRAZE:  [X]/[Shift] i-frame dash (-0.12s per graze)' },
      { c: '#38bdf8', t: 'SCREEN FLIP:   At 180 deg upside-down, steering inverts too!' },
      { c: '#94a3b8', t: 'PAUSE / MUTE:  [P] or [Esc] to pause  |  [M] toggle audio' },
      { c: '#2ce8f5', t: 'BLUE / ORANGE: Blue = stand still! Orange = keep moving!' },
      { c: '#4ade80', t: 'GREEN/YELLOW:  Face spears to block / Hold [Z] for Big Shots' },
      { c: '#e879f9', t: 'PURPLE RAILS:  Hop between 3 glowing rails ([Up]/[Down])' },
      { c: '#c084fc', t: 'TOUCH PC MODE: Click [Touch PC] top-right for side docks' }
    ];

    rows.forEach((r, idx) => {
      ctx.fillStyle = r.c;
      ctx.fillText(r.t, 44, 102 + idx * 30);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px "Press Start 2P", monospace';
    ctx.fillText('Press [Z], [X], or Click to Return to Title', 320, 430);
    ctx.restore();
  }

  startLoop() {
    if (typeof window === 'undefined') return;
    let lastHudSync = 0;
    const step = (ts) => {
      if (!this.lastTime) this.lastTime = ts;
      const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTime) / 1000));
      this.lastTime = ts;
      this.update(dt);
      this.render();
      if (this._onHudSync && ts - lastHudSync > 120) {
        lastHudSync = ts;
        this._onHudSync();
      }
      window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }
}

// --- Browser Bootstrap ---
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) return;
    const game = new UndercookedGame(canvas);

    window.__UNDERCOOKED__ = game;
    window.__UNDERTALE_LAST_NIGHT__ = game;

    const toCanvasCoords = (ev) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((ev.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
        y: ((ev.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height
      };
    };

    const preventKeys = new Set([
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'
    ]);

    const btnMute = document.getElementById('btnMute');
    const btnDrawerMute = document.getElementById('btnDrawerMute');
    const syncMuteButtons = () => {
      if (btnMute) btnMute.textContent = audio.muted ? '🔇' : '🔊';
      if (btnDrawerMute) btnDrawerMute.textContent = audio.muted ? '🔇 Audio: OFF' : '🔊 Audio: ON';
    };

    const ensureTitleMusic = () => {
      audio.ensureContext();
      if (game.mode === 'TITLE' && !audio.currentTrack) {
        audio.playBGM('title');
      }
    };

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        for (const mid of ['achievementsModal', 'jukeboxModal', 'modifiersModal', 'gameDrawer']) {
          const modal = document.getElementById(mid);
          if (modal && !modal.classList.contains('hidden')) {
            modal.classList.add('hidden');
            return;
          }
        }
      }
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (preventKeys.has(e.code)) e.preventDefault();
      ensureTitleMusic();
      if (e.code === 'KeyM') {
        audio.toggleMute();
        syncMuteButtons();
        return;
      }
      game.input.triggerPress(e.code);
    });

    window.addEventListener('keyup', (e) => {
      game.input.release(e.code);
    });

    // Touchscreen School PC Mode Toggle + Desktop Touch Auto-Detection
    const TOUCH_PC_KEY = 'undercooked_touch_pc_v1';
    const btnTouchPc = document.getElementById('btnTouchPc');
    const btnDrawerTouchPc = document.getElementById('btnDrawerTouchPc');
    const isDesktopViewport = () =>
      typeof window !== 'undefined' && window.innerWidth >= 781 && window.innerHeight >= 541;
    let touchPcEnabled = false;
    let explicitTouchPcPref = null;
    try {
      const savedTouchPc = localStorage.getItem(TOUCH_PC_KEY);
      if (savedTouchPc === '1' || savedTouchPc === '0') {
        explicitTouchPcPref = savedTouchPc;
        touchPcEnabled = savedTouchPc === '1';
      }
    } catch {}
    game.touchPcEnabled = touchPcEnabled;

    const applyTouchPcMode = (persist = false) => {
      game.touchPcEnabled = touchPcEnabled;
      document.body.classList.toggle('touch-pc-mode', touchPcEnabled);
      if (btnTouchPc) {
        btnTouchPc.classList.toggle('active', touchPcEnabled);
        btnTouchPc.textContent = touchPcEnabled ? '👆 Touch PC: ON' : '👆 Touch PC';
      }
      if (btnDrawerTouchPc) {
        btnDrawerTouchPc.classList.toggle('active', touchPcEnabled);
        btnDrawerTouchPc.textContent = touchPcEnabled ? '👆 Touch PC: ON' : '👆 Touch PC: OFF';
      }
      if (persist) {
        try {
          localStorage.setItem(TOUCH_PC_KEY, touchPcEnabled ? '1' : '0');
          explicitTouchPcPref = touchPcEnabled ? '1' : '0';
        } catch {}
      }
    };
    applyTouchPcMode(false);

    const toggleTouchPcMode = (btn) => {
      touchPcEnabled = !touchPcEnabled;
      applyTouchPcMode(true);
      btn?.blur();
      canvas.focus();
    };
    btnTouchPc?.addEventListener('click', () => toggleTouchPcMode(btnTouchPc));
    btnDrawerTouchPc?.addEventListener('click', () => {
      toggleTouchPcMode(btnDrawerTouchPc);
      document.getElementById('gameDrawer')?.classList.add('hidden');
    });

    const enableAutoTouchPc = () => {
      if (touchPcEnabled || explicitTouchPcPref === '0' || !isDesktopViewport()) return;
      touchPcEnabled = true;
      applyTouchPcMode(false);
    };
    window.addEventListener(
      'pointerdown',
      (ev) => {
        if (ev.pointerType === 'touch') enableAutoTouchPc();
      },
      { passive: true }
    );

    // Mouse Hover, Menu Click & Direct Arena SOUL Touch/Pointer Drag
    let canvasDragPointerId = null;
    let canvasDragLastTime = 0;

    canvas.addEventListener('mousemove', (e) => {
      if (canvasDragPointerId !== null) return;
      const pt = toCanvasCoords(e);
      game.handleCanvasHover(pt.x, pt.y);
    });

    canvas.addEventListener('pointerdown', (e) => {
      ensureTitleMusic();
      canvas.focus();
      if (e.pointerType === 'touch') enableAutoTouchPc();
      const pt = toCanvasCoords(e);
      if (game.mode === 'BATTLE' && game.battle.state === 'DEFEND_ATTACK' && !game.battle.paused) {
        if (game.battle.handleTouchDragStart?.(pt.x, pt.y)) {
          canvasDragPointerId = e.pointerId;
          canvasDragLastTime = performance.now();
          canvas.setPointerCapture?.(e.pointerId);
          return;
        }
      }
      game.handleCanvasClick(pt.x, pt.y);
    });

    canvas.addEventListener('pointermove', (e) => {
      const pt = toCanvasCoords(e);
      if (canvasDragPointerId === e.pointerId && game.mode === 'BATTLE') {
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.004, (now - canvasDragLastTime) / 1000));
        canvasDragLastTime = now;
        game.battle.handleTouchDragMove?.(pt.x, pt.y, dt);
        return;
      }
      if (canvasDragPointerId === null) {
        game.handleCanvasHover(pt.x, pt.y);
      }
    });

    const endCanvasDrag = (e) => {
      if (canvasDragPointerId === e.pointerId) {
        canvasDragPointerId = null;
        game.battle.handleTouchDragEnd?.();
      }
    };
    canvas.addEventListener('pointerup', endCanvasDrag);
    canvas.addEventListener('pointercancel', endCanvasDrag);
    canvas.addEventListener('lostpointercapture', endCanvasDrag);

    // Multi-Touch Pointer-ID Virtual Pad bindings
    document.querySelectorAll('[data-key]').forEach((btn) => {
      const code = btn.getAttribute('data-key');
      const down = (ev) => {
        ev.preventDefault();
        ensureTitleMusic();
        btn.setPointerCapture?.(ev.pointerId);
        btn.classList.add('active-touch');
        game.input.setPointerVirtual(`p${ev.pointerId ?? 'm'}`, code, true);
      };
      const up = (ev) => {
        ev.preventDefault();
        btn.classList.remove('active-touch');
        game.input.setPointerVirtual(`p${ev.pointerId ?? 'm'}`, code, false);
      };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('lostpointercapture', up);
    });

    // Precision Cross D-Pad / Floating Analog Stick / Direct Arena Drag Cycle
    const PAD_MODE_KEY = 'undercooked_pad_mode_v3';
    const crossDpadEl = document.getElementById('crossDpad');
    const floatStickZone = document.getElementById('floatStickZone');
    const floatStickRing = document.getElementById('floatStickRing');
    const floatStickNub = document.getElementById('floatStickNub');
    const dragSoulHint = document.getElementById('dragSoulHint');
    const btnPadSwap = document.getElementById('btnPadSwap');
    const btnDrawerPadSwap = document.getElementById('btnDrawerPadSwap');
    let padMode = 'dpad';
    try {
      const savedPad =
        localStorage.getItem(PAD_MODE_KEY) || localStorage.getItem('undertale_last_night_pad_mode_v2');
      if (savedPad === 'dpad' || savedPad === 'stick' || savedPad === 'drag') padMode = savedPad;
    } catch {}

    const clearDpadHighlights = () => {
      crossDpadEl?.classList.remove('dir-up', 'dir-down', 'dir-left', 'dir-right');
    };

    const recenterFloatStick = () => {
      if (floatStickRing) {
        floatStickRing.style.left = '50%';
        floatStickRing.style.top = '50%';
      }
      if (floatStickNub) {
        floatStickNub.style.transform = 'translate(0px, 0px)';
      }
      floatStickZone?.classList.remove('touching');
    };

    const applyPadMode = () => {
      const useDpad = padMode === 'dpad';
      const useStick = padMode === 'stick';
      const useDrag = padMode === 'drag';
      if (crossDpadEl) crossDpadEl.classList.toggle('hidden', !useDpad);
      if (floatStickZone) floatStickZone.classList.toggle('hidden', !useStick);
      if (dragSoulHint) dragSoulHint.classList.toggle('hidden', !useDrag);
      if (btnPadSwap) {
        btnPadSwap.textContent = useDpad ? '✚ D-Pad' : useStick ? '🕹 Stick' : '👆 Drag';
      }
      if (btnDrawerPadSwap) {
        btnDrawerPadSwap.textContent = useDpad
          ? 'Pad: Precision D-Pad'
          : useStick
            ? 'Pad: Floating Stick'
            : 'Pad: Direct Drag';
      }
      try {
        localStorage.setItem(PAD_MODE_KEY, padMode);
      } catch {}
    };
    applyPadMode();

    const togglePadMode = () => {
      padMode = padMode === 'dpad' ? 'stick' : padMode === 'stick' ? 'drag' : 'dpad';
      clearDpadHighlights();
      recenterFloatStick();
      game.input.setAnalogVector(0, 0, { sourceId: 'crossdpad' });
      game.input.setAnalogVector(0, 0, { sourceId: 'floatstick' });
      applyPadMode();
    };
    btnPadSwap?.addEventListener('click', togglePadMode);
    btnDrawerPadSwap?.addEventListener('click', togglePadMode);

    if (crossDpadEl) {
      let dpadPointerId = null;
      const updateCrossDpad = (ev) => {
        const rect = crossDpadEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = ev.clientX - cx;
        const dy = ev.clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          clearDpadHighlights();
          game.input.setAnalogVector(0, 0, { snapCardinal: true, sourceId: 'crossdpad' });
          return;
        }
        const maxR = Math.max(24, rect.width * 0.38);
        game.input.setAnalogVector(dx / maxR, dy / maxR, { snapCardinal: true, sourceId: 'crossdpad' });
        crossDpadEl.classList.toggle('dir-left', game.input.analogX < -0.3);
        crossDpadEl.classList.toggle('dir-right', game.input.analogX > 0.3);
        crossDpadEl.classList.toggle('dir-up', game.input.analogY < -0.3);
        crossDpadEl.classList.toggle('dir-down', game.input.analogY > 0.3);
      };
      crossDpadEl.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        ensureTitleMusic();
        dpadPointerId = ev.pointerId;
        crossDpadEl.setPointerCapture?.(ev.pointerId);
        updateCrossDpad(ev);
      });
      crossDpadEl.addEventListener('pointermove', (ev) => {
        if (dpadPointerId !== ev.pointerId) return;
        ev.preventDefault();
        updateCrossDpad(ev);
      });
      const resetCrossDpad = (ev) => {
        if (dpadPointerId !== null && ev.pointerId !== dpadPointerId) return;
        dpadPointerId = null;
        clearDpadHighlights();
        game.input.setAnalogVector(0, 0, { snapCardinal: true, sourceId: 'crossdpad' });
      };
      crossDpadEl.addEventListener('pointerup', resetCrossDpad);
      crossDpadEl.addEventListener('pointercancel', resetCrossDpad);
      crossDpadEl.addEventListener('lostpointercapture', resetCrossDpad);
    }

    if (floatStickZone && floatStickRing && floatStickNub) {
      let stickPointerId = null;
      let originX = 0;
      let originY = 0;
      const maxR = 42;
      const updateFloatStick = (ev) => {
        const rect = floatStickZone.getBoundingClientRect();
        const px = ev.clientX - rect.left;
        const py = ev.clientY - rect.top;
        let dx = px - originX;
        let dy = py - originY;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        floatStickNub.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        game.input.setAnalogVector(dx / maxR, dy / maxR, { snapCardinal: true, sourceId: 'floatstick' });
      };
      floatStickZone.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        ensureTitleMusic();
        stickPointerId = ev.pointerId;
        floatStickZone.setPointerCapture?.(ev.pointerId);
        const rect = floatStickZone.getBoundingClientRect();
        const pad = Math.min(46, rect.width * 0.35, rect.height * 0.35);
        originX = Math.max(pad, Math.min(rect.width - pad, ev.clientX - rect.left));
        originY = Math.max(pad, Math.min(rect.height - pad, ev.clientY - rect.top));
        floatStickRing.style.left = `${originX.toFixed(1)}px`;
        floatStickRing.style.top = `${originY.toFixed(1)}px`;
        floatStickZone.classList.add('touching');
        updateFloatStick(ev);
      });
      floatStickZone.addEventListener('pointermove', (ev) => {
        if (stickPointerId !== ev.pointerId) return;
        ev.preventDefault();
        updateFloatStick(ev);
      });
      const resetFloatStick = (ev) => {
        if (stickPointerId !== null && ev.pointerId !== stickPointerId) return;
        stickPointerId = null;
        recenterFloatStick();
        game.input.setAnalogVector(0, 0, { snapCardinal: true, sourceId: 'floatstick' });
      };
      floatStickZone.addEventListener('pointerup', resetFloatStick);
      floatStickZone.addEventListener('pointercancel', resetFloatStick);
      floatStickZone.addEventListener('lostpointercapture', resetFloatStick);
    }

    // Minimal HUD & Slide-Out Game Drawer
    const handleMuteToggle = (btn) => {
      ensureTitleMusic();
      audio.toggleMute();
      syncMuteButtons();
      btn?.blur();
      canvas.focus();
    };
    btnMute?.addEventListener('click', () => handleMuteToggle(btnMute));
    btnDrawerMute?.addEventListener('click', () => handleMuteToggle(btnDrawerMute));

    const rngVolume = document.getElementById('rngVolume');
    rngVolume?.addEventListener('input', () => {
      audio.ensureContext();
      const v = Number(rngVolume.value) / 100;
      audio.setVolume(v);
      if (audio.muted && v > 0) {
        audio.setMuted(false);
        syncMuteButtons();
      }
    });

    const btnDifficulty = document.getElementById('btnDifficulty');
    btnDifficulty?.addEventListener('click', () => {
      game.cycleDifficulty();
      btnDifficulty.blur();
      canvas.focus();
    });

    const btnAssist = document.getElementById('btnAssist');
    btnAssist?.addEventListener('click', () => {
      game.assistEnabled = !game.assistEnabled;
      btnAssist.classList.toggle('warn-active', game.assistEnabled);
      btnAssist.textContent = game.assistEnabled ? '🛡 Assist: ON' : '🛡 Assist';
      btnAssist.blur();
    });

    const gameDrawer = document.getElementById('gameDrawer');
    const btnMenu = document.getElementById('btnMenu');
    const btnCloseDrawer = document.getElementById('btnCloseDrawer');
    const closeDrawerFocus = () => {
      gameDrawer?.classList.add('hidden');
      canvas.focus();
    };
    btnMenu?.addEventListener('click', () => {
      gameDrawer?.classList.remove('hidden');
      btnMenu.blur();
    });
    btnCloseDrawer?.addEventListener('click', closeDrawerFocus);
    gameDrawer?.addEventListener('click', (e) => {
      if (e.target === gameDrawer) closeDrawerFocus();
    });

    const bindDrawerJump = (id, fn) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', () => {
          closeDrawerFocus();
          fn();
          el.blur();
        });
      }
    };
    bindDrawerJump('btnDrawerPlay', () => game.jumpToBattlePhase(1));
    bindDrawerJump('btnDrawerSkip', () => game.openSkipManifesto());
    bindDrawerJump('btnDrawerP2', () => game.jumpToBattlePhase(2));
    bindDrawerJump('btnDrawerP3', () => game.jumpToBattlePhase(3));
    bindDrawerJump('btnDrawerP4', () => game.jumpToBattlePhase(4));
    bindDrawerJump('btnDrawerP5', () => game.jumpToBattlePhase(5));
    bindDrawerJump('btnDrawerAttacks', () => game.openAttackSelect());
    bindDrawerJump('btnDrawerRush', () => game.startBossRush());
    bindDrawerJump('btnDrawerEndless', () => game.startEndlessBattle());

    // Jukebox Sound Test Modal & Live FFT Visualizer
    const jbModal = document.getElementById('jukeboxModal');
    const btnJukebox = document.getElementById('btnJukebox');
    const btnCloseJukebox = document.getElementById('btnCloseJukebox');
    const jbGrid = document.getElementById('jukeboxGrid');
    const jbNow = document.getElementById('jukeboxNowPlaying');
    const jbViz = document.getElementById('jukeboxViz');
    const btnJukeboxStop = document.getElementById('btnJukeboxStop');
    const rngTempo = document.getElementById('rngJukeboxTempo');
    const lblTempo = document.getElementById('jukeboxTempoLabel');
    let jbRafId = null;

    const renderJukeboxGrid = () => {
      if (!jbGrid) return;
      jbGrid.innerHTML = '';
      for (const tr of TRACK_CATALOG) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `jb-card${audio.currentTrack === tr.id ? ' playing' : ''}`;
        const tEl = document.createElement('div');
        tEl.className = 'jb-title';
        tEl.textContent = `${audio.currentTrack === tr.id ? '▶ ' : ''}${tr.title} (${tr.bpm} BPM)`;
        const sEl = document.createElement('div');
        sEl.className = 'jb-sub';
        sEl.textContent = tr.subtitle;
        card.appendChild(tEl);
        card.appendChild(sEl);
        card.addEventListener('click', () => {
          audio.ensureContext();
          audio.playBGM(tr.id);
          if (jbNow) jbNow.textContent = `NOW PLAYING: ${tr.title} — ${tr.subtitle} (${Math.round(tr.bpm * audio.tempoMult)} BPM)`;
          renderJukeboxGrid();
        });
        jbGrid.appendChild(card);
      }
    };

    const drawJukeboxViz = () => {
      if (!jbModal || jbModal.classList.contains('hidden')) {
        jbRafId = null;
        return;
      }
      if (jbViz) {
        const vctx = jbViz.getContext('2d');
        const bins = new Uint8Array(32);
        audio.getVisualizerData?.(bins);
        vctx.fillStyle = '#000000';
        vctx.fillRect(0, 0, jbViz.width, jbViz.height);
        const bw = Math.floor(jbViz.width / bins.length) - 2;
        for (let i = 0; i < bins.length; i++) {
          const val = bins[i] / 255;
          const bh = Math.max(4, Math.round(val * (jbViz.height - 12)));
          vctx.fillStyle = val > 0.65 ? '#ffef3f' : val > 0.35 ? '#2ce8f5' : '#ffffff';
          vctx.fillRect(i * (bw + 2) + 4, jbViz.height - bh - 4, bw, bh);
        }
      }
      jbRafId = window.requestAnimationFrame(drawJukeboxViz);
    };

    btnJukebox?.addEventListener('click', () => {
      closeDrawerFocus();
      renderJukeboxGrid();
      jbModal?.classList.remove('hidden');
      if (!jbRafId) jbRafId = window.requestAnimationFrame(drawJukeboxViz);
    });
    btnCloseJukebox?.addEventListener('click', () => {
      jbModal?.classList.add('hidden');
      canvas.focus();
    });
    jbModal?.addEventListener('click', (e) => {
      if (e.target === jbModal) {
        jbModal.classList.add('hidden');
        canvas.focus();
      }
    });
    btnJukeboxStop?.addEventListener('click', () => {
      audio.stopBGM();
      if (jbNow) jbNow.textContent = 'BGM stopped. Click any track to play.';
      renderJukeboxGrid();
    });
    rngTempo?.addEventListener('input', () => {
      const m = Number(rngTempo.value) / 100;
      audio.setTempoMult?.(m);
      if (lblTempo) lblTempo.textContent = `${m.toFixed(2)}x`;
    });

    // Loadout, Human Name, Challenge Modifiers, SOUL Skins & Endless Leaderboard Modal
    const modModal = document.getElementById('modifiersModal');
    const btnModifiers = document.getElementById('btnModifiers');
    const btnCloseModifiers = document.getElementById('btnCloseModifiers');
    const weaponsGrid = document.getElementById('weaponsGrid');
    const armorsGrid = document.getElementById('armorsGrid');
    const modGrid = document.getElementById('modifiersGrid');
    const skinsGrid = document.getElementById('skinsGrid');
    const lbList = document.getElementById('leaderboardList');
    const inpPlayerName = document.getElementById('inpPlayerName');
    const btnSavePlayerName = document.getElementById('btnSavePlayerName');
    const nameReaction = document.getElementById('nameReaction');

    const NAME_REACTIONS = {
      FRISK: 'Original protagonist! Just play the 2015 game sometime, kid.',
      CHARA: 'Every fan game with 5 phases starts right here.',
      SANS: 'nope. the stove is already full.',
      GASTER: 'mandatory cameo unlocked without context.',
      PAPYRUS: 'EVEN I CAN TELL THAT THIS NEEDS LESS GARLIC!',
      KRIS: 'wrong game. we left the TP bar at home.'
    };

    const applyPlayerName = () => {
      if (!inpPlayerName) return;
      const clean = inpPlayerName.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 10) || 'FRISK';
      inpPlayerName.value = clean;
      game.profile.name = clean;
      game.saveProfile();
      audio.save();
      if (nameReaction) {
        nameReaction.textContent = NAME_REACTIONS[clean] || `Named "${clean}"!`;
      }
    };
    btnSavePlayerName?.addEventListener('click', applyPlayerName);
    inpPlayerName?.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') applyPlayerName();
    });

    const renderModifiersModal = () => {
      if (inpPlayerName) {
        inpPlayerName.value = game.profile.name || 'FRISK';
        if (nameReaction) {
          nameReaction.textContent = NAME_REACTIONS[inpPlayerName.value] || '';
        }
      }
      if (weaponsGrid) {
        weaponsGrid.innerHTML = '';
        for (const w of Object.values(WEAPONS)) {
          const selected = game.profile.weapon === w.name;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `skin-card${selected ? ' selected' : ''}`;
          btn.innerHTML = `<div class="skin-title">${selected ? '★ ' : ''}${w.name}</div><div class="skin-desc">${w.shortPerk}</div>`;
          btn.addEventListener('click', () => {
            game.profile.weapon = w.name;
            game.saveProfile();
            audio.menuSelect();
            renderModifiersModal();
          });
          weaponsGrid.appendChild(btn);
        }
      }
      if (armorsGrid) {
        armorsGrid.innerHTML = '';
        for (const a of Object.values(ARMORS)) {
          const selected = game.profile.armor === a.name;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `skin-card${selected ? ' selected' : ''}`;
          btn.innerHTML = `<div class="skin-title">${selected ? '★ ' : ''}${a.name}</div><div class="skin-desc">${a.shortPerk}</div>`;
          btn.addEventListener('click', () => {
            game.profile.armor = a.name;
            game.saveProfile();
            audio.menuSelect();
            renderModifiersModal();
          });
          armorsGrid.appendChild(btn);
        }
      }
      if (modGrid) {
        modGrid.innerHTML = '';
        const defs = [
          { key: 'ironman', title: 'Ironman (1 HP)', desc: 'Survive at 1/1 Max HP with Assist disabled.' },
          { key: 'hyperSpeed', title: 'Hyper Speed (1.35x)', desc: '35% faster bullets & intensified music tempo.' },
          { key: 'invertedGravity', title: 'Inverted Gravity', desc: 'Flips all Blue SOUL gravity directions upside down.' },
          { key: 'mirrorBox', title: 'Mirror Horizon', desc: 'Reverses Left/Right steering inside Battle Box.' }
        ];
        for (const d of defs) {
          const on = Boolean(game.modifiers[d.key]);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `mod-card${on ? ' enabled' : ''}`;
          btn.innerHTML = `<div class="mod-title">${on ? '✓ ' : ''}${d.title}</div><div class="mod-desc">${d.desc}</div>`;
          btn.addEventListener('click', () => {
            game.modifiers[d.key] = !game.modifiers[d.key];
            game._saveModifiers();
            audio.menuSelect();
            renderModifiersModal();
          });
          modGrid.appendChild(btn);
        }
      }
      if (skinsGrid) {
        skinsGrid.innerHTML = '';
        for (const sk of Object.values(SOUL_SKINS)) {
          const selected = game.profile.soulSkin === sk.id;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `skin-card${selected ? ' selected' : ''}`;
          btn.innerHTML = `<div class="skin-title" style="color:${sk.trim || '#ffef3f'}">${selected ? '♥ ' : ''}${sk.name}</div><div class="skin-desc">${sk.desc}</div>`;
          btn.addEventListener('click', () => {
            game.profile.soulSkin = sk.id;
            game.saveProfile();
            audio.save();
            renderModifiersModal();
          });
          skinsGrid.appendChild(btn);
        }
      }
      if (lbList) {
        lbList.innerHTML = '';
        const board = game.battle.endlessLeaderboard || [];
        if (board.length === 0) {
          lbList.innerHTML = `<div class="lb-row"><span>No Endless runs recorded yet (Best Wave: ${game.battle.endlessBestWave})</span><span>-</span></div>`;
        } else {
          board.forEach((entry, i) => {
            const row = document.createElement('div');
            row.className = 'lb-row';
            const l = document.createElement('span');
            l.textContent = `#${i + 1}  Wave ${entry.wave}  (Rank ${entry.rank})`;
            const r = document.createElement('span');
            r.textContent = entry.date || '';
            row.appendChild(l);
            row.appendChild(r);
            lbList.appendChild(row);
          });
        }
      }
    };

    btnModifiers?.addEventListener('click', () => {
      closeDrawerFocus();
      renderModifiersModal();
      modModal?.classList.remove('hidden');
    });
    btnCloseModifiers?.addEventListener('click', () => {
      modModal?.classList.add('hidden');
      canvas.focus();
    });
    modModal?.addEventListener('click', (e) => {
      if (e.target === modModal) {
        modModal.classList.add('hidden');
        canvas.focus();
      }
    });

    // Trophies & Cliché Bingo Modal
    const achModal = document.getElementById('achievementsModal');
    const achGrid = document.getElementById('achGrid');
    const bingoGrid = document.getElementById('bingoGrid');
    const achSummary = document.getElementById('achSummary');
    const achCountEl = document.getElementById('achCount');
    const btnAchievements = document.getElementById('btnAchievements');
    const btnCloseAchievements = document.getElementById('btnCloseAchievements');

    const renderAchievementsModal = () => {
      if (!achGrid || !achSummary) return;
      const unlocked = game.battle.unlockedAchievements;
      const bingo = game.battle.bingoChecked || new Set();
      const noHitCount = game.battle.noHitAttacks.size;
      achSummary.textContent = `Trophies: ${unlocked.size}/${ACHIEVEMENT_DEFS.length}  •  Bingo: ${bingo.size}/${AU_BINGO_DEFS.length}  •  No-Hit: ${noHitCount}/${ATTACK_META.length}  •  Endless: W${game.battle.endlessBestWave}`;
      if (bingoGrid) {
        bingoGrid.innerHTML = '';
        for (const b of AU_BINGO_DEFS) {
          const hit = bingo.has(b.id);
          const cell = document.createElement('div');
          cell.className = `bingo-cell${hit ? ' checked' : ''}`;
          cell.textContent = `${hit ? '☑ ' : '☐ '}${b.label}`;
          bingoGrid.appendChild(cell);
        }
      }
      achGrid.innerHTML = '';
      for (const def of ACHIEVEMENT_DEFS) {
        const isUnlocked = unlocked.has(def.id);
        const card = document.createElement('div');
        card.className = `ach-card${isUnlocked ? ' unlocked' : ''}`;
        const tEl = document.createElement('div');
        tEl.className = 'ach-title';
        tEl.textContent = `${isUnlocked ? '★ ' : '🔒 '}${def.title}`;
        const dEl = document.createElement('div');
        dEl.className = 'ach-desc';
        dEl.textContent = def.desc;
        card.appendChild(tEl);
        card.appendChild(dEl);
        achGrid.appendChild(card);
      }
    };

    btnAchievements?.addEventListener('click', () => {
      closeDrawerFocus();
      renderAchievementsModal();
      achModal?.classList.remove('hidden');
    });
    btnCloseAchievements?.addEventListener('click', () => {
      achModal?.classList.add('hidden');
      canvas.focus();
    });
    achModal?.addEventListener('click', (e) => {
      if (e.target === achModal) {
        achModal.classList.add('hidden');
        canvas.focus();
      }
    });

    const hudPill = document.getElementById('hudModePill');
    game._onHudSync = () => {
      if (achCountEl) {
        achCountEl.textContent = `${game.battle.unlockedAchievements.size}/${ACHIEVEMENT_DEFS.length}`;
      }
      let pillText = 'TITLE';
      if (game.mode === 'MODES_MENU') {
        pillText = 'MODES';
      } else if (game.mode === 'SKIP_MANIFESTO') {
        pillText = 'SKIPPED!';
      } else if (game.mode === 'ATTACK_SELECT') {
        pillText = 'PRACTICE';
      } else if (game.mode === 'BATTLE') {
        if (game.battle.bossRushMode) {
          pillText = `RUSH ${game.battle.turnIndex + 1}/${ATTACK_META.length}`;
        } else if (game.battle.endlessMode) {
          pillText = `ENDLESS W${game.battle.endlessWave}`;
        } else if (game.battle.practiceAttackIndex !== null) {
          pillText = `ATK #${game.battle.practiceAttackIndex + 1}`;
        } else {
          pillText = `PHASE ${game.battle.phase}`;
        }
      }
      if (hudPill) hudPill.textContent = pillText;
      if (typeof document !== 'undefined') {
        if (game.mode === 'SKIP_MANIFESTO') {
          document.title = 'UNDERCOOKED — Smart Choice';
        } else if (game.mode === 'BATTLE') {
          if (game.battle.state === 'CLIMAX_SLEEP') {
            document.title = 'UNDERCOOKED — Turn Off The Burner';
          } else if (game.battle.phase >= 5) {
            document.title = 'UNDERCOOKED — Phase 5';
          } else if (game.battle.phase === 3) {
            document.title = 'UNDERCOOKED — Phase 3';
          } else {
            document.title = `UNDERCOOKED — Phase ${game.battle.phase}`;
          }
        } else {
          document.title = 'UNDERCOOKED — An Undertale Fan-Game Parody';
        }
      }

      const diffId = game.battle.difficulty || 'hard';
      const diffSpec = DIFFICULTIES[diffId] || DIFFICULTIES.hard;
      if (btnDifficulty) {
        btnDifficulty.classList.remove('diff-normal', 'diff-hard', 'diff-nightmare');
        btnDifficulty.classList.add(`diff-${diffId}`);
        btnDifficulty.textContent = `🔥 ${diffSpec.shortLabel}`;
      }
    };

    const btnFullscreen = document.getElementById('btnFullscreen');
    const shell = document.getElementById('canvasShell');
    btnFullscreen?.addEventListener('click', () => {
      closeDrawerFocus();
      if (!document.fullscreenElement) {
        shell?.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    syncMuteButtons();
    game._onHudSync();
    game.startLoop();
  });
}

export { UndercookedGame as UndertaleLastNightGame };
