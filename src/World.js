import * as THREE from 'three';
import { buildThousandPillarTemple } from './world/ThousandPillarTemple.js';
import { buildWarangalFort } from './world/WarangalFort.js';
import { buildRamappaTemple } from './world/RamappaTemple.js';
import { buildVillage } from './world/Village.js';
import { buildFoliageAndRocks } from './world/FoliageAndRocks.js';
import { buildAdditionalLandmarks } from './world/AdditionalLandmarks.js';

export const TIME_PRESETS = {
  morning: {
    id: 'morning',
    label: 'MORNING',
    sunDir: new THREE.Vector3(0.72, 0.34, 0.58).normalize(),
    sunColor: '#ffe0b3',
    sunIntensity: 3.1,
    hemiSky: '#a8cbe8',
    hemiGround: '#6e573e',
    hemiIntensity: 1.05,
    fogColor: '#d9c6ab',
    zenith: '#3e73ab',
    horizon: '#efd7b6',
    exposure: 1.04,
    shaftOpacity: 0.068,
    lampIntensity: 4.5
  },
  afternoon: {
    id: 'afternoon',
    label: 'AFTERNOON',
    sunDir: new THREE.Vector3(0.28, 0.86, 0.42).normalize(),
    sunColor: '#fff4dc',
    sunIntensity: 3.6,
    hemiSky: '#b7d7f4',
    hemiGround: '#7d684d',
    hemiIntensity: 1.15,
    fogColor: '#cfd9df',
    zenith: '#2c65a6',
    horizon: '#dbe7ef',
    exposure: 1.0,
    shaftOpacity: 0.025,
    lampIntensity: 2.0
  },
  golden: {
    id: 'golden',
    label: 'GOLDEN HOUR',
    sunDir: new THREE.Vector3(-0.72, 0.34, 0.6).normalize(),
    sunColor: '#ffcb86',
    sunIntensity: 3.65,
    hemiSky: '#d4b8a5',
    hemiGround: '#6e523a',
    hemiIntensity: 1.28,
    fogColor: '#d4ad86',
    zenith: '#355686',
    horizon: '#ebb078',
    exposure: 1.22,
    shaftOpacity: 0.075,
    lampIntensity: 10.5
  },
  evening: {
    id: 'evening',
    label: 'EVENING',
    sunDir: new THREE.Vector3(-0.88, 0.14, -0.45).normalize(),
    sunColor: '#d98962',
    sunIntensity: 1.15,
    hemiSky: '#3b4a70',
    hemiGround: '#241c18',
    hemiIntensity: 0.65,
    fogColor: '#262333',
    zenith: '#0f1428',
    horizon: '#4e3545',
    exposure: 1.15,
    shaftOpacity: 0.01,
    lampIntensity: 22.0
  }
};

export const REGIONS = [
  { id: 'village', name: 'HANAMKONDA VILLAGE', te: 'గ్రామం', x: 0, z: 78, r: 42 },
  { id: 'temple', name: 'THOUSAND PILLAR TEMPLE', te: 'వేయి స్తంభాల గుడి', x: 0, z: 8, r: 54 },
  { id: 'fort', name: 'WARANGAL FORT TORANAS', te: 'ఓరుగల్లు కోట', x: 92, z: -48, r: 36 },
  { id: 'ramappa', name: 'RAMAPPA TEMPLE', te: 'రామప్ప గుడి', x: -92, z: -68, r: 38 },
  { id: 'bhadra', name: 'BHADRAKALI TEMPLE', te: 'భద్రకాళి గుడి', x: -76, z: 26, r: 28 },
  { id: 'pakhal', name: 'PAKHAL LAKE BUND', te: 'పాఖాల చెరువు', x: 112, z: 56, r: 40 }
];

export class World {
  constructor(scene, renderer, texLib, perf) {
    this.scene = scene;
    this.renderer = renderer;
    this.texLib = texLib;
    this.perf = perf;

    this.colliders = [];
    this.interactables = [];
    this.animatedWater = [];
    this.lampPositions = [];
    this.lampLights = [];
    this.sunShafts = [];
    this.shaftMat = null;
    this.bellPivot = null;
    this.bellRingEnergy = 0;
    this.incenseWisps = [];
    this.banners = [];
    this.birds = [];
    this.timePresetId = 'golden';

    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.pmrem.compileEquirectangularShader();
    this._envTarget = null;

    this._buildSky();
    this._buildLights();
    this._buildTerrainAndRoads();
    this._buildLandmarks();
    this._buildAmbientDust();
    this.applyTimePreset('golden');
  }

