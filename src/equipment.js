// Equipment Relics & Default Battle Inventory for UNDERCOOKED

export const WEAPONS = {
  'Real Knife': {
    name: 'Real Knife',
    at: 99,
    perk: 'AT 99 — Classic straight attack.',
    shortPerk: 'AT 99 (Classic)',
    itemHealBonus: 0,
    itemKrClearBonus: 0,
    invulnBonus: 0
  },
  'Burnt Pan': {
    name: 'Burnt Pan',
    at: 92,
    perk: 'AT 92 — +4 HP & -3 KR per item.',
    shortPerk: '+4 HP / -3 KR per item',
    itemHealBonus: 4,
    itemKrClearBonus: 3,
    invulnBonus: 0
  },
  'Torn Notebook': {
    name: 'Torn Notebook',
    at: 88,
    perk: 'AT 88 — +0.15s invincibility frames.',
    shortPerk: '+0.15s invincibility',
    itemHealBonus: 0,
    itemKrClearBonus: 0,
    invulnBonus: 0.15
  },
  'Empty Gun': {
    name: 'Empty Gun',
    at: 96,
    cost: 160,
    perk: 'AT 96 — Faster Yellow shots & Big Shot charge.',
    shortPerk: 'Fast Yellow Shot/Charge',
    itemHealBonus: 0,
    itemKrClearBonus: 0,
    invulnBonus: 0,
    yellowFastCharge: true
  },
  'Void Blade': {
    name: 'Void Blade',
    at: 105,
    cost: 220,
    perk: 'AT 105 — Fast Dash (-25% cooldown).',
    shortPerk: 'Fast Dash (-25% CD)',
    itemHealBonus: 0,
    itemKrClearBonus: 0,
    invulnBonus: 0,
    dashCooldownMult: 0.75
  }
};

export const ARMORS = {
  'The Locket': {
    name: 'The Locket',
    df: 99,
    perk: 'DF 99 — -2 direct hit damage.',
    shortPerk: '-2 direct damage',
    dmgReduction: 2,
    krReduction: 0,
    endTurnHeal: 0
  },
  'Cloudy Glasses': {
    name: 'Cloudy Glasses',
    df: 88,
    perk: 'DF 88 — -2 KR buildup per hit.',
    shortPerk: '-2 KR per hit',
    dmgReduction: 0,
    krReduction: 2,
    endTurnHeal: 0
  },
  'Stained Apron': {
    name: 'Stained Apron',
    df: 90,
    perk: 'DF 90 — +2 HP at end of each defend turn.',
    shortPerk: '+2 HP each defend turn',
    dmgReduction: 0,
    krReduction: 0,
    endTurnHeal: 2
  },
  'Void Cloak': {
    name: 'Void Cloak',
    df: 96,
    cost: 180,
    perk: 'DF 96 — +0.06s Dash i-frames & wider graze aura.',
    shortPerk: '+Dash i-frames & Graze',
    dmgReduction: 1,
    krReduction: 0,
    endTurnHeal: 0,
    dashInvulnBonus: 0.06,
    grazeRadiusBonus: 4
  },
  'Heart Locket+': {
    name: 'Heart Locket+',
    df: 105,
    cost: 240,
    perk: 'DF 105 — -2 dmg, -1 KR, & +1 HP end-of-turn.',
    shortPerk: '-2 dmg / -1 KR / +1 HP',
    dmgReduction: 2,
    krReduction: 1,
    endTurnHeal: 1
  }
};

export const DEFAULT_INVENTORY = () => [
  { name: 'B.Scotch Pie', heal: 99, kind: 'heal', tag: 'HEAL', desc: 'Full heal. Unclear whose kitchen it originally came from.' },
  { name: 'Instant Noodles', heal: 90, kind: 'heal', tag: 'HEAL', desc: 'Best eaten dry during dramatic monologues. (+90 HP)' },
  { name: 'Face Steak', heal: 60, kind: 'heal', tag: 'HEAL', desc: 'Suspiciously shaped like someone we do not know. (+60 HP)' },
  { name: 'L. Hero', heal: 40, kind: 'heal', tag: 'HEAL', desc: 'Standard corridor rations for multi-phase trouble. (+40 HP)' },
  { name: 'Snowman Piece', heal: 45, kind: 'heal', tag: 'HEAL', desc: 'Still frozen despite all the lasers going off. (+45 HP)' },
  { name: 'Burnt Pan', heal: 0, kind: 'attack', effect: 'pan_toss', tag: 'ATK', color: '#f59e0b', desc: 'Clangs off Sans: delays opening wave + drops 3 green +5HP crumbs.' },
  { name: 'Cold Pasta', heal: 20, kind: 'tactical', effect: 'pasta', tag: 'TAC', color: '#38bdf8', desc: 'Tastes slightly questionable. +20 HP, clears KR & slows wave 0.74x.' },
  { name: 'Hot Dog Stack', heal: 0, kind: 'attack', effect: 'hotdog_stack', tag: 'ATK', color: '#ffef3f', desc: 'Tactical carb shield: vaporizes 4 non-color bones next wave.' },
  { name: 'Ketchup', heal: 25, kind: 'tactical', effect: 'ketchup', tag: 'TAC', color: '#ff4c4c', desc: 'Bribe the judge (+25 HP, clears KR, +1 Mercy, -20% duration).' },
  { name: 'Toy Boomerang', heal: 0, kind: 'attack', effect: 'boomerang', tag: 'ATK', color: '#e879f9', desc: 'Hits on the return arc: skips +2 turns & trims next wave -25%.' }
];
