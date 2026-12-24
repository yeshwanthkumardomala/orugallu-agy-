# ORUGALLU: The Last Empire

A historical third-person action-adventure game inspired by the **Kakatiya kingdom of Telangana (c. 1163–1289 CE)**, built with **WebGL2**, **Three.js**, **ES Modules**, and **Vite** — also shipped as a **one-click standalone single-file HTML** (`ORUGALLU-The-Last-Empire.html`).

---

## Screenshots

### Early Polished Build — Thousand Pillar Temple (Hanamkonda, Golden Hour)
![Thousand Pillar Temple Golden Hour Menu](screenshots/02-polished-thousand-pillar-temple.png)

### Visual Evolution — First Draft vs After Lighting & Terrain Pass
| First Draft (Initial WebGL2 Render) | After Sky, Ridge, Dolerite & Relief Pass |
|---|---|
| ![First Draft Render](screenshots/01-first-draft-menu.png) | ![Polished Render](screenshots/02-polished-thousand-pillar-temple.png) |

> *Screenshots above were captured from real WebGL2 headless Chrome renders during Phase 1–2 development. Subsequent passes (512×512 PBR textures, sculpted anatomical warrior, Trikuta deity reconstructions, hanging bronze bell, marigold garlands, soaring eagles, fluttering banners, Follow/POV/Fly cameras, warhorse, Bhadrakali, Pakhal Lake, Perini drum mini-game, and Warangal siege defense) are included in the current codebase and standalone HTML.*

---

## Live Online Play (GitHub Pages)

Once GitHub Pages is set to **Source: GitHub Actions** in repo **Settings → Pages**, every push to `main` automatically deploys the full game **including all 12 MP3 soundtracks** via [`.github/workflows/pages.yml`](.github/workflows/pages.yml):

- **Live URL:** `https://yeshwanthkumardomala.github.io/orugallu-agy-/`

## One-Click Standalone Play (No Server Required)

Double-click **[`ORUGALLU-The-Last-Empire.html`](ORUGALLU-The-Last-Empire.html)** (**892.8 KB**) directly in Chrome, Edge, Firefox, or Safari.

To regenerate the single-file HTML after editing `src/`:

```bash
npm run build:html
```

## Quick Start (Dev Server)

Requires **Node.js 18+**.

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. For a static Vite production bundle:

```bash
npm run build
npm run preview
```

---

## Phase-Wise Development Summary

| Phase | Highlights |
|---|---|
| **Phase 1 — Foundation & Rendering Engine** | WebGL2 renderer, `ACESFilmicToneMapping`, sky-driven `PMREMGenerator` IBL, `EffectComposer` (`RenderPass`, `SSAOPass` on High, selective `UnrealBloomPass`, custom Deccan filmic split-tone + micro-grain `ShaderPass`, `OutputPass`), procedural PBR texture factory, Web Audio soundscape, and LOW/MEDIUM/HIGH profiles. |
| **Phase 2 — Kakatiya Historical World** | **Thousand Pillar Temple** (*adhishthana* platform, rotated stellate plinth accent rim, 4 distinct lathe-turned pillar designs, unobstructed *Ranga Mandapam* sightline, corbeled lotus dome, curved *kapota* eaves with *kudu* arches, hollow stepped *Pushkarini* tank, AO grime skirts, rubble & *Tulsi Vrindavan*, monolithic black dolerite Nandi pavilion, hanging bell, marigold garlands, *trishula*, incense wisps); **Trikuta Shrines** (Shiva Lingam with *tripundra* & *naga* canopy + respectful artistic reconstructions of Vishnu & Surya); **Warangal Fort Kala Toranas**; **Ramappa Temple**; **Medieval Telangana Village** (houses, market, forge, pottery, stepwell, paddy fields, Zebu cattle); **Bhadrakali Temple & Lake**; **Pakhal Lake Bund & Sluices**; custom GLSL sky dome, fluttering banners, soaring eagles & instanced foliage. |
| **Phase 3 — Warrior, Cameras, Combat & Activities** | Sculpted Lathe-tapered Kakatiya warrior (lamellar armor, *pagadi* helm, *khanda* sword, *bhalla* spear, composite bow, 4-boss *dhal* shield, contact AO shadow); **3 live camera modes (`V`)**: Follow, First-Person POV, and Free Fly Explore (+ `Explore / POV Mode` on menu, wheel zoom, `Z`/`X` trackpad look); 3-hit combos, slash arc ribbons, 280 ms Perfect Parry, target lock-on, 3+ enemy archetypes + **Fort Captain**, floating world-space HP bars; **Mountable Deccan Warhorse (`H`)**; **Perini Mridangam Rhythm Mini-Game**; **3-Wave Siege Defense**; English + Telugu dialogue & optional Web Speech voice narration; desktop + mobile touch controls. |
| **Phase 4 — Cold QA Teardown, Optimization & Packaging** | Independent critic audit fixed Settings `getSettings` crash, sealed East/West temple perimeter walls, buried tank water, shrine colliders, backwards balustrades, Fort Torana alignment, `setTimeout` ghost hits, save/continue persistence, `transmission` render-pass removal, texture/composer VRAM leaks, camera occlusion sweep, bow crosshair convergence, overlapping mobile buttons, and `InstancedMesh` foliage batching. Shipped standalone `ORUGALLU-The-Last-Empire.html` + `ROADMAP.md`. |

See **[`ROADMAP.md`](ROADMAP.md)** for full details and **Phases 5–7** (external photogrammetry/GLB/HDRI/Mixamo integration, full historical realignment, audio & release polish).

---

## Controls

### Desktop
- **WASD / Arrow Keys**: Move (or fly in Fly mode)
- **Mouse / Drag**: Look around (**`Z` / `X`** or **`[` / `]`** for trackpad-only turning)
- **Mouse Wheel**: Zoom seamlessly (`POV` ↔ `Follow`)
- **`V`**: Cycle Camera (**Follow / POV / Free Fly**)
- **`H`**: Summon / Mount / Dismount **Deccan Warhorse** (`Shift` to gallop)
- **Left Click**: Light attack (fire arrow when aiming bow) · **Shift + Left Click**: Heavy attack
- **Right Click (Hold)**: Block / Perfect Parry (280 ms window) / Aim bow
- **`C`**: Dodge roll · **`Space`**: Jump (or ascend in Fly mode)
- **`E`**: Interact (NPCs, shrines, temple bell, Perini drum, siege war drum, gate repair)
- **`1 / 2 / 3 / Q`**: Switch weapon (Sword / Spear / Bow)
- **`Tab`**: Target lock-on · **`K`**: Mute audio
- **`M / J / I / Esc`**: Map & Fast Travel / Quest Log / Gear / Pause

### Mobile
- **Left Joystick**: Move · **Right Area**: Drag to rotate camera
- **Action Buttons**: `ATK`, `HVY`, `BLK`, `JMP`, `USE`, `RUN`, `WPN`, `LCK`, **`CAM`**, **`HRS`**
