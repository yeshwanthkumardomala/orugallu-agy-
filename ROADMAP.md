# ORUGALLU: The Last Empire — Phased Development Roadmap

Repository for phased development of the Kakatiya-era historical third-person action-adventure game built with **Three.js / WebGL2 / Vite**.

## Completed Phases

- **Phase 1 — Core Foundation & Modular Rendering Engine**
  - Vite + Three.js WebGL2 setup with `ACESFilmicToneMapping`, `PMREMGenerator` sky-driven IBL, `EffectComposer` (`RenderPass`, `SSAOPass` on High, selective `UnrealBloomPass`, custom Deccan filmic color-grading `ShaderPass`, `OutputPass`).
  - Procedural PBR texture library (`src/Textures.js`): weathered granite, dark granite, polished black dolerite, carved lotus/pilaster relief bands, perforated *jali* screens, porous floating brick, Telugu-inspired inscription stele, mud/tile/thatch/wood/bark/foliage/water maps.
  - LOW / MEDIUM / HIGH device profiles (`src/PerformanceManager.js`).

- **Phase 2 — Kakatiya Historical Environments & World**
  - **Thousand Pillar Temple (Hanamkonda, c. 1163 CE):** raised *adhishthana* platform, rotated stellate plinth accent rim, 4 distinct lathe-turned pillar designs, unobstructed *Ranga Mandapam* sightline, corbeled lotus dome, curved *kapota* eaves with *kudu* arches, AO grime skirts, stepping slabs, *Tulsi Vrindavan*, *Pushkarini* hollow stepped tank, hanging bronze temple bell, marigold garland, *trishula*, incense wisps, and detached monolithic black dolerite Nandi pavilion.
  - **Trikuta Shrines:** Shiva (Rudresvara) Lingam with *tripundra* & bronze *naga* canopy + respectful Kakatiya-style artistic reconstructions of Vishnu (Vasudeva) and Surya (Suryesvara).
  - **Warangal Fort Kala Toranas, Ramappa Temple, Medieval Telangana Village, Bhadrakali Temple & Pakhal Lake Bund.**
  - Custom GLSL atmospheric sky dome (Morning / Afternoon / Golden Hour / Evening), soaring eagles, fluttering banners, and instanced Deccan foliage/boulders/grasses (`InstancedMesh`).

- **Phase 3 — Warrior, Camera Modes, Combat & Gameplay Systems**
  - Sculpted anatomical Kakatiya warrior (`src/Player.js`) with lamellar armor, curved *khanda* sword, *bhalla* spear, composite bow, 4-boss brass *dhal* shield, and contact AO shadow.
  - 3 live camera modes (`V` key / HUD button / Main Menu `Explore / POV Mode`): **Follow**, **First-Person POV**, and **Free Fly Explore**, plus wheel zoom and `Z`/`X` trackpad look.
  - Stamina-driven combat, 3-hit combos, slash arc ribbons, 280 ms Perfect Parry, target lock-on, 3+ enemy archetypes + **Warangal Fort Captain**, and floating world-space HP bars.
  - **Mountable Deccan Warhorse (`H`)**, **Perini Mridangam Rhythm Mini-Game**, **3-Wave Siege Defense**, bilingual **English + Telugu** dialogues & optional Web Speech voice narration.
  - Desktop keyboard/mouse + mobile touch controls (`CAM`, `HRS`, `LCK`, virtual joystick).

- **Phase 4 — Cold QA Teardown, Optimization & Standalone One-Click HTML**
  - Fixed Settings `getSettings` crash, sealed East/West temple perimeter walls, buried tank water, shrine box colliders, backwards balustrades, Fort Torana alignment, `setTimeout` ghost hits, save/continue persistence, `transmission` render-pass removal, texture/composer VRAM disposal, camera occlusion sweep, bow crosshair aim convergence, mobile button overlap, and instanced foliage batching.
  - Generated single-file offline-playable **`ORUGALLU-The-Last-Empire.html`** via `build-single-html.mjs`.

## Next Planned Phases

- **Phase 5 — Real External Assets (Photorealism Upgrade)**
  - Add licensed sculpted/photogrammetry `.glb` Kakatiya monuments, murtis, Nandi, and Mixamo-rigged character animations into `./assets/` and register them in `./assets/manifest.json` (`src/AssetPipeline.js` is already wired).
  - Add 2K Poly Haven `.hdr` golden-hour sky IBL and scanned granite/soil PBR sets.
- **Phase 6 — Full Historical Realignment & Cultural Expansion**
  - Rotate Ramappa Temple east-facing with full enterable pillared *Ranga Mandapam*.
  - Expand story quests across Bhadrakali, Pakhal Lake, and Hanamkonda with walking villager routines.
- **Phase 7 — Polish, Audio & Release Packaging**
  - Layered *nadaswaram* / *mridangam* soundtrack, mobile landscape lock UX, cascaded shadow maps (CSM), and GitHub Pages deployment workflow.
