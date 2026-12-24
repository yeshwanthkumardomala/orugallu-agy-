# ORUGALLU: The Last Empire — Phased Development Data & Roadmap

This document tracks every phase completed so far, every major QA fix resolved, and the concrete future upgrade paths for turning this project into a film-quality historical action-adventure.

---

## Completed Phases

### Phase 1 — Core Foundation & WebGL2 Rendering Pipeline
- Vite + Three.js (`^0.172.0`) ES module architecture with zero external asset failures.
- `ACESFilmicToneMapping`, `PMREMGenerator` sky-driven IBL, `PCFSoftShadowMap` with **texel-snapped directional shadows** (eliminates shadow swimming).
- `EffectComposer` post-processing: `RenderPass`, optional `SSAOPass` (High profile), selective `UnrealBloomPass` (high threshold for flames/glint), custom warm-Deccan split-tone + micro-grain `ShaderPass`, `OutputPass`.
- **Dynamic Resolution Scaling** (automatically eases pixel ratio down to `0.85` if sustained FPS drops below `26`).
- **Procedural PBR Texture Factory (`src/Textures.js`)**:
  - 512×512 PBR (diffuse + Sobel-derived normal + roughness): weathered granite, dark granite, polished black dolerite, flagstone, Deccan terrain.
  - 1024×256 carved Kakatiya lotus/pilaster relief frieze.
  - Dedicated perforated stone *jali* screen, Ramappa porous floating brick, Telugu-inspired inscription stele (re-baked after `Noto Serif Telugu` font loads), mud plaster, terracotta tiles, thatch, teak wood, bark, water normals, Palmyra fan-palm frond alpha card, tapered grass tuft alpha card, hammered bronze lamellar scale armor, and expressive warrior face texture.
- **Performance Manager (`src/PerformanceManager.js`)**: auto-detects device tier and applies `LOW` / `MEDIUM` / `HIGH` profiles.

### Phase 2 — Kakatiya Historical World & Monuments
- **Thousand Pillar Temple (`src/world/ThousandPillarTemple.js`) — Hero Benchmark**:
  - Raised ~1.15 m *adhishthana* platform with molded courses, carved relief bands, and **rotated stellate (star-shaped) plinth accent rims**.
  - **4 distinct lathe-turned Kakatiya dolerite & granite pillar designs** around an open *Ranga Mandapam* with unobstructed sightlines.
  - Corbeled concentric lotus ceiling dome, perforated *jali* screens, **concave curved *kapota* stone eaves** lined with **3D *kudu* horseshoe dormer arches**.
  - **Trikuta Shrines**:
    - **Shiva (Rudresvara — North, facing Nandi):** black dolerite Shiva Lingam on molded *yoni-pitha* with *pranala* spout, sacred *tripundra* bands & *kumkum* bindu, 5-hooded bronze *naga* canopy, marigold offering ring, brass *trishula*, rising incense wisps, and blessing restoration (`E`).
    - **Vishnu (Vasudeva — West):** sculpted standing 4-armed black-dolerite *murti* (*kirita-makuta* crown, *chakra*, *shankha*, *gada*) with scalloped *prabhavali* arch *(artistic reconstruction, clearly labeled)*.
    - **Surya (Suryesvara — East):** sculpted standing *murti* with twin lotuses, radiant 12-ray bronze sun halo, and 7 stylized chariot steed reliefs *(artistic reconstruction, clearly labeled)*.
  - Detached **monolithic black dolerite Nandi pavilion** with carved bell garland and blanket relief.
  - Hollow stepped courtyard **Pushkarini tank** with animated water & carved corner lotus urns, swaying **hanging bronze portico bell**, marigold arch garland, inscription stele, **Perini mridangam drum**, stepping slab walkways, weathered rubble, AO grime skirts, and *Tulsi Vrindavan*.
- **Warangal Fort (`src/world/WarangalFort.js`)**: perimeter bastion walls aligned flush with all **4 cardinal Kakatiya Kala Toranas** (split pillars, upturned *hansa* scroll tails, lotus pendants, stepped turrets, *kalasha* finials), AO grounding skirts, War Drum, and repairable breach stone pile.
- **Ramappa Temple (`src/world/RamappaTemple.js`)**: star-stepped *jagati* plinth, black dolerite colonnade, *madanika* bracket figures, carved doorway frame & portal, porous floating-brick stepped *shikhara*, 4-legged Nandi inside a pillared pavilion, and depressed flat **Ramappa Lake** basin.
- **Medieval Telangana Village (`src/world/Village.js`)**: stone/mud houses with terracotta & thatch roofs, market stalls with cloth awnings, blacksmith forge with glowing coals & anvil, pottery workshop & wheel, stone stepwell, irrigation tank bund, terraced paddy fields, and **Deccan Zebu cattle** (with shoulder hump, neck, horns, ears & tail).
- **Bhadrakali Temple & Pakhal Lake Bund (`src/world/AdditionalLandmarks.js`)**: playable temple beside Bhadrakali Lake and Ganapatideva-era stone bund with **5 irrigation sluice piers**.
- **Atmosphere & Foliage (`src/World.js`, `src/world/FoliageAndRocks.js`)**: custom GLSL sky dome & clouds (**Morning / Afternoon / Golden Hour / Evening**), soaring eagles/kites, fluttering banners, and **`InstancedMesh`-batched** granite boulders, canopy trees, Palmyra palms, and grass tufts (~1,500+ draw calls cut to ~7).

