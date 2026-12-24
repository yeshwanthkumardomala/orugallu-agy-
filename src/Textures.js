import * as THREE from 'three';

/**
 * Procedural PBR Texture Factory.
 * Generates high-contrast, weathered historical Deccan materials with matched
 * albedo (sRGB), Sobel-derived normal maps, roughness maps, and alpha masks.
 */
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function hash2(x, y, seed = 13) {
  // Fast integer bit-mix hash (5x faster than Math.sin per pixel!)
  let n = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise(x, y, periodX, periodY, seed) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const x0 = ((xi % periodX) + periodX) % periodX;
  const y0 = ((yi % periodY) + periodY) % periodY;
  const x1 = (x0 + 1) % periodX;
  const y1 = (y0 + 1) % periodY;
  const a = hash2(x0, y0, seed);
  const b = hash2(x1, y0, seed);
  const c = hash2(x0, y1, seed);
  const d = hash2(x1, y1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbmTile(u, v, baseFreq, octaves, seed) {
  let value = 0;
  let amp = 0.5;
  let freq = baseFreq;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    value += amp * smoothNoise(u * freq, v * freq, freq, freq, seed + i * 19);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return value / norm;
}

function heightToNormalCanvas(heightField, w, h, strength = 2.6) {
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const data = img.data;
  const sample = (x, y) => {
    const xx = ((x % w) + w) % w;
    const yy = ((y % h) + h) % h;
    return heightField[yy * w + xx];
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz) || 1;
      const idx = (y * w + x) * 4;
      data[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function configureTexture(tex, isColor, maxAnisotropy, repeatX = 1, repeatY = 1) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildPBRSet(w, h, maxAnisotropy, normalStrength, pixelFn) {
  const colorCanvas = makeCanvas(w, h);
  const roughCanvas = makeCanvas(w, h);
  const colorCtx = colorCanvas.getContext('2d');
  const roughCtx = roughCanvas.getContext('2d');
  const colorImg = colorCtx.createImageData(w, h);
  const roughImg = roughCtx.createImageData(w, h);
  const heights = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const p = pixelFn(x, y, u, v);
      const idx = (y * w + x) * 4;
      colorImg.data[idx] = Math.max(0, Math.min(255, Math.round(p.r)));
      colorImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(p.g)));
      colorImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(p.b)));
      colorImg.data[idx + 3] = p.a !== undefined ? Math.max(0, Math.min(255, Math.round(p.a))) : 255;

      const rv = Math.max(0, Math.min(255, Math.round((p.rough ?? 0.8) * 255)));
      roughImg.data[idx] = rv;
      roughImg.data[idx + 1] = rv;
      roughImg.data[idx + 2] = rv;
      roughImg.data[idx + 3] = 255;

      heights[y * w + x] = p.h ?? 0.5;
    }
  }
  colorCtx.putImageData(colorImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  const normalCanvas = heightToNormalCanvas(heights, w, h, normalStrength);

  return {
    map: configureTexture(new THREE.CanvasTexture(colorCanvas), true, maxAnisotropy),
    normalMap: configureTexture(new THREE.CanvasTexture(normalCanvas), false, maxAnisotropy),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), false, maxAnisotropy)
  };
}

export class TextureLibrary {
  constructor(maxAnisotropy = 4) {
    this.maxAnisotropy = maxAnisotropy;
    this.materials = {};
    this.textures = {};
    this._buildAll();
  }

