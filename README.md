<div align="center">

<img src="assets/og-preview.png" alt="UNDERCOOKED Banner" width="760">

<br>

<img src="assets/logo.png" alt="UNDERCOOKED Emblem" width="84">

# UNDERCOOKED

**A relentless, five-phase Undertale encounter shrouded in darkness—with escalating pixel art, orchestral-rock music, and twenty-four high-stakes attack patterns.**

Play directly in your browser (PC, Touchscreen School PC, or Mobile):
**[https://efeartn.github.io/UndertaleNAFG/](https://efeartn.github.io/UndertaleNAFG/)**

</div>

---

## Features

- **Custom Scary Multi-Phase Undertale Pixel Art**:
  - Hand-crafted `152×168` (`2x` crisp pixel scale) battle sprites escalating from cold monochrome Phase 1 Sans to skull-cracked, blood-slashed Phase 2, and full flaking cranium / fractured chest / cracked held SOUL horror in Phases 3–4, rendered on an unobstructed `#000000` battle stage.
- **Classic Undertale `FIGHT` Reticle & Bone-Parry Reactions**:
  - Curved multicolored eye-shaped target reticle, multi-frame pixel knife slash arcs, stoic Phase 1 sidestep `MISS`, and dramatic Phase 2+ bone-blocking `* CLANG!` parries with spark bursts and screen shake.
- **Original Non-8-Bit Orchestral & Rock Soundtrack**:
  - 8 legato-sequenced WebAudio arrangements powered by custom `PeriodicWave` grand piano, bowed string ensembles, vocal formant choir pads, tube-amped overdriven electric guitars, acoustic rock drums, and orchestral timpani routed through a `2.3s` stereo hall reverb.
- **Zero TP Bar — Pure Dodge, Dash, & Tactical Item Attacks**:
  - **Dash (`X` / `Shift`)**: Short i-frame burst whose cooldown shaves `-0.12s` on close grazes (`Wave Rider`).
  - **Free `Breathe` ACT**: Heals `+14 HP` (or grants a 1-hit barrier at full HP) on a 2-turn cooldown.
  - **5 Tactical Item Attacks** (alongside classic heals):
    - **Burnt Pan** — Delays the opening wave and scatters 3 green `+5 HP` crumbs.
    - **Cold Pasta** — Heals `+20 HP`, purges KARMA, and slows the upcoming pattern (`0.74x`).
    - **Hot Dog Stack** — Arms a 4-charge Head Shield that vaporizes close non-color bones.
    - **Ketchup** — Heals `+25 HP`, clears KARMA, and trims the next turn (`0.80x`).
    - **Toy Boomerang** — Skips `+2` turns ahead and trims the next wave by `25%`.
- **24 Upgraded Attack Patterns Across 5 Phases (4-Key Exploit Fixed)**:
  - **Blaster Pinwheel Rings**, **6-Wall Telekinetic Slam Chains**, **Waving Bone Oceans**, **Rapid Blackout Jump-Cuts**, **Smooth 180° Screen Inversions**, **Pendulum Scythes**, **Ricochet Shards**, **Pulse Shockwaves**, **Yellow Charge-Shot Barricades**, **Green Rhythm Spears**, and **Purple 3-Rail Webs**—with simultaneous opposing-key / 4-key hold exploits hardened against Blue auto-jumps, Cyan stillness spoofing, and Green shield mashing.
- **Touchscreen School PC Mode & Handheld Layouts**:
  - **Touch PC Mode (`👆 Touch PC` top button or tap screen)**: Side-docks ergonomic controls beside the `4:3` stage, with cycleable `✚ D-Pad` / `🕹 Stick` / `👆 Direct Arena Drag`.
  - **Mobile Portrait & Landscape**: Cleanly adapts into a Game Boy handheld (portrait) or Switch side-grip (landscape) layout.

---

## Controls

| Action | Keyboard | Touch / Handheld |
| :--- | :--- | :--- |
| Move / Block / Rails | `Arrow Keys` or `W A S D` | Slide Cross D-Pad, Floating Stick, or Direct Battle Box Drag |
| Confirm / Shoot / Hold Charged Shot | `Z` or `Enter` | `A` Button / Tap menus |
| Dash (i-frames) / Back | `X` or `Shift` | `B` Button |
| Pause / Drawer Menu | `P` / `Esc` | `☰ Menu` / `C` |
| Mute Audio | `M` | `🔊` Header Button |

---

## Run Locally

No build step required (pure vanilla HTML, CSS, and ES Modules):

```bash
python -m http.server 8089
# Open http://localhost:8089
```

Runs completely offline with zero runtime dependencies.
