# ORUGALLU: The Last Empire

A historical third-person action-adventure game inspired by the Kakatiya kingdom of Telangana (c. 1163–1289 CE), built with **WebGL2**, **Three.js**, **ES Modules**, and **Vite**.

Reimagined and rebuilt from the single-file `Orugallu 1289.html` reference into a modular, photorealistic-style browser action-adventure featuring:

- **Thousand Pillar Temple (Hanamkonda, c. 1163 CE)** — Trikuta (triple-shrine) architecture on a raised carved *adhishthana* platform, 4 distinct lathe-turned Kakatiya dolerite pillar designs, open *Ranga Mandapam* with clear sightlines, corbeled lotus ceiling, sculpted doorway jambs, perforated *jali* screens, respectful Shiva Lingam sanctum plus Vishnu & Surya shrines, detached monolithic black-dolerite Nandi pavilion with carved bells and garlands, stepped stone courtyard tank, oil lamps, and dramatic volumetric sunbeams across Morning, Afternoon, Golden Hour, and Evening.
- **Warangal Fort Gateways (Toranas)** — Iconic Kakatiya stone gateways with *hansa* swan-tail projections, lotus bud pendants, stepped capitals, *kalasha* finials, bastion walls, and courtyard approach.
- **Ramappa Temple** — Star-stepped plinth, black dolerite Nandi, distinctive porous floating-brick stepped *shikhara*, and sculpted *madanika* bracket figures.
- **Medieval Telangana Village** — Stone-and-mud houses with tiled and thatched roofs, wooden doors, market stalls, blacksmith forge with glowing embers, pottery workshop, stone stepwell, paddy fields, irrigation tank, NPC villagers, and livestock.
- **Full Third-Person Action-Adventure Gameplay**:
  - Articulated Kakatiya warrior with layered armor, sword, spear, bow, and shield.
  - Smooth over-the-shoulder camera with pointer lock, touch orbit, collision avoidance, and target lock-on.
  - Stamina-driven combat: light/heavy attacks, combos, blocking, dodge rolls, bow aiming/projectiles, weapon switching, hit-stop, and screen shake.
  - 3 distinct enemy AI types (Raider Swordsman, Heavy Shieldman, Rebel Archer) with patrol, chase, attack, block, retreat, and hit-react states.
  - Telugu + English dialogue & subtitles with interactive NPCs and guided story chapter.
  - Responsive laptop keyboard/mouse + mobile touch controls (virtual joystick, drag-to-look, safe-area HUD).
  - Graphics profiles (**LOW / MEDIUM / HIGH**) with auto-detection, WebGL2 ACES filmic tone mapping, PMREM IBL, shadows, SSAO (High), selective Bloom, and cinematic Deccan color grading.

## One-Click Standalone HTML

Double-click **[`ORUGALLU-The-Last-Empire.html`](ORUGALLU-The-Last-Empire.html)** to launch the entire game directly in your browser (no server, no `npm`, no separate files required).

To regenerate the standalone single-file HTML after editing `src/`:

```bash
npm run build:html
```

## Quick Start (Dev Server)

Requires **Node.js 18+**.

```bash
cd "C:\Users\sarik\Downloads\orugallu agy cli"
npm install
npm run dev
```

Open the printed URL (default: `http://localhost:5173`) in Chrome, Edge, Firefox, or Safari.

## Production Static Build

```bash
npm run build
npm run preview
```

The standalone static HTML5 build is written to `dist/` and can be hosted on any static web host.

## Controls

### Desktop
- **WASD / Arrow Keys**: Move
- **Mouse**: Rotate camera (click canvas during play to lock pointer)
- **Left Click**: Light attack (fire arrow when aiming bow)
- **Shift + Left Click**: Heavy attack
- **Right Click (Hold)**: Block / Aim bow
- **Space**: Dodge / Jump
- **Shift**: Sprint
- **E**: Interact with NPCs & historical monuments
- **1 / 2 / 3 / Q**: Switch weapon (Sword / Spear / Bow)
- **Tab**: Toggle target lock-on
- **M / J / I / Esc**: Map / Quest Log / Gear / Pause

### Mobile
- **Left Joystick**: Move
- **Right Touch Area**: Drag to rotate camera
- **Action Buttons**: Attack, Heavy, Block, Jump/Dodge, Interact, Sprint, Weapon Switch
