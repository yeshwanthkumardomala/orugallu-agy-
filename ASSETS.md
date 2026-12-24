# Asset & Licence Register — ORUGALLU: The Last Empire

Every visual, structural, material, and audio asset in this project is **100% procedurally generated in-engine** at runtime using Three.js WebGL2, HTML5 Canvas2D PBR generators, and the Web Audio API — requiring zero pirated or unverified third-party downloads and guaranteeing reliable offline/local playback.

| Asset | Source | Licence | Resolution / Format | Intended Use |
|---|---|---|---|---|
| Granite, weathered gneiss, ashlar stone blocks (diffuse, normal, roughness, AO) | Procedural (`src/Textures.js`) | Original / MIT-compatible | 512×512 CanvasTexture PBR | Temple plinths, walls, fort bastions, Deccan outcrops |
| Black polished dolerite (basalt) with lathe bands | Procedural (`src/Textures.js`) | Original / MIT-compatible | 512×512 CanvasTexture PBR | Thousand Pillar Temple pillars, Nandi, Ramappa sculptures |
| Kakatiya carved relief band (elephant frieze, lotus rosette, geometric scrollwork) | Procedural (`src/Textures.js`) | Original / MIT-compatible | 1024×256 CanvasTexture + bump/normal | Adhishthana plinth, lintels, shrine door jambs, beams |
| Perforated stone *jali* screen | Procedural (`src/Textures.js`) | Original / MIT-compatible | 256×256 alpha/normal texture | Filtered sunlight mandapa screens |
| Porous Kakatiya floating brick | Procedural (`src/Textures.js`) | Original / MIT-compatible | 512×512 CanvasTexture PBR | Ramappa Temple shikhara superstructure |
| Telugu-inspired inscription stele | Procedural (`src/Textures.js`) | Original / MIT-compatible | 512×512 decorative carving texture | Historical inscription landmarks (clearly labeled illustrative) |
| Mud plaster, clay roof tiles, palm thatch, teak wood, woven awnings | Procedural (`src/Textures.js`) | Original / MIT-compatible | 512×512 CanvasTexture PBR | Medieval Telangana village buildings & market |
| Deccan soil, dry grass, paddy earth, courtyard flagstone | Procedural (`src/Textures.js`) | Original / MIT-compatible | 512×512 CanvasTexture PBR | Terrain, paths, temple courtyard |
| Water surface normal map | Procedural (`src/Textures.js`) | Original / MIT-compatible | 256×256 tiled normal map | Courtyard tank, irrigation tank, Bhadrakali lake |
| Tree bark & foliage alpha cards | Procedural (`src/Textures.js`) | Original / MIT-compatible | 256×256 alpha/PBR | Tamarind, neem, banyan, palmyra palm trees |
| Warrior armor, leather, silk dhoti, forged steel, aged bronze | Procedural (`src/Textures.js` + `src/Player.js`) | Original / MIT-compatible | PBR MeshStandard/Physical | Playable Kakatiya warrior & 3 enemy archetypes |
| Three.js (WebGL2 renderer + post-processing addons) | npm (`three@^0.172.0`) | MIT License | ES Modules | Rendering pipeline, ACES filmic tone mapping, EffectComposer, UnrealBloomPass, OutputPass, SSAOPass |
| Google Fonts (Cinzel, Inter, Noto Serif Telugu) | Google Fonts CDN (with local system fallbacks) | SIL OFL 1.1 | WOFF2 | UI typography (English & Telugu) |
| Ambient wind, temple bell, tanpura drone, footsteps, combat foley, water, UI clicks | Procedural Web Audio (`src/AudioManager.js`) | Original / MIT-compatible | Real-time synthesis | Spatial & reactive soundscape |

## Historical Attribution Note

- **Thousand Pillar Temple (Rudresvara Temple, Hanamkonda, c. 1163 CE):** Inspired by surviving Kakatiya/Later Chalukyan architecture — raised stone platform (*adhishthana*), *trikuta* triple-shrine layout (Shiva, Vishnu, Surya), open lathe-turned dolerite *Ranga Mandapam*, and detached monolithic Nandi pavilion facing the Shiva sanctum.
- **Warangal Fort Toranas & Ramappa Temple:** Proportioned after documented surviving monuments (including *hansa* beam ends, lotus pendants, stepped capitals, *kalasha* finials, and porous lightweight brick shikhara at Ramappa).
- **Fictional Elements:** The playable warrior, village NPCs, skirmish encounters, and decorative stone inscription glyphs are fictional/illustrative and clearly distinguished from documented history.
