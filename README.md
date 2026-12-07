<div align="center">

<img src="assets/og-preview.png" alt="UNDERCOOKED Banner" width="760">

<br>

<img src="assets/logo.png" alt="UNDERCOOKED Emblem" width="84">

# UNDERCOOKED

**Yet another 5-phase Undertale AU boss fight—self-aware enough to tell you the 2015 original is still better.**

Play directly in your browser (PC, Touchscreen School PC, or Mobile):
**[https://efeartn.github.io/UndertaleLastNight/](https://efeartn.github.io/UndertaleLastNight/)**

</div>

---

## What It Is

Every indie game eventually inspires ten thousand fan fights with five extra phases and a hallway. **`UNDERCOOKED`** skips the hallway completely and drops you straight onto a minimalist `#000000` Undertale battle stage—with crisp 1-bit monochrome pixel art, dry humor, a `SKIP GAME` option right on the title screen, and **24 redesigned attack patterns across 5 phases**.

---

## Features

- **Authentic 1-Bit Undertale Art & Minimalist UI**:
  - Pure `#000000` black stage with crisp `#FFFFFF`/`#000000` 1-bit Sans, Gaster Blaster skulls, Mystery Man sprites, and flat classic `FIGHT` / `ACT` / `ITEM` / `MERCY` buttons.
  - Classic 4-option title screen (`PLAY`, `PRACTICE`, `MODES`, `SKIP GAME`) and a clean 4-button top bar + slide-out drawer with zero clutter.
- **Zero TP Bar — Focused Dodge & Item Offense**:
  - **Dash (`X` / `Shift`)**: Brief i-frame burst whose cooldown shaves `-0.12s` every time you graze near hazards cleanly.
  - **Free `Breathe` ACT**: Heals `+14 HP` (or grants a 1-hit barrier at full HP) on a 2-turn cooldown (`Perfect Crit` on the FIGHT bar resets both Dash & Breathe cooldowns).
  - **5 Upgraded Item Attacks** (alongside 5 classic heals):
    - **Burnt Pan** — Clangs off Sans, delays the opening wave, and drops 3 green `+5 HP` crumbs.
    - **Cold Pasta** — Heals `+20 HP`, purges KARMA, and slows the next wave (`0.74x`).
    - **Hot Dog Stack** — Arms a 4-charge Head Shield that vaporizes incoming non-color bones.
    - **Ketchup** — Heals `+25 HP`, clears KR, awards `+1` Mercy, and trims next turn duration (`0.80x`).
    - **Toy Boomerang** — Banks off-screen to skip `+2` turns and shorten the next wave by `25%`.
- **24 Non-Repetitive Attack Mechanics (Phases 1–5)**:
  - **Waving Bone Oceans**, **Smooth 180° Screen Flips** (with matching visual-relative steering inversion), **Swinging Pendulums**, **Wall-Bouncing Ricochets**, **Expanding Gap Pulse Rings**, **Directional Wind Currents**, **Dynamically Morphing Boxes**, plus **Blue**, **Green**, **Yellow (Charge Shot)**, and **Purple 3-Rail** SOUL modes.
- **Touchscreen School PC Mode & Handheld Layouts**:
  - **Touch PC Mode (`👆 Touch PC` top button or tap touchscreen)**: Side-docks ergonomic controls symmetrically beside the `4:3` stage, with 3 cycleable input styles (`✚ D-Pad` → `🕹 Stick` → `👆 Drag`) including **Direct-Drag SOUL** right on the Battle Box.
  - **Mobile Portrait & Landscape**: Adapts cleanly into a Game Boy vertical shell (portrait) or Switch side-grip (landscape).
- **Extras in `☰ Menu`**:
  - **Practice Select (24 Patterns)** with `0.75x–1.5x` speed multiplier & `NORMAL / HARD / NIGHTMARE` heat.
  - **Boss Rush (All 24 Attacks)** & **Endless Mode** (local Top 5).
  - **Sound Test / Jukebox** (10 multi-instrument WebAudio tracks + live FFT visualizer), **Loadout & Challenge Modifiers**, and **Fan-Game Bingo (3×3) + 18 Trophies**.

---

## Controls

| Action | Keyboard | Touch / Handheld |
| :--- | :--- | :--- |
| Move / Block / Rails | `Arrow Keys` or `W A S D` | Slide Cross D-Pad, Floating Stick, or Direct Battle Box Drag |
| Confirm / Shoot / Hold Big Shot | `Z` or `Enter` | `A` Button / Tap menus |
| Dash (i-frames) / Back | `X` or `Shift` | `B` Button |
| Pause / Field Options | `P` / `Esc` | `☰ Menu` / `C` |
| Reroll Title Tagline | `R` | Tap yellow tagline |
| Mute Audio | `M` | `🔊` Header Button |

---

## Run Locally

No build step required (pure vanilla HTML, CSS, and ES Modules):

```bash
python -m http.server 8089
# Open http://localhost:8089
```

Runs offline with zero runtime dependencies.