### Phase 3 — Character, Cameras, Combat, Warhorse & Cultural Systems
- **Sculpted Warrior Rig (`src/Player.js`)**: tapered `LatheGeometry` anatomy (pleated *dhoti*, embossed *kamarbandh*, lamellar cuirass with sun medallion, layered curved pauldrons, diagonal *angavastram* sash, two-part cape, sculpted jaw/ears/nose/beard, wrapped *pagadi* helm, armlets/bracers/greaves/*mojari* sandals, contact AO shadow). Detailed curved *khanda* sword, ribbed *bhalla* spear, composite horn bow, and 4-boss brass *dhal* shield.
- **3 Live Camera Modes (`src/CameraController.js`)**: **Follow** (third-person with wheel zoom & auto-steer), **First-Person POV** (eye-level, body hidden), and **Free Fly Explore** (`WASD` + `Space`/`C`), plus trackpad `Z`/`X` rotation & wall/pillar sweep occlusion.
- **Combat & AI (`src/CombatSystem.js`, `src/EnemyAI.js`)**: 3-hit combos, curved **Slash Arc ribbons**, **280 ms Perfect Parry** (stagger + stamina refund + golden sparks + bell chime), target lock-on, crosshair-convergent bow arrows with solid/terrain collision, melee LOS check, **Bandit Raider**, **Heavy Shieldman** (frontal cone block), **Rebel Archer**, and **Warangal Fort Captain** mini-boss, with floating world-space HP bars and amber windup telegraphs.
- **Traversal & Side Activities**: **Mountable Deccan Warhorse (`H`)** (`src/Horse.js`), **Perini Mridangam Rhythm Mini-Game (`D/F/J/K`)** (`src/PeriniGame.js`), **3-Wave Warangal Fort Siege Defense** (`src/SiegeManager.js`), bilingual **English + Telugu** NPC dialogue, optional **Web Speech API Voice Narration**, **World Map & Fast Travel** to all 6 regions, and responsive **Mobile Touch Controls** (`CAM`, `HRS`, `LCK`, joystick, safe-area layout).

### Phase 4 — Independent Cold QA Teardown, Fixes & Single-File Packaging
An independent critic subagent audited every file and surfaced 12 prioritized issues — all critical P0/P1 items were resolved:
- Fixed crashing Settings menu (`getSettings` callback missing).
- Opened sealed East/West temple perimeter walls for Warangal Fort & Ramappa road access.
- Fixed buried Pushkarini tank water (hollow basin + submerged steps), exact 4-box shrine wall colliders, mirrored entrance balustrades, side stair ramps, and aligned Fort Toranas.
- Replaced enemy `setTimeout` ghost hits with simulation-tick `pendingHitTimer`, added `combat.clear()`, saved/restored `hp`/`yaw`/`defeatedEnemyIds`, ignored `e.repeat` key strobing, and guarded weapon keys by game state.
- Removed expensive full-scene `transmission` render pass on `M.water`, cached `TextureLibrary.scaled()` materials, disposed `EffectComposer`/passes on quality switches, fixed overlapping `#tc-sprint`/`#tc-swap` mobile buttons, re-baked Telugu inscription glyphs after font load, added dynamic compass bearing & all 3 roads on the minimap, wired `K` Mute & FPS toggles, and fixed surface-aware stone footsteps.
- Built standalone single-file **`ORUGALLU-The-Last-Empire.html`** (**892.8 KB**, classic IIFE `<script>` — verified zero syntax errors via `vm.Script`) via `build-single-html.mjs`.

---

## Future Upgrades & Chosen Path

### Option 1 — Real 3D Models & 4K Scanned Textures in Web *(Recommended Next Step)*
Your project already ships **`src/AssetPipeline.js`** (`GLTFLoader` + `KTX2Loader` reading `./assets/manifest.json` over HTTP). Drop licensed external assets into `./assets/`:
1. **Animated Warrior & NPCs:** [Mixamo](https://www.mixamo.com) *(free account)* — realistic medieval warrior + Idle/Walk/Run/Slash/Block/Death clips exported as GLB/FBX.
2. **Kakatiya Monuments, Idols & Nandi:** [Sketchfab](https://sketchfab.com) *(Downloadable + Creative Commons / CC-BY)* — search `Thousand Pillar Temple`, `Warangal Torana`, `Kakatiya`, `Nandi sculpture`, `Shiva Lingam`, `Indian temple pillar`.
3. **4K Scanned Stone, Soil & Golden-Hour Sky HDRI:** [Poly Haven](https://polyhaven.com) *(CC0)* — granite/sandstone PBR sets + `.hdr` sky environment for dramatic photorealistic lighting.

### Option 2 — Continue Expanding the Procedural Web Build
- **Phase 5:** Exact ASI-referenced **16/32-point stellate geometry** on Thousand Pillar Temple & **East-facing Ramappa Temple** with full enterable *Ranga Mandapam* and *Perini* dance reliefs.
- **Phase 6:** Living village AI schedules (walking villagers, spinning potter wheel, smith sparks), expanded story quests across Bhadrakali & Pakhal Lake, and mounted combat charge bonuses.
- **Phase 7:** Layered Deccan *nadaswaram* / *mridangam* soundtrack, optional Telugu/English voiceover audio files, **Cascaded Shadow Maps (CSM)**, **KTX2/Basis compression**, mobile landscape lock UX, and **GitHub Pages** deployment.

### Option 3 — True AAA Movie-Level Engine Migration
For *Ghost of Tsushima* / *Assassin's Creed*-grade visual fidelity, migrate the historical blueprint and quest design to **Unreal Engine 5** (Nanite, Lumen, Quixel Megascans, MetaHuman) or **Godot 4 / Unity HDRP** using Blender-sculpted or photogrammetry-scanned monument assets.