  getHeight(x, z) {
    // Keep hero monument clearings, Ramappa lakebed & village road flat for crisp grounded architecture
    const distTemple = Math.hypot(x, z - 6);
    const distVillage = Math.hypot(x, z - 78);
    const distFort = Math.hypot(x - 92, z + 48);
    const distRamappa = Math.hypot(x + 92, z + 68);
    const distLake = Math.hypot(x + 120, z + 92);
    const distBhadraLake = Math.hypot(x + 90, z - 40);
    const distPakhalLake = Math.hypot(x - 128, z - 56);
    if (distLake < 31 || distBhadraLake < 26 || distPakhalLake < 39) return -0.35;
    const distBhadra = Math.hypot(x + 76, z - 26);
    const distPakhal = Math.hypot(x - 96, z - 56);
    const roadDist = Math.abs(x) < 10 && z > 18 && z < 105 ? 0 : 99;

    const flatFactor = Math.min(
      Math.max(0, (distTemple - 54) / 28),
      Math.max(0, (distVillage - 48) / 24),
      Math.max(0, (distFort - 36) / 22),
      Math.max(0, (distRamappa - 34) / 22),
      Math.max(0, (distBhadra - 24) / 16),
      Math.max(0, (distPakhal - 30) / 18),
      Math.max(0, (distLake - 31) / 14),
      Math.max(0, (roadDist - 8) / 14),
      1
    );

    const rolling =
      Math.sin(x * 0.016) * Math.cos(z * 0.014) * 2.8 +
      Math.sin(x * 0.038 + z * 0.029) * 1.15;

    // Gentle distant Deccan granite ridges/hillocks (clamped low so sky & clouds shine!)
    const r = Math.hypot(x, z - 10);
    const hillRing = Math.min(1, Math.max(0, (r - 135) / 85));
    const ridgeNoise =
      Math.sin(Math.atan2(z, x) * 5 + 0.8) * 0.5 +
      Math.cos(Math.atan2(z, x) * 9 - 1.2) * 0.25 + 0.75;
    const smoothHill = hillRing * hillRing * (3 - 2 * hillRing);
    const hills = smoothHill * (12 + 12 * ridgeNoise);

    return (rolling + hills) * flatFactor;
  }

  isClearZone(x, z, pad = 2) {
    // Temple courtyard + approach road
    if (Math.abs(x) < 52 + pad && z > -38 - pad && z < 56 + pad) return true;
    // Village core + paddy fields + tank
    if (Math.abs(x) < 62 + pad && z > 52 - pad && z < 106 + pad) return true;
    // Central road corridor
    if (Math.abs(x) < 10 + pad && z > 20 && z < 100) return true;
    // Fort area & connecting road
    if (Math.hypot(x - 92, z + 48) < 36 + pad) return true;
    if (Math.hypot(x - 46, z + 20) < 14 + pad) return true;
    // Ramappa & connecting road
    if (Math.hypot(x + 92, z + 68) < 36 + pad) return true;
    // Bhadrakali Temple & Pakhal Lake Bund
    if (Math.hypot(x + 76, z - 26) < 32 + pad) return true;
    if (Math.hypot(x - 118, z - 56) < 46 + pad) return true;
    return false;
  }