  _buildAll() {
    const a = this.maxAnisotropy;

    // 1. Weathered Deccan Granite Ashlar (fast 256x256 PBR with anisotropic mipmaps)
    const granite = buildPBRSet(256, 256, a, 3.2, (x, y, u, v) => {
      const rows = 4;
      const cols = 2;
      const ry = v * rows;
      const row = Math.floor(ry);
      const localV = ry - row;
      const offsetU = (row % 2) * 0.5;
      const rx = (u + offsetU) * cols;
      const col = Math.floor(rx);
      const localU = rx - col;

      const mortar = Math.min(localU, 1 - localU) < 0.022 || Math.min(localV, 1 - localV) < 0.036;
      const bevel = Math.min(
        Math.min(localU, 1 - localU) / 0.075,
        Math.min(localV, 1 - localV) / 0.11,
        1
      );
      const blockTint = (hash2(col + row * 7, row, 42) - 0.5) * 26;
      const n1 = fbmTile(u, v, 8, 4, 11);
      const n2 = fbmTile(u, v, 24, 3, 29);
      const mossMask = Math.max(0, n1 - 0.61) * 1.9 * (localV < 0.25 ? 1.2 : 0.4);
      const grain = (n2 - 0.5) * 28;

      if (mortar) {
        return { r: 102 + grain * 0.3, g: 93 + grain * 0.3, b: 80 + grain * 0.3, rough: 0.94, h: 0.28 + n2 * 0.08 };
      }
      let r = 148 + blockTint * 0.75 + grain * 0.85 + (n1 - 0.5) * 28;
      let g = 135 + blockTint * 0.7 + grain * 0.85 + (n1 - 0.5) * 25;
      let b = 115 + blockTint * 0.6 + grain * 0.8 + (n1 - 0.5) * 22;
      // Subtle lichen/dark weathering
      r = r * (1 - mossMask * 0.38) + 86 * mossMask * 0.38;
      g = g * (1 - mossMask * 0.32) + 94 * mossMask * 0.32;
      b = b * (1 - mossMask * 0.42) + 68 * mossMask * 0.42;
      const edgeAO = 0.84 + bevel * 0.16;
      return {
        r: r * edgeAO,
        g: g * edgeAO,
        b: b * edgeAO,
        rough: 0.76 + (1 - n2) * 0.18,
        h: 0.42 + bevel * 0.28 + n2 * 0.22 + (n1 - 0.5) * 0.1
      };
    });

    // 2. Dark Granite (fast 256x256 PBR)
    const darkGranite = buildPBRSet(256, 256, a, 3.0, (x, y, u, v) => {
      const n1 = fbmTile(u, v, 6, 4, 71);
      const n2 = fbmTile(u, v, 20, 3, 93);
      const spec = hash2(x, y, 5) > 0.96 ? 22 : 0;
      return {
        r: 78 + (n1 - 0.5) * 32 + (n2 - 0.5) * 18 + spec,
        g: 74 + (n1 - 0.5) * 30 + (n2 - 0.5) * 18 + spec,
        b: 68 + (n1 - 0.5) * 26 + (n2 - 0.5) * 16 + spec,
        rough: 0.7 + (n2 - 0.5) * 0.22,
        h: 0.3 + n1 * 0.4 + n2 * 0.25
      };
    });

    // 3. Polished Black Basalt / Dolerite (fast 256x256 PBR)
    const dolerite = buildPBRSet(256, 256, a, 2.4, (x, y, u, v) => {
      const n1 = fbmTile(u, v, 8, 4, 131);
      const n2 = fbmTile(u, v, 32, 2, 157);
      // Subtle horizontal lathe-turn polish grooves
      const band = Math.sin(v * Math.PI * 24) * 0.5 + 0.5;
      const groove = band < 0.12 ? -10 : 0;
      const sheen = 0.28 + n1 * 0.24 + (band > 0.7 ? -0.06 : 0.06);
      const base = 66 + n1 * 24 + n2 * 12 + groove;
      return {
        r: base * 1.0,
        g: base * 1.02,
        b: base * 1.06,
        rough: Math.max(0.2, Math.min(0.62, sheen)),
        h: 0.5 + (n2 - 0.5) * 0.18 + (band < 0.12 ? -0.18 : 0.05)
      };
    });

    // 4. Intricate Carved Kakatiya Relief Band (fast 512x128 PBR)
    const reliefBand = buildPBRSet(512, 128, a, 4.4, (x, y, u, v) => {
      const n = fbmTile(u, v, 16, 3, 211);
      const grain = (n - 0.5) * 16;
      let h = 0.22;
      // Top & bottom beaded moldings
      if (v < 0.1 || v > 0.9) {
        h = 0.76;
      } else if (v < 0.19 || v > 0.81) {
        const bead = Math.sin(u * Math.PI * 48);
        h = 0.32 + Math.max(0, bead) * 0.52;
      } else {
        // Repeating lotus-and-pilaster medallion frieze
        const cell = (u * 8) % 1;
        const cx = cell - 0.5;
        const cy = (v - 0.5) * 1.65;
        const dist = Math.hypot(cx, cy);
        const angle = Math.atan2(cy, cx);
        const petals = Math.abs(Math.cos(angle * 4)) * 0.18 + 0.16;
        const lotus = dist < petals && dist > 0.07 ? 0.82 - dist * 0.7 : 0;
        const center = dist <= 0.08 ? 0.9 : 0;
        const arch = Math.abs(Math.abs(cx) - 0.44) < 0.05 ? 0.72 : 0;
        const diamond = Math.abs(Math.abs(cx) + Math.abs(cy) * 0.4 - 0.38) < 0.03 ? 0.65 : 0;
        h = Math.max(h, lotus, center, arch, diamond);
      }
      const shade = 0.48 + h * 0.62;
      return {
        r: (96 + grain) * shade,
        g: (88 + grain) * shade,
        b: (78 + grain) * shade,
        rough: 0.78 - h * 0.18,
        h: Math.min(1, h + (n - 0.5) * 0.1)
      };
    });

    // 5. Temple Courtyard Flagstone (fast 256x256 PBR)
    const flagstone = buildPBRSet(256, 256, a, 2.9, (x, y, u, v) => {
      const n1 = fbmTile(u, v, 8, 4, 307);
      const n2 = fbmTile(u, v, 24, 3, 331);
      const rows = 4;
      const ry = v * rows;
      const row = Math.floor(ry);
      const lv = ry - row;
      const rx = (u + (row % 2) * 0.37) * 4;
      const col = Math.floor(rx);
      const lu = rx - col;
      const joint = Math.min(lu, 1 - lu) < 0.025 || Math.min(lv, 1 - lv) < 0.025;
      const tint = (hash2(col, row, 88) - 0.5) * 20;
      if (joint) {
        return { r: 108 + n2 * 18, g: 98 + n2 * 16, b: 82 + n2 * 14, rough: 0.94, h: 0.25 };
      }
      const wear = Math.max(0, n1 - 0.55) * 0.3;
      return {
        r: 132 + tint + (n1 - 0.5) * 28 + (n2 - 0.5) * 16,
        g: 121 + tint * 0.9 + (n1 - 0.5) * 25 + (n2 - 0.5) * 15,
        b: 102 + tint * 0.8 + (n1 - 0.5) * 22 + (n2 - 0.5) * 13,
        rough: Math.max(0.45, 0.82 - wear + (n2 - 0.5) * 0.1),
        h: 0.55 + n2 * 0.25 + (n1 - 0.5) * 0.12
      };
    });

    // 6. Carved Perforated Stone Jali Screen (for mandapa light filtration)
    const jaliCanvas = makeCanvas(256, 256);
    const jctx = jaliCanvas.getContext('2d');
    jctx.fillStyle = '#6f6559';
    jctx.fillRect(0, 0, 256, 256);
    // Stone border
    jctx.strokeStyle = '#8b7f70';
    jctx.lineWidth = 18;
    jctx.strokeRect(9, 9, 238, 238);
    // Punch geometric lattice holes
    jctx.globalCompositeOperation = 'destination-out';
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        const cx = 44 + gx * 56;
        const cy = 44 + gy * 56;
        jctx.beginPath();
        jctx.moveTo(cx, cy - 19);
        jctx.lineTo(cx + 19, cy);
        jctx.lineTo(cx, cy + 19);
        jctx.lineTo(cx - 19, cy);
        jctx.closePath();
        jctx.fill();
      }
    }
    jctx.globalCompositeOperation = 'source-over';
    const jaliTex = configureTexture(new THREE.CanvasTexture(jaliCanvas), true, a);

    // 7. Ramappa Porous Floating Brick (fast 128x128)
    const brick = buildPBRSet(128, 128, a, 2.8, (x, y, u, v) => {
      const rows = 8;
      const ry = v * rows;
      const row = Math.floor(ry);
      const lv = ry - row;
      const rx = (u + (row % 2) * 0.5) * 4;
      const col = Math.floor(rx);
      const lu = rx - col;
      const mortar = Math.min(lu, 1 - lu) < 0.032 || Math.min(lv, 1 - lv) < 0.075;
      const n1 = fbmTile(u, v, 16, 3, 419);
      const pores = hash2(x, y, 421) > 0.87 ? -18 : 0;
      const tint = (hash2(col, row, 431) - 0.5) * 24;
      if (mortar) return { r: 108, g: 94, b: 78, rough: 0.96, h: 0.14 };
      return {
        r: 146 + tint + (n1 - 0.5) * 28 + pores,
        g: 84 + tint * 0.6 + (n1 - 0.5) * 22 + pores,
        b: 61 + tint * 0.5 + (n1 - 0.5) * 18 + pores,
        rough: 0.88 + (n1 - 0.5) * 0.1,
        h: 0.52 + n1 * 0.3 + (pores < 0 ? -0.2 : 0)
      };
    });

    // 8. Deccan Terrain Soil & Dry Grass (fast 256x256 PBR)
    const terrain = buildPBRSet(256, 256, a, 2.3, (x, y, u, v) => {
      const n1 = fbmTile(u, v, 6, 4, 503);
      const n2 = fbmTile(u, v, 20, 3, 523);
      const grass = Math.max(0, Math.min(1, (n1 - 0.36) * 2.2));
      const r = 132 * (1 - grass) + 84 * grass + (n2 - 0.5) * 26;
      const g = 104 * (1 - grass) + 96 * grass + (n2 - 0.5) * 24;
      const b = 72 * (1 - grass) + 52 * grass + (n2 - 0.5) * 18;
      return { r, g, b, rough: 0.94, h: 0.35 + n1 * 0.35 + n2 * 0.28 };
    });

    // 9. Packed Village Earth Road
    const road = buildPBRSet(128, 128, a, 1.9, (x, y, u, v) => {
      const n1 = fbmTile(u, v, 8, 4, 601);
      const n2 = fbmTile(u, v, 24, 2, 613);
      const pebble = hash2(x, y, 617) > 0.982 ? 22 : 0;
      return {
        r: 146 + (n1 - 0.5) * 28 + (n2 - 0.5) * 18 + pebble,
        g: 118 + (n1 - 0.5) * 24 + (n2 - 0.5) * 16 + pebble * 0.9,
        b: 84 + (n1 - 0.5) * 20 + (n2 - 0.5) * 12 + pebble * 0.8,
        rough: 0.92,
        h: 0.4 + n1 * 0.25 + n2 * 0.22 + (pebble ? 0.14 : 0)
      };
    });

    // 10. Village Lime-Washed Mud Plaster
    const mudWall = buildPBRSet(128, 128, a, 1.9, (x, y, u, v) => {
      const n1 = fbmTile(u, v, 6, 4, 701);
      const n2 = fbmTile(u, v, 18, 3, 719);
      const dampBase = Math.max(0, 1 - v * 2.4) * 0.28;
      return {
        r: (186 + (n1 - 0.5) * 30 + (n2 - 0.5) * 14) * (1 - dampBase),
        g: (162 + (n1 - 0.5) * 26 + (n2 - 0.5) * 14) * (1 - dampBase),
        b: (132 + (n1 - 0.5) * 24 + (n2 - 0.5) * 12) * (1 - dampBase),
        rough: 0.92,
        h: 0.45 + n1 * 0.3 + n2 * 0.2
      };
    });

    // 11. Terracotta Clay Roof Tiles
    const clayTile = buildPBRSet(128, 128, a, 3.2, (x, y, u, v) => {
      const barrel = Math.abs(Math.sin(u * Math.PI * 10));
      const overlap = (v * 8) % 1;
      const n = fbmTile(u, v, 12, 3, 809);
      const stepShadow = overlap < 0.14 ? 0.6 : 1;
      const tone = 0.72 + barrel * 0.32;
      return {
        r: (152 + (n - 0.5) * 28) * tone * stepShadow,
        g: (82 + (n - 0.5) * 18) * tone * stepShadow,
        b: (56 + (n - 0.5) * 14) * tone * stepShadow,
        rough: 0.85,
        h: barrel * 0.65 + overlap * 0.28
      };
    });

    // 12. Palm Thatch Roof
    const thatch = buildPBRSet(128, 128, a, 3.0, (x, y, u, v) => {
      const straw = Math.sin(u * Math.PI * 56 + hash2(Math.floor(u * 40), Math.floor(v * 6), 881) * 4);
      const layer = (v * 5) % 1;
      const n = fbmTile(u, v, 16, 3, 887);
      const sh = (0.76 + (straw * 0.5 + 0.5) * 0.32) * (layer < 0.12 ? 0.65 : 1);
      return {
        r: (152 + (n - 0.5) * 28) * sh,
        g: (122 + (n - 0.5) * 24) * sh,
        b: (72 + (n - 0.5) * 16) * sh,
        rough: 0.96,
        h: 0.4 + (straw * 0.5 + 0.5) * 0.38 + layer * 0.18
      };
    });

    // 13. Aged Teak Wood
    const wood = buildPBRSet(128, 128, a, 2.2, (x, y, u, v) => {
      const grain = Math.sin((u * 14 + fbmTile(u, v, 4, 3, 911) * 3.5) * Math.PI * 2) * 0.5 + 0.5;
      const plankJoint = ((u * 4) % 1) < 0.03;
      const sh = plankJoint ? 0.45 : 0.78 + grain * 0.3;
      return {
        r: 96 * sh,
        g: 64 * sh,
        b: 40 * sh,
        rough: 0.78 + (1 - grain) * 0.12,
        h: plankJoint ? 0.1 : 0.45 + grain * 0.4
      };
    });

    // 14. Tree Bark (fast 64x128)
    const bark = buildPBRSet(64, 128, a, 3.2, (x, y, u, v) => {
      const n = fbmTile(u, v, 8, 4, 977);
      const furrow = Math.sin((u * 12 + n * 2.2) * Math.PI * 2) * 0.5 + 0.5;
      return {
        r: 68 + furrow * 34 + (n - 0.5) * 18,
        g: 56 + furrow * 26 + (n - 0.5) * 16,
        b: 44 + furrow * 18 + (n - 0.5) * 12,
        rough: 0.96,
        h: furrow * 0.65 + n * 0.35
      };
    });

    // 15. Water Normal Map (fast 128x128)
    const waterHeights = new Float32Array(128 * 128);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const u = x / 128;
        const v = y / 128;
        waterHeights[y * 128 + x] =
          fbmTile(u, v, 6, 3, 1013) * 0.65 +
          Math.sin((u * 10 + v * 6) * Math.PI * 2) * 0.15 +
          Math.cos((u * 4 - v * 12) * Math.PI * 2) * 0.12;
      }
    }
    const waterNormalTex = configureTexture(
      new THREE.CanvasTexture(heightToNormalCanvas(waterHeights, 128, 128, 3.0)),
      false,
      a,
      4,
      4
    );

    // 16. Telugu-Inspired Decorative Inscription Stele (Clearly illustrative)
    const inscCanvas = makeCanvas(256, 512);
    const ictx = inscCanvas.getContext('2d');
    ictx.fillStyle = '#383430';
    ictx.fillRect(0, 0, 256, 512);
    const rnd = seededRandom(1163);
    // Decorative weathered noise
    for (let i = 0; i < 4500; i++) {
      const c = 42 + Math.floor(rnd() * 34);
      ictx.fillStyle = `rgb(${c},${c - 2},${c - 4})`;
      ictx.fillRect(rnd() * 256, rnd() * 512, 2, 2);
    }
    // Carved top lotus-sun crest
    ictx.strokeStyle = '#9b8d72';
    ictx.lineWidth = 4;
    ictx.beginPath();
    ictx.arc(128, 72, 34, 0, Math.PI * 2);
    ictx.stroke();
    ictx.beginPath();
    ictx.arc(128, 72, 16, 0, Math.PI * 2);
    ictx.stroke();
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      ictx.beginPath();
      ictx.moveTo(128 + Math.cos(ang) * 34, 72 + Math.sin(ang) * 34);
      ictx.lineTo(128 + Math.cos(ang) * 46, 72 + Math.sin(ang) * 46);
      ictx.stroke();
    }
    // Border frame
    ictx.strokeStyle = '#7b7161';
    ictx.lineWidth = 5;
    ictx.strokeRect(22, 134, 212, 346);
    // Stylized rounded Old-Telugu-inspired carved script strokes
    ictx.fillStyle = '#8b806d';
    ictx.font = '600 18px "Noto Serif Telugu", serif';
    ictx.textAlign = 'center';
    const lines = [
      'శ్రీ రుద్రదేవ',
      'కాకతీయ వంశం',
      'హనుమకొండ',
      'వేయి స్తంభాల',
      'త్రికూటాలయం',
      'శక 1084',
      'ఓరుగల్లు',
      'శివ విష్ణు సూర్య',
      'ధర్మ రక్షణం',
      'శిల్ప కళా నిధి'
    ];
    lines.forEach((line, idx) => {
      ictx.fillText(line, 128, 174 + idx * 30);
    });
    const inscriptionTex = configureTexture(new THREE.CanvasTexture(inscCanvas), true, a);

    // 17. Soft Radial Foliage Card (for realistic dense tree canopies)
    const leafCanvas = makeCanvas(256, 256);
    const lctx = leafCanvas.getContext('2d');
    const lr = seededRandom(2026);
    lctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 95; i++) {
      const ang = lr() * Math.PI * 2;
      const dist = Math.sqrt(lr()) * 86;
      const cx = 128 + Math.cos(ang) * dist;
      const cy = 128 + Math.sin(ang) * dist;
      const rot = lr() * Math.PI;
      const rx = 11 + lr() * 14;
      const ry = 5 + lr() * 7;
      const g = 74 + Math.floor(lr() * 48);
      const r = 46 + Math.floor(lr() * 34);
      const b = 30 + Math.floor(lr() * 20);
      lctx.save();
      lctx.translate(cx, cy);
      lctx.rotate(rot);
      lctx.fillStyle = `rgb(${r},${g},${b})`;
      lctx.beginPath();
      lctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      lctx.fill();
      lctx.restore();
    }
    const foliageTex = new THREE.CanvasTexture(leafCanvas);
    foliageTex.colorSpace = THREE.SRGBColorSpace;

    // 18. Dedicated Palmyra Fan-Palm Frond Alpha Card
    const palmCanvas = makeCanvas(256, 256);
    const pctx = palmCanvas.getContext('2d');
    pctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 21; i++) {
      const t = (i / 20) * 2 - 1;
      const ang = t * 1.15 - Math.PI / 2;
      const len = 128 + (1 - Math.abs(t)) * 96;
      const g = 88 + Math.floor((1 - Math.abs(t)) * 34);
      pctx.strokeStyle = `rgb(${48 + Math.abs(t) * 24},${g},${34})`;
      pctx.lineWidth = 7 - Math.abs(t) * 2.5;
      pctx.beginPath();
      pctx.moveTo(128, 240);
      pctx.lineTo(128 + Math.cos(ang) * len, 240 + Math.sin(ang) * len);
      pctx.stroke();
    }
    const palmFrondTex = new THREE.CanvasTexture(palmCanvas);
    palmFrondTex.colorSpace = THREE.SRGBColorSpace;

    // 19. Alpha-Cutout Tapered Deccan Grass Tuft Card
    const grassCard = makeCanvas(128, 128);
    const gctx = grassCard.getContext('2d');
    const gr = seededRandom(901);
    gctx.clearRect(0, 0, 128, 128);
    for (let i = 0; i < 15; i++) {
      const bx = 26 + i * 5.2 + (gr() - 0.5) * 6;
      const tipX = bx + (gr() - 0.5) * 26;
      const h = 48 + gr() * 72;
      const gVal = 92 + Math.floor(gr() * 44);
      gctx.fillStyle = `rgb(${84 + Math.floor(gr() * 34)},${gVal},${42 + Math.floor(gr() * 18)})`;
      gctx.beginPath();
      gctx.moveTo(bx - 4, 128);
      gctx.quadraticCurveTo((bx + tipX) * 0.5, 128 - h * 0.55, tipX, 128 - h);
      gctx.quadraticCurveTo((bx + tipX) * 0.5 + 3, 128 - h * 0.55, bx + 4, 128);
      gctx.closePath();
      gctx.fill();
    }
    const grassTex = new THREE.CanvasTexture(grassCard);
    grassTex.colorSpace = THREE.SRGBColorSpace;

    // 20. Hammered Bronze Lamellar Scale Armor PBR (fast 128x128)
    const lamellar = buildPBRSet(128, 128, a, 3.4, (x, y, u, v) => {
      const rows = 8;
      const cols = 6;
      const ry = v * rows;
      const row = Math.floor(ry);
      const lv = ry - row;
      const rx = (u + (row % 2) * 0.5) * cols;
      const lu = rx - Math.floor(rx);
      const arch = Math.sqrt(Math.max(0, 1 - Math.pow((lu - 0.5) * 2, 2)));
      const rim = Math.min(lu, 1 - lu) < 0.06 || lv < 0.12;
      const n = fbmTile(u, v, 16, 3, 777);
      const shade = rim ? 0.52 : 0.78 + arch * 0.28 + (n - 0.5) * 0.16;
      return {
        r: 170 * shade,
        g: 126 * shade,
        b: 64 * shade,
        rough: rim ? 0.65 : 0.28 + n * 0.14,
        h: rim ? 0.25 : 0.55 + arch * 0.35 + (1 - lv) * 0.1
      };
    });

    // 21. Expressive Deccan Warrior / Human Face Texture (eyes, brows, tilaka, beard)
    const faceCanvas = makeCanvas(256, 256);
    const fctx = faceCanvas.getContext('2d');
    fctx.fillStyle = '#8e5c3c';
    fctx.fillRect(0, 0, 256, 256);
    // Subtle cheek/forehead shading
    const fg = fctx.createRadialGradient(128, 120, 20, 128, 120, 118);
    fg.addColorStop(0, 'rgba(218,158,118,0.32)');
    fg.addColorStop(1, 'rgba(62,36,22,0.35)');
    fctx.fillStyle = fg;
    fctx.fillRect(0, 0, 256, 256);
    // Eyes positioned on front UV (+Z faces u ~ 0.5 on SphereGeometry? Offset nicely)
    const drawEye = (ex, ey) => {
      fctx.fillStyle = '#efe6da';
      fctx.beginPath();
      fctx.ellipse(ex, ey, 11, 5.5, 0, 0, Math.PI * 2);
      fctx.fill();
      fctx.fillStyle = '#241710';
      fctx.beginPath();
      fctx.arc(ex, ey, 4.8, 0, Math.PI * 2);
      fctx.fill();
      fctx.fillStyle = '#ffffff';
      fctx.beginPath();
      fctx.arc(ex + 1.6, ey - 1.5, 1.4, 0, Math.PI * 2);
      fctx.fill();
      // Expressive brow
      fctx.strokeStyle = '#1b120c';
      fctx.lineWidth = 4.2;
      fctx.beginPath();
      fctx.moveTo(ex - 14, ey - 10);
      fctx.quadraticCurveTo(ex, ey - 16, ex + 14, ey - 9);
      fctx.stroke();
    };
    drawEye(106, 118);
    drawEye(150, 118);
    // Sacred vertical crimson/saffron tilaka on forehead
    fctx.fillStyle = '#b93122';
    fctx.beginPath();
    fctx.ellipse(128, 92, 4, 10, 0, 0, Math.PI * 2);
    fctx.fill();
    // Moustache & lips
    fctx.fillStyle = '#1b120c';
    fctx.beginPath();
    fctx.moveTo(106, 152);
    fctx.quadraticCurveTo(128, 144, 150, 152);
    fctx.quadraticCurveTo(128, 156, 106, 152);
    fctx.fill();
    const faceTex = new THREE.CanvasTexture(faceCanvas);
    faceTex.colorSpace = THREE.SRGBColorSpace;

    // Store textures
    this.textures = {
      granite,
      darkGranite,
      dolerite,
      reliefBand,
      flagstone,
      jaliTex,
      brick,
      terrain,
      road,
      mudWall,
      clayTile,
      thatch,
      wood,
      bark,
      waterNormalTex,
      inscriptionTex,
      foliageTex,
      palmFrondTex,
      grassTex,
      lamellar,
      faceTex
    };
    this._scaledCache = new Map();
    this._clonedTextures = [];
    this._inscriptionCanvas = inscCanvas;

    // Re-bake Telugu inscription once webfont finishes loading so glyphs never stay blank/tofu
    if (document.fonts && document.fonts.load) {
      document.fonts.load('600 18px "Noto Serif Telugu"').then(() => {
        this._rebakeInscription();
      }).catch(() => {});
    }

    // Build reusable physically based materials
    this.materials = {
      granite: new THREE.MeshStandardMaterial({
        map: granite.map,
        normalMap: granite.normalMap,
        normalScale: new THREE.Vector2(1.0, 1.0),
        roughnessMap: granite.roughnessMap,
        roughness: 0.88,
        metalness: 0.04
      }),
      graniteWarm: new THREE.MeshStandardMaterial({
        map: granite.map,
        normalMap: granite.normalMap,
        normalScale: new THREE.Vector2(1.1, 1.1),
        roughnessMap: granite.roughnessMap,
        color: new THREE.Color('#c8b69a'),
        roughness: 0.85,
        metalness: 0.04
      }),
      darkGranite: new THREE.MeshStandardMaterial({
        map: darkGranite.map,
        normalMap: darkGranite.normalMap,
        normalScale: new THREE.Vector2(1.0, 1.0),
        roughnessMap: darkGranite.roughnessMap,
        roughness: 0.84,
        metalness: 0.06
      }),
      dolerite: new THREE.MeshPhysicalMaterial({
        map: dolerite.map,
        normalMap: dolerite.normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: dolerite.roughnessMap,
        roughness: 0.34,
        metalness: 0.14,
        clearcoat: 0.35,
        clearcoatRoughness: 0.38
      }),
      doleriteMatte: new THREE.MeshStandardMaterial({
        map: dolerite.map,
        normalMap: dolerite.normalMap,
        normalScale: new THREE.Vector2(1.0, 1.0),
        roughnessMap: dolerite.roughnessMap,
        color: new THREE.Color('#c8c2b8'),
        roughness: 0.56,
        metalness: 0.12
      }),
      relief: new THREE.MeshStandardMaterial({
        map: reliefBand.map,
        normalMap: reliefBand.normalMap,
        normalScale: new THREE.Vector2(1.6, 1.6),
        roughnessMap: reliefBand.roughnessMap,
        roughness: 0.78,
        metalness: 0.08
      }),
      flagstone: new THREE.MeshStandardMaterial({
        map: flagstone.map,
        normalMap: flagstone.normalMap,
        normalScale: new THREE.Vector2(0.95, 0.95),
        roughnessMap: flagstone.roughnessMap,
        roughness: 0.84,
        metalness: 0.03
      }),
      jali: new THREE.MeshStandardMaterial({
        map: jaliTex,
        alphaTest: 0.45,
        side: THREE.DoubleSide,
        roughness: 0.86,
        metalness: 0.04
      }),
      floatingBrick: new THREE.MeshStandardMaterial({
        map: brick.map,
        normalMap: brick.normalMap,
        normalScale: new THREE.Vector2(1.15, 1.15),
        roughnessMap: brick.roughnessMap,
        roughness: 0.92,
        metalness: 0.02
      }),
      terrain: new THREE.MeshStandardMaterial({
        map: terrain.map,
        normalMap: terrain.normalMap,
        normalScale: new THREE.Vector2(0.8, 0.8),
        roughnessMap: terrain.roughnessMap,
        roughness: 0.95,
        metalness: 0.0,
        vertexColors: true
      }),
      road: new THREE.MeshStandardMaterial({
        map: road.map,
        normalMap: road.normalMap,
        roughnessMap: road.roughnessMap,
        roughness: 0.94,
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -1
      }),
      mudWall: new THREE.MeshStandardMaterial({
        map: mudWall.map,
        normalMap: mudWall.normalMap,
        roughnessMap: mudWall.roughnessMap,
        roughness: 0.93,
        metalness: 0.0
      }),
      clayTile: new THREE.MeshStandardMaterial({
        map: clayTile.map,
        normalMap: clayTile.normalMap,
        normalScale: new THREE.Vector2(1.2, 1.2),
        roughnessMap: clayTile.roughnessMap,
        roughness: 0.86,
        metalness: 0.02
      }),
      thatch: new THREE.MeshStandardMaterial({
        map: thatch.map,
        normalMap: thatch.normalMap,
        normalScale: new THREE.Vector2(1.1, 1.1),
        roughnessMap: thatch.roughnessMap,
        roughness: 0.97,
        metalness: 0.0
      }),
      wood: new THREE.MeshStandardMaterial({
        map: wood.map,
        normalMap: wood.normalMap,
        roughnessMap: wood.roughnessMap,
        roughness: 0.82,
        metalness: 0.04
      }),
      bark: new THREE.MeshStandardMaterial({
        map: bark.map,
        normalMap: bark.normalMap,
        roughnessMap: bark.roughnessMap,
        roughness: 0.95,
        metalness: 0.0
      }),
      foliage: new THREE.MeshStandardMaterial({
        map: foliageTex,
        alphaTest: 0.36,
        side: THREE.DoubleSide,
        roughness: 0.78,
        metalness: 0.0
      }),
      palmFrond: new THREE.MeshStandardMaterial({
        map: palmFrondTex,
        alphaTest: 0.32,
        side: THREE.DoubleSide,
        roughness: 0.76,
        metalness: 0.0
      }),
      grassCard: new THREE.MeshStandardMaterial({
        map: grassTex,
        alphaTest: 0.3,
        side: THREE.DoubleSide,
        roughness: 0.9,
        metalness: 0.0
      }),
      armorLamellar: new THREE.MeshStandardMaterial({
        map: lamellar.map,
        normalMap: lamellar.normalMap,
        normalScale: new THREE.Vector2(1.4, 1.4),
        roughnessMap: lamellar.roughnessMap,
        roughness: 0.4,
        metalness: 0.78
      }),
      warriorFace: new THREE.MeshStandardMaterial({
        map: faceTex,
        roughness: 0.58,
        metalness: 0.02
      }),
      inscription: new THREE.MeshStandardMaterial({
        map: inscriptionTex,
        bumpMap: inscriptionTex,
        bumpScale: 0.08,
        roughness: 0.65,
        metalness: 0.1
      }),
      bronze: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#9c763e'),
        roughness: 0.32,
        metalness: 0.86
      }),
      brassLamp: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#c89c4a'),
        roughness: 0.25,
        metalness: 0.92
      }),
      steel: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#b6bcc2'),
        roughness: 0.26,
        metalness: 0.92
      }),
      leather: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#583823'),
        roughness: 0.72,
        metalness: 0.06
      }),
      clothCrimson: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#802822'),
        roughness: 0.86,
        metalness: 0.02
      }),
      clothSaffron: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#c27c2e'),
        roughness: 0.84,
        metalness: 0.02
      }),
      clothCream: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#d9cbb0'),
        roughness: 0.88,
        metalness: 0.0
      }),
      flame: new THREE.MeshBasicMaterial({
        color: new THREE.Color('#ffbd55')
      }),
      ember: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#ff5722'),
        emissive: new THREE.Color('#ff6a18'),
        emissiveIntensity: 2.2,
        roughness: 0.9
      }),
      water: new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#1d4b52'),
        roughness: 0.14,
        metalness: 0.28,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
        transparent: true,
        opacity: 0.84,
        normalMap: waterNormalTex,
        normalScale: new THREE.Vector2(0.45, 0.45)
      }),
      sandstoneGold: new THREE.MeshStandardMaterial({
        map: granite.map,
        normalMap: granite.normalMap,
        roughnessMap: granite.roughnessMap,
        color: new THREE.Color('#b69771'),
        roughness: 0.84,
        metalness: 0.04
      })
    };
  }

  _rebakeInscription() {
    const c = this._inscriptionCanvas;
    if (!c) return;
    const ictx = c.getContext('2d');
    ictx.fillStyle = '#383430';
    ictx.fillRect(0, 0, 256, 512);
    const rnd = seededRandom(1163);
    for (let i = 0; i < 4500; i++) {
      const shade = 42 + Math.floor(rnd() * 34);
      ictx.fillStyle = `rgb(${shade},${shade - 2},${shade - 4})`;
      ictx.fillRect(rnd() * 256, rnd() * 512, 2, 2);
    }
    ictx.strokeStyle = '#9b8d72';
    ictx.lineWidth = 4;
    ictx.beginPath();
    ictx.arc(128, 72, 34, 0, Math.PI * 2);
    ictx.stroke();
    ictx.beginPath();
    ictx.arc(128, 72, 16, 0, Math.PI * 2);
    ictx.stroke();
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      ictx.beginPath();
      ictx.moveTo(128 + Math.cos(ang) * 34, 72 + Math.sin(ang) * 34);
      ictx.lineTo(128 + Math.cos(ang) * 46, 72 + Math.sin(ang) * 46);
      ictx.stroke();
    }
    ictx.strokeStyle = '#7b7161';
    ictx.lineWidth = 5;
    ictx.strokeRect(22, 134, 212, 346);
    ictx.fillStyle = '#a69a84';
    ictx.font = '600 18px "Noto Serif Telugu", serif';
    ictx.textAlign = 'center';
    [
      'శ్రీ రుద్రదేవ', 'కాకతీయ వంశం', 'హనుమకొండ', 'వేయి స్తంభాల', 'త్రికూటాలయం',
      'శక 1084', 'ఓరుగల్లు', 'శివ విష్ణు సూర్య', 'ధర్మ రక్షణం', 'శిల్ప కళా నిధి'
    ].forEach((line, idx) => ictx.fillText(line, 128, 174 + idx * 30));
    this.textures.inscriptionTex.needsUpdate = true;
  }

  /** Helper to cache & reuse a textured material with custom repeat (avoids VRAM leaks). */
  scaled(matKey, rx, ry) {
    const key = `${matKey}:${rx}:${ry}`;
    if (this._scaledCache.has(key)) return this._scaledCache.get(key);
    const base = this.materials[matKey];
    const cloned = base.clone();
    ['map', 'normalMap', 'roughnessMap'].forEach((slot) => {
      if (cloned[slot]) {
        const t = cloned[slot].clone();
        t.repeat.set(rx, ry);
        t.anisotropy = this.maxAnisotropy;
        t.needsUpdate = true;
        this._clonedTextures.push(t);
        cloned[slot] = t;
      }
    });
    this._scaledCache.set(key, cloned);
    return cloned;
  }

  setAnisotropy(val) {
    this.maxAnisotropy = val;
    Object.values(this.textures).forEach((entry) => {
      if (entry && entry.isTexture) {
        entry.anisotropy = val;
      } else if (entry) {
        ['map', 'normalMap', 'roughnessMap'].forEach((k) => {
          if (entry[k]) entry[k].anisotropy = val;
        });
      }
    });
    this._clonedTextures.forEach((t) => {
      t.anisotropy = val;
    });
  }
}