  _buildSky() {
    this.skyUniforms = {
      uTopColor: { value: new THREE.Color('#3a4b73') },
      uHorizonColor: { value: new THREE.Color('#e8a268') },
      uSunDir: { value: TIME_PRESETS.golden.sunDir.clone() },
      uSunColor: { value: new THREE.Color('#ffba6b') },
      uTime: { value: 0 }
    };

    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uTime;
        varying vec3 vWorldDir;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.05;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.55));

          // Sun halo + crisp solar disc
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          col += uSunColor * pow(sunDot, 10.0) * 0.36;
          col += uSunColor * pow(sunDot, 360.0) * 1.9;

          // Subtle wispy Deccan clouds
          if (dir.y > 0.03) {
            vec2 uv = dir.xz / (dir.y + 0.16) * 1.3 + vec2(uTime * 0.008, uTime * 0.003);
            float c = fbm(uv * 2.1);
            float cloudMask = smoothstep(0.50, 0.78, c) * smoothstep(0.03, 0.25, dir.y);
            vec3 cloudCol = mix(uHorizonColor * 1.15, vec3(1.0, 0.96, 0.90), 0.45);
            cloudCol += uSunColor * pow(sunDot, 6.0) * 0.42;
            col = mix(col, cloudCol, cloudMask * 0.58);
          }

          gl_FragColor = vec4(col, 1.0);
        }
      `
    });

    this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), skyMat);
    this.scene.add(this.skyMesh);
  }

  _buildLights() {
    this.hemiLight = new THREE.HemisphereLight('#c7a495', '#5d432e', 0.92);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#ffba6b', 3.35);
    this.sunLight.castShadow = true;
    this.updateShadowSettings();
    const s = 92;
    this.sunLight.shadow.camera.left = -s;
    this.sunLight.shadow.camera.right = s;
    this.sunLight.shadow.camera.top = s;
    this.sunLight.shadow.camera.bottom = -s;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 310;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.035;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Subtle cool rim fill from opposite sky direction for depth
    this.fillLight = new THREE.DirectionalLight('#7ea1c9', 0.55);
    this.fillLight.position.set(60, 45, -70);
    this.scene.add(this.fillLight);

    this.scene.fog = new THREE.FogExp2('#c89b72', this.perf.profile.fogDensity);
  }

  updateShadowSettings() {
    const p = this.perf.profile;
    this.sunLight.castShadow = p.shadowsEnabled;
    if (this.sunLight.shadow.mapSize.x !== p.shadowMapSize) {
      this.sunLight.shadow.mapSize.set(p.shadowMapSize, p.shadowMapSize);
      if (this.sunLight.shadow.map) {
        this.sunLight.shadow.map.dispose();
        this.sunLight.shadow.map = null;
      }
    }
    if (this.scene.fog) {
      this.scene.fog.density = p.fogDensity;
    }
  }

  _buildTerrainAndRoads() {
    const size = 480;
    const segs = 128;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const col = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = this.getHeight(x, z);
      pos.setY(i, y);

      // Rich natural Deccan terrain blending (avoid monochrome orange!)
      if (y > 9) {
        col.set('#6d645a'); // weathered granite hill rock
      } else if (y > 3.2) {
        col.set('#7a7056'); // dry scrub upland
      } else if (Math.abs(x) < 9 && z > 20 && z < 100) {
        col.set('#b89a72'); // warm packed approach road
      } else {
        const patch = Math.sin(x * 0.08) * Math.cos(z * 0.08);
        col.set(patch > 0.15 ? '#6c7c4e' : '#968262');
      }
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const terrainMat = this.texLib.scaled('terrain', 34, 34);
    terrainMat.vertexColors = true;
    const terrain = new THREE.Mesh(geo, terrainMat);
    terrain.receiveShadow = true;
    this.scene.add(terrain);

    // Sculpted connecting dirt/flagstone roads
    const addRoadStrip = (x1, z1, x2, z2, width) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const roadGeo = new THREE.PlaneGeometry(width, len, 4, 20);
      roadGeo.rotateX(-Math.PI / 2);
      const road = new THREE.Mesh(roadGeo, this.texLib.scaled('road', 2, Math.max(4, Math.round(len / 8))));
      road.position.set((x1 + x2) / 2, 0.05, (z1 + z2) / 2);
      road.rotation.y = Math.atan2(x2 - x1, z2 - z1);
      road.receiveShadow = true;
      this.scene.add(road);
    };

    // Main ceremonial road: Village -> Thousand Pillar Temple entrance
    addRoadStrip(0, 98, 0, 50, 9.2);
    // Eastern route: Temple courtyard -> Warangal Fort
    addRoadStrip(48, 4, 78, -28, 6.2);
    // Western route: Temple courtyard -> Ramappa Temple
    addRoadStrip(-48, 0, -82, -52, 6.0);
  }

  _buildLandmarks() {
    const addCollider = (c) => this.colliders.push(c);
    const addInteractable = (it) => this.interactables.push(it);
    const registerWater = (w) => this.animatedWater.push(w);
    const registerLamp = (pos) => this.lampPositions.push(pos);

    const temple = buildThousandPillarTemple(this.texLib, addCollider, addInteractable, registerWater, registerLamp);
    this.scene.add(temple.group);
    this.sunShafts = temple.sunShafts;
    this.shaftMat = temple.shaftMat;
    this.bellPivot = temple.bellPivot;
    this.incenseWisps = temple.incenseWisps || [];

    this.scene.add(buildVillage(this.texLib, addCollider, addInteractable, registerWater, registerLamp));
    this.scene.add(buildWarangalFort(this.texLib, addCollider, addInteractable, registerLamp));
    this.scene.add(buildRamappaTemple(this.texLib, addCollider, addInteractable, registerWater));
    this.scene.add(buildAdditionalLandmarks(this.texLib, addCollider, addInteractable, registerWater));

    // Royal fluttering saffron/crimson Kakatiya pennant banners along temple road & fort
    const bannerSpots = [
      [-10.2, 54.5], [10.2, 54.5], [-6.8, 44.0], [6.8, 44.0],
      [82, -26], [102, -26]
    ];
    const poleMat = this.texLib.materials.wood;
    const penMatA = this.texLib.materials.clothCrimson.clone();
    penMatA.side = THREE.DoubleSide;
    const penMatB = this.texLib.materials.clothSaffron.clone();
    penMatB.side = THREE.DoubleSide;
    bannerSpots.forEach(([bx, bz], i) => {
      const bg = new THREE.Group();
      bg.position.set(bx, 0, bz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 5.4, 6), poleMat);
      pole.position.y = 2.7;
      pole.castShadow = true;
      bg.add(pole);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.35, 6), this.texLib.materials.brassLamp);
      finial.position.y = 5.55;
      bg.add(finial);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.72), i % 2 === 0 ? penMatA : penMatB);
      flag.position.set(0.78, 4.95, 0);
      bg.add(flag);
      this.scene.add(bg);
      this.banners.push({ flag, phase: i * 1.4 });
    });

    // Soaring Deccan kites/eagles circling peacefully high above the monuments
    const birdMat = new THREE.MeshBasicMaterial({ color: '#1b1410', side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const bird = new THREE.Group();
      const wingL = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.36), birdMat);
      wingL.position.x = -0.68;
      wingL.rotation.x = Math.PI / 2;
      const wingR = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.36), birdMat);
      wingR.position.x = 0.68;
      wingR.rotation.x = Math.PI / 2;
      bird.add(wingL, wingR);
      this.scene.add(bird);
      this.birds.push({
        group: bird, wingL, wingR,
        cx: i < 4 ? 0 : 92,
        cz: i < 4 ? 0 : -48,
        r: 22 + (i % 4) * 11,
        y: 26 + (i % 3) * 5,
        speed: 0.14 + (i % 3) * 0.04,
        phase: i * 1.3
      });
    }

    this.foliageGroup = buildFoliageAndRocks(
      this.texLib,
      (x, z) => this.getHeight(x, z),
      (x, z, p) => this.isClearZone(x, z, p),
      this.perf.profile,
      addCollider
    );
    this.scene.add(this.foliageGroup);

    // Pooled dynamic warm point lights (2 nearest lamps keeps WebGL2 HLSL shader compile fast!)
    const maxLamps = 2;
    for (let i = 0; i < maxLamps; i++) {
      const l = new THREE.PointLight('#ffaa48', 12, 20, 1.7);
      this.scene.add(l);
      this.lampLights.push(l);
    }
  }

  _buildAmbientDust() {
    const count = this.perf.profile.dustCount;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 68;
      positions[i * 3 + 1] = 0.8 + Math.random() * 6.5;
      positions[i * 3 + 2] = -18 + Math.random() * 68;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#ffe0a3',
      size: 0.14,
      transparent: true,
      opacity: 0.52,
      depthWrite: false
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.dustPoints);
  }

  applyTimePreset(id) {
    const p = TIME_PRESETS[id] || TIME_PRESETS.golden;
    this.timePresetId = p.id;
    this.currentPreset = p;

    this.skyUniforms.uTopColor.value.set(p.zenith);
    this.skyUniforms.uHorizonColor.value.set(p.horizon);
    this.skyUniforms.uSunDir.value.copy(p.sunDir);
    this.skyUniforms.uSunColor.value.set(p.sunColor);

    this.sunLight.color.set(p.sunColor);
    this.sunLight.intensity = p.sunIntensity;
    this.hemiLight.color.set(p.hemiSky);
    this.hemiLight.groundColor.set(p.hemiGround);
    this.hemiLight.intensity = p.hemiIntensity;
    this.scene.fog.color.set(p.fogColor);
    this.renderer.toneMappingExposure = p.exposure;

    if (this.shaftMat) {
      this.shaftMat.opacity = p.shaftOpacity;
      this.shaftMat.color.set(p.sunColor);
    }

    // Regenerate subtle IBL environment map directly from the sky dome!
    const envScene = new THREE.Scene();
    const envSky = new THREE.Mesh(new THREE.SphereGeometry(20, 8, 6), this.skyMesh.material);
    envScene.add(envSky);
    if (this._envTarget) this._envTarget.dispose();
    this._envTarget = this.pmrem.fromScene(envScene, 0.04);
    this.scene.environment = this._envTarget.texture;
    envSky.geometry.dispose();
  }

  getRegionAt(x, z) {
    for (const r of REGIONS) {
      if (Math.hypot(x - r.x, z - r.z) < r.r) return r;
    }
    return { id: 'deccan', name: 'DECCAN PLATEAU', te: 'దక్కన్ పీఠభూమి' };
  }

  isOnStone(x, z) {
    if (Math.abs(x) < 49 && z > -34 && z < 52) return true; // Thousand Pillar Temple
    if (Math.hypot(x - 92, z + 48) < 28) return true; // Warangal Fort court
    if (Math.hypot(x + 92, z + 68) < 16) return true; // Ramappa jagati
    return false;
  }

  /** Returns walkable ground height (terrain or temple plinth/ramps) at (x, z). */
  getFloorHeight(x, z, currentY = 0) {
    let h = this.getHeight(x, z);
    for (let i = 0; i < this.colliders.length; i++) {
      const c = this.colliders[i];
      if (c.kind === 'ramp') {
        if (x >= c.minX && x <= c.maxX && z >= c.minZ && z <= c.maxZ) {
          const t = c.axis === 'x'
            ? (x - c.startX) / (c.endX - c.startX)
            : (z - c.startZ) / (c.endZ - c.startZ);
          const ry = c.startY + Math.max(0, Math.min(1, t)) * (c.endY - c.startY);
          if (ry > h && ry <= currentY + 1.2) h = ry;
        }
      } else if (c.kind === 'floor') {
        if (x >= c.minX && x <= c.maxX && z >= c.minZ && z <= c.maxZ) {
          if (c.topY > h && c.topY <= currentY + 0.95) h = c.topY;
        }
      }
    }
    return h;
  }

  /** Push entity circle out of solid walls & pillars cleanly. */
  resolveHorizontalCollision(pos, radius = 0.45) {
    const entityY = pos.y;
    for (let i = 0; i < this.colliders.length; i++) {
      const c = this.colliders[i];
      if (c.kind === 'floor' || c.kind === 'ramp') continue;
      if (entityY > c.topY - 0.1) continue;

      if (c.kind === 'cylinder') {
        const dx = pos.x - c.x;
        const dz = pos.z - c.z;
        const dist = Math.hypot(dx, dz);
        const minDist = c.r + radius;
        if (dist < minDist && dist > 0.0001) {
          const push = minDist - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        }
      } else if (c.kind === 'solid') {
        const cx = Math.max(c.minX, Math.min(pos.x, c.maxX));
        const cz = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
        const dx = pos.x - cx;
        const dz = pos.z - cz;
        const dist = Math.hypot(dx, dz);
        if (dist < radius && dist > 0.0001) {
          const push = radius - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        }
      }
    }
    // World boundary clamp
    const bound = 165;
    pos.x = Math.max(-bound, Math.min(bound, pos.x));
    pos.z = Math.max(-bound, Math.min(bound, pos.z));
  }

  isSolidAt(x, y, z, pad = 0.15) {
    for (let i = 0; i < this.colliders.length; i++) {
      const c = this.colliders[i];
      if (c.kind === 'floor' || c.kind === 'ramp') continue;
      if (y > c.topY - 0.1) continue;
      if (c.kind === 'cylinder') {
        if (Math.hypot(x - c.x, z - c.z) < c.r + pad) return true;
      } else if (c.kind === 'solid') {
        if (x >= c.minX - pad && x <= c.maxX + pad && z >= c.minZ - pad && z <= c.maxZ + pad) return true;
      }
    }
    return false;
  }

  update(dt, time, focusPos, cameraPos = null) {
    this.skyUniforms.uTime.value = time;

    // Keep sky dome centered on camera so horizon never shifts unnaturally
    if (cameraPos && this.skyMesh) {
      this.skyMesh.position.copy(cameraPos);
    }

    // Snap directional shadow frustum to world-space texel grid (eliminates shadow swimming!)
    const p = this.currentPreset;
    const frustumWorldWidth = 184; // s=92 * 2
    const texelSize = frustumWorldWidth / this.perf.profile.shadowMapSize;
    const snapX = Math.round(focusPos.x / texelSize) * texelSize;
    const snapZ = Math.round(focusPos.z / texelSize) * texelSize;
    this.sunLight.position.set(
      snapX + p.sunDir.x * 120,
      p.sunDir.y * 120,
      snapZ + p.sunDir.z * 120
    );
    this.sunLight.target.position.set(snapX, 0, snapZ);

    // Orient volumetric god-ray cones dynamically toward current sun direction
    if (this.sunShafts && this.sunShafts.length > 0) {
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.sunDir);
      this.sunShafts.forEach((cone) => cone.quaternion.copy(q));
    }

    // Animate water normal flow
    if (this.texLib.textures.waterNormalTex) {
      this.texLib.textures.waterNormalTex.offset.x = (time * 0.028) % 1;
      this.texLib.textures.waterNormalTex.offset.y = (time * 0.019) % 1;
    }

    // Hanging temple bell sway + damped energetic ring impulse!
    if (this.bellPivot) {
      if (this.bellRingEnergy > 0.001) {
        this.bellRingEnergy = Math.max(0, this.bellRingEnergy - dt * 0.42);
      }
      const swingAmp = 0.045 + this.bellRingEnergy * 0.42;
      this.bellPivot.rotation.z = Math.sin(time * (1.15 + this.bellRingEnergy * 4.5)) * swingAmp;
      this.bellPivot.rotation.x = Math.cos(time * 0.78) * 0.02;
    }

    // Softly rising sacred incense wisps inside Shiva portico
    if (this.incenseWisps.length > 0) {
      this.incenseWisps.forEach((w) => {
        const cycle = (time * 0.32 + w.userData.phase) % 1;
        w.position.y = w.userData.baseY + cycle * 2.8;
        const s = 0.7 + cycle * 1.15;
        w.scale.setScalar(s);
      });
    }

    // Fluttering Kakatiya royal banners
    this.banners.forEach((b) => {
      b.flag.rotation.y = Math.sin(time * 3.8 + b.phase) * 0.24;
      b.flag.rotation.z = Math.cos(time * 2.5 + b.phase) * 0.06;
    });

    // Soaring eagles circling above Hanamkonda & Orugallu
    this.birds.forEach((b) => {
      const ang = time * b.speed + b.phase;
      b.group.position.set(
        b.cx + Math.cos(ang) * b.r,
        b.y + Math.sin(ang * 2) * 1.2,
        b.cz + Math.sin(ang) * b.r
      );
      b.group.rotation.y = -ang;
      const flap = Math.sin(time * 4.5 + b.phase * 2) * 0.28;
      b.wingL.rotation.z = flap;
      b.wingR.rotation.z = -flap;
    });

    // Float subtle sunlit dust motes
    if (this.dustPoints) {
      this.dustPoints.position.y = Math.sin(time * 0.35) * 0.25;
      this.dustPoints.rotation.y = time * 0.012;
    }

    // Move pooled flickering warm lights to the 2 lamps nearest the player
    if (this.lampPositions.length > 0) {
      const sorted = this.lampPositions
        .map((lp) => ({ lp, d: lp.distanceToSquared(focusPos) }))
        .sort((a, b) => a.d - b.d);
      const flick = 1 + 0.08 * Math.sin(time * 9.5) + 0.05 * Math.sin(time * 19.2);
      this.lampLights.forEach((light, idx) => {
        const entry = sorted[idx];
        if (!entry) {
          light.intensity = 0;
          return;
        }
        light.position.copy(entry.lp);
        light.intensity = p.lampIntensity * (idx % 2 === 0 ? flick : 2 - flick);
      });
    }
  }
}
