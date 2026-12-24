import * as THREE from 'three';

/**
 * Builds an authentically proportioned reconstruction of the
 * Thousand Pillar Temple (Rudresvara Temple, Hanamkonda, c. 1163 CE).
 *
 * Historical features represented:
 * - Raised stone adhishthana platform (~1.15m) with molded courses & carved relief friezes
 * - Trikuta (triple-shrine) plan around a central open Ranga Mandapam:
 *     North (-Z): Main Shiva (Rudresvara) garbhagriha (facing South toward Nandi)
 *     West (-X):  Vishnu (Vasudeva) shrine
 *     East (+X):  Surya shrine
 * - Unobstructed sightline from the detached monolithic Nandi Pavilion into the Shiva sanctum
 * - 4 distinct lathe-turned Kakatiya dolerite & granite pillar designs (never plain cylinders)
 * - Perforated jali stone screens, corbeled concentric lotus ceiling, stone beams & brackets
 * - Detached black dolerite monolithic Nandi with carved bell garland and pavilion
 * - Courtyard flagstone enclosure, stepped pushkarini tank, inscription stele, brass deepams
 * - Soft volumetric sunlight shafts piercing the open mandapa
 */
export function buildThousandPillarTemple(texLib, addCollider, addInteractable, registerAnimatedWater, registerLamp) {
  const group = new THREE.Group();
  group.name = 'ThousandPillarTemple';
  const M = texLib.materials;

  const granWall = texLib.scaled('granite', 3, 1.5);
  const granPlinth = texLib.scaled('darkGranite', 4, 1);
  const granFloor = texLib.scaled('flagstone', 8, 8);
  const courtFloor = texLib.scaled('flagstone', 18, 18);
  const reliefLong = texLib.scaled('relief', 6, 1);
  const reliefShort = texLib.scaled('relief', 2, 1);

  const PLINTH_H = 1.15;
  const PILLAR_H = 4.15;
  const BEAM_Y = PLINTH_H + PILLAR_H;
  const ROOF_Y = BEAM_Y + 0.55;

  // --- Helper: Add solid box with optional collider ---
  const addBox = (w, h, d, mat, x, y, z, collide = false, parent = group, castShadow = true, receiveShadow = true) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    parent.add(mesh);
    if (collide) {
      addCollider({
        minX: x - w / 2,
        maxX: x + w / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
        topY: y + h / 2,
        kind: 'solid'
      });
    }
    return mesh;
  };

  // --- 4 Distinct Kakatiya Lathe-Turned Pillar Designs ---
  const createPillarType = (variant) => {
    const g = new THREE.Group();
    const isDolerite = variant === 0 || variant === 2;
    const shaftMat = isDolerite ? M.dolerite : M.graniteWarm;
    const baseMat = M.darkGranite;
    const capMat = isDolerite ? M.dolerite : M.relief;

    // Stepped molded square plinth base (pitha)
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.92), baseMat);
    b1.position.y = 0.11;
    b1.castShadow = true;
    b1.receiveShadow = true;
    g.add(b1);

    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.38, 0.76), variant % 2 === 0 ? M.doleriteMatte : M.granite);
    b2.position.y = 0.41;
    b2.castShadow = true;
    b2.receiveShadow = true;
    g.add(b2);

    // Carved miniature relief square band on middle pedestal
    const bBand = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.16, 0.8), reliefShort);
    bBand.position.y = 0.62;
    bBand.castShadow = true;
    g.add(bBand);

    // Lathe-turned Kakatiya shaft profiles (4 distinct historic silhouettes)
    let pts;
    if (variant === 0) {
      // Type A: Iconic Ranga Mandapam mirror-polished double-bell dolerite pillar
      pts = [
        [0.32, 0.70], [0.35, 0.82], [0.22, 0.94], [0.34, 1.12],
        [0.34, 1.48], [0.24, 1.62], [0.29, 1.72], [0.21, 1.84],
        [0.33, 2.08], [0.33, 2.42], [0.20, 2.62], [0.28, 2.74],
        [0.19, 2.90], [0.32, 3.08], [0.36, 3.24], [0.24, 3.38],
        [0.42, 3.55], [0.44, 3.68], [0.30, 3.74]
      ];
    } else if (variant === 1) {
      // Type B: Octagonal-transition granite colonnade pillar with square mid-die
      pts = [
        [0.30, 0.70], [0.32, 0.88], [0.24, 1.00], [0.30, 1.25],
        [0.29, 1.65], [0.22, 1.80], [0.30, 1.98], [0.30, 2.55],
        [0.21, 2.72], [0.34, 2.94], [0.38, 3.16], [0.25, 3.34],
        [0.40, 3.56], [0.42, 3.68], [0.29, 3.74]
      ];
    } else if (variant === 2) {
      // Type C: Fluted/ringed lotus-calyx dolerite shrine pillar
      pts = [
        [0.31, 0.70], [0.34, 0.86], [0.21, 1.02], [0.33, 1.22],
        [0.21, 1.42], [0.32, 1.66], [0.23, 1.92], [0.33, 2.24],
        [0.21, 2.48], [0.33, 2.74], [0.23, 2.98], [0.37, 3.24],
        [0.25, 3.40], [0.41, 3.58], [0.43, 3.69], [0.30, 3.74]
      ];
    } else {
      // Type D: Engaged porch / outer pavilion carved granite pillar
      pts = [
        [0.29, 0.70], [0.31, 0.90], [0.25, 1.05], [0.27, 1.45],
        [0.33, 1.75], [0.25, 2.00], [0.28, 2.48], [0.35, 2.86],
        [0.23, 3.12], [0.38, 3.40], [0.40, 3.66], [0.28, 3.74]
      ];
    }

    const lathePts = pts.map(([r, y]) => new THREE.Vector2(r, y));
    const latheSegs = variant === 1 ? 8 : 16;
    const shaft = new THREE.Mesh(new THREE.LatheGeometry(lathePts, latheSegs), shaftMat);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    g.add(shaft);

    // Mid-shaft square carved block (characteristic of Kakatiya pillars)
    if (variant === 0 || variant === 1) {
      const mid = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.62), M.doleriteMatte);
      mid.position.y = variant === 0 ? 2.22 : 2.24;
      mid.castShadow = true;
      mid.receiveShadow = true;
      g.add(mid);
    }

    // Capital abacus (phalaka)
    const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 0.86), capMat);
    abacus.position.y = 3.82;
    abacus.castShadow = true;
    abacus.receiveShadow = true;
    g.add(abacus);

    // Four-way carved pushpapotika (lotus-drop corbel bracket)
    const brMat = isDolerite ? M.dolerite : M.graniteWarm;
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group();
      arm.rotation.y = (i * Math.PI) / 2;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.62), brMat);
      beam.position.set(0, 3.98, 0.36);
      beam.castShadow = true;
      arm.add(beam);
      // Curved lotus pendant tip
      const drop = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 8), M.relief);
      drop.position.set(0, 3.79, 0.58);
      drop.rotation.x = Math.PI;
      arm.add(drop);
      g.add(arm);
    }

    const capTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.56), baseMat);
    capTop.position.y = 4.06;
    g.add(capTop);

    return g;
  };

  const pillarPrototypes = [0, 1, 2, 3].map(createPillarType);
  const placePillar = (variant, x, z, yBase = PLINTH_H, scaleH = 1, rotY = 0, collide = true) => {
    const p = pillarPrototypes[variant].clone();
    p.position.set(x, yBase, z);
    p.scale.set(1, scaleH, 1);
    p.rotation.y = rotY;
    group.add(p);
    if (collide) {
      addCollider({
        x,
        z,
        r: 0.52,
        topY: yBase + PILLAR_H * scaleH,
        kind: 'cylinder'
      });
    }
    return p;
  };

  // --- 1. Outer Temple Courtyard & Low Prakara Compound Wall ---
  const court = new THREE.Mesh(new THREE.PlaneGeometry(108, 96), courtFloor);
  court.rotation.x = -Math.PI / 2;
  court.position.set(0, 0.02, 8);
  court.receiveShadow = true;
  group.add(court);

  // Subtle carved border curbs marking sacred courtyard perimeter
  const wallH = 1.6;
  const wallMat = texLib.scaled('granite', 10, 0.6);
  // North, West, East low perimeter walls with wide East/West road gateways + South entrance gap
  addBox(98, wallH, 1.3, wallMat, 0, wallH / 2, -34, true);
  // West wall split for Ramappa road gap around z = 0
  addBox(1.3, wallH, 29, wallMat, -49, wallH / 2, -19.5, true);
  addBox(1.3, wallH, 45, wallMat, -49, wallH / 2, 29.5, true);
  // East wall split for Warangal Fort road gap around z = 4
  addBox(1.3, wallH, 33, wallMat, 49, wallH / 2, -17.5, true);
  addBox(1.3, wallH, 41, wallMat, 49, wallH / 2, 31.5, true);
  // South wall split for Village road gap
  addBox(36, wallH, 1.3, wallMat, -31, wallH / 2, 52, true);
  addBox(36, wallH, 1.3, wallMat, 31, wallH / 2, 52, true);
  // Coping stones on perimeter wall segments
  addBox(98.4, 0.25, 1.6, M.darkGranite, 0, wallH + 0.12, -34, false);
  addBox(1.6, 0.25, 29.4, M.darkGranite, -49, wallH + 0.12, -19.5, false);
  addBox(1.6, 0.25, 45.4, M.darkGranite, -49, wallH + 0.12, 29.5, false);
  addBox(1.6, 0.25, 33.4, M.darkGranite, 49, wallH + 0.12, -17.5, false);
  addBox(1.6, 0.25, 41.4, M.darkGranite, 49, wallH + 0.12, 31.5, false);
  addBox(36.4, 0.25, 1.6, M.darkGranite, -31, wallH + 0.12, 52, false);
  addBox(36.4, 0.25, 1.6, M.darkGranite, 31, wallH + 0.12, 52, false);

  // Subtle stone gateposts flanking East & West road exits
  [[-49, -5], [-49, 7], [49, -1], [49, 11]].forEach(([gx, gz]) => {
    addBox(1.9, 2.8, 1.9, granPlinth, gx, 1.4, gz, true);
    addBox(2.2, 0.3, 2.2, reliefShort, gx, 2.9, gz, false);
  });

  // Courtyard South Entrance Stone Pylons (with carved lotus finials)
  [-11.8, 11.8].forEach((px) => {
    addBox(2.2, 3.6, 2.2, granPlinth, px, 1.8, 52, true);
    addBox(2.5, 0.35, 2.5, reliefShort, px, 3.7, 52, false);
    const fin = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0.85, 0), new THREE.Vector2(0.65, 0.35),
      new THREE.Vector2(0.8, 0.55), new THREE.Vector2(0.32, 0.9),
      new THREE.Vector2(0.08, 1.25)
    ], 12), M.sandstoneGold);
    fin.position.set(px, 3.88, 52);
    fin.castShadow = true;
    group.add(fin);
    registerLamp(new THREE.Vector3(px, 2.65, 53.3));
  });

  // --- 2. Raised Molded Adhishthana Platform (Trikuta cruciform-stepped footprint) ---
  // Central base + offset projections (ratha offsets typical of Kakatiya temples)
  const addPlinthSection = (w, d, x, z) => {
    // Lowest wide base footing (upapitha)
    addBox(w + 1.4, 0.32, d + 1.4, granPlinth, x, 0.16, z, false);
    // Molded dark recess
    addBox(w + 0.8, 0.24, d + 0.8, M.darkGranite, x, 0.44, z, false);
    // Carved elephant/lotus frieze band
    addBox(w + 0.95, 0.32, d + 0.95, reliefLong, x, 0.72, z, false);
    // Upper cornice slab (kapota)
    addBox(w + 0.4, 0.27, d + 0.4, granFloor, x, PLINTH_H - 0.135, z, false);
  };

  addPlinthSection(31, 25, 0, -2); // Main hall + side shrines base
  addPlinthSection(15, 11, 0, -17); // North Shiva sanctuary projection
  addPlinthSection(11, 13, -18, -2); // West Vishnu sanctuary projection
  addPlinthSection(11, 13, 18, -2); // East Surya sanctuary projection
  addPlinthSection(12, 6, 0, 12); // South entrance portico

  // Authentic rotated Kakatiya stellate (star-shaped) plinth accent rim courses
  const starRim1 = new THREE.Mesh(new THREE.BoxGeometry(27.5, 0.28, 27.5), M.relief);
  starRim1.position.set(0, 0.14, -2);
  starRim1.rotation.y = Math.PI / 4;
  starRim1.receiveShadow = true;
  group.add(starRim1);
  const starRim2 = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.24, 25.2), M.darkGranite);
  starRim2.position.set(0, 0.34, -2);
  starRim2.rotation.y = Math.PI / 8;
  starRim2.receiveShadow = true;
  group.add(starRim2);

  // Register walkable raised platform height zone
  addCollider({ minX: -23.5, maxX: 23.5, minZ: -8.5, maxZ: 10.5, topY: PLINTH_H, kind: 'floor' });
  addCollider({ minX: -7.5, maxX: 7.5, minZ: -22.5, maxZ: -8.0, topY: PLINTH_H, kind: 'floor' });
  addCollider({ minX: -6.2, maxX: 6.2, minZ: 10.0, maxZ: 15.2, topY: PLINTH_H, kind: 'floor' });

  // Grand Stone Entrance Staircase (South) with curved yali balustrades
  for (let i = 0; i < 6; i++) {
    const sy = ((i + 1) / 6) * PLINTH_H;
    const sz = 18.2 - i * 0.56;
    const sw = 7.4 - i * 0.18;
    addBox(sw, sy, 0.62, M.darkGranite, 0, sy / 2, sz, false);
  }
  addCollider({ minX: -3.7, maxX: 3.7, minZ: 14.8, maxZ: 18.8, topY: PLINTH_H, kind: 'ramp', startZ: 18.8, endZ: 14.8, startY: 0, endY: PLINTH_H });

  // Sculpted stone balustrades flanking the South steps (tall scroll at TOP z=14.9, tapering to bottom z=18.7)
  [-4.1, 4.1].forEach((bx) => {
    const balShape = new THREE.Shape();
    balShape.moveTo(0, 0);
    balShape.lineTo(3.8, 0);
    balShape.lineTo(3.8, 1.55);
    balShape.lineTo(2.4, 1.35);
    balShape.quadraticCurveTo(1.4, 0.8, 0, 0.55);
    balShape.closePath();
    const balGeo = new THREE.ExtrudeGeometry(balShape, { depth: 0.48, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
    const bal = new THREE.Mesh(balGeo, M.doleriteMatte);
    bal.rotation.y = Math.PI / 2;
    bal.position.set(bx - 0.24, 0.05, 18.7);
    bal.castShadow = true;
    bal.receiveShadow = true;
    group.add(bal);
  });

  // Side stepped access (West & East small stairways with walkable Z-ramps)
  [-16.2, 16.2].forEach((sx) => {
    for (let i = 0; i < 5; i++) {
      const sy = ((i + 1) / 5) * PLINTH_H;
      const sz = 12.6 - i * 0.55;
      addBox(3.4, sy, 0.6, M.darkGranite, sx, sy / 2, sz, false);
    }
    addCollider({
      minX: sx - 1.75, maxX: sx + 1.75,
      minZ: 10.0, maxZ: 13.0,
      topY: PLINTH_H, kind: 'ramp',
      axis: 'z', startZ: 13.0, endZ: 10.0, startY: 0, endY: PLINTH_H
    });
  });

  // --- 3. Dense Kakatiya Colonnade inside the Ranga Mandapam (4 pillar styles!) ---
  // Note: Central axis X = [-2.5..+2.5] kept wide open for unobstructed sightline to Shiva Lingam!
  const xCoords = [-12.6, -8.4, -4.2, 4.2, 8.4, 12.6];
  const zCoords = [-9.8, -5.8, -1.8, 2.2, 6.2, 9.6];

  zCoords.forEach((z, zi) => {
    xCoords.forEach((x, xi) => {
      // Skip corners outside shrine junctions for dramatic open recesses
      if ((zi === 0 && (xi === 0 || xi === 5)) || (zi === 5 && (xi === 0 || xi === 5))) return;
      // Central 4 inner ring pillars around the Navaranga/Ranga Mandapam use polished black dolerite Type A
      const isCentralRing = Math.abs(x) === 4.2 && (z === -5.8 || z === -1.8 || z === 2.2);
      const isInnerFluted = Math.abs(x) === 8.4 && (z === -5.8 || z === -1.8 || z === 2.2);
      const variant = isCentralRing ? 0 : isInnerFluted ? 2 : (xi + zi) % 2 === 0 ? 1 : 3;
      placePillar(variant, x, z, PLINTH_H, 1, ((xi + zi) % 4) * (Math.PI / 2), true);
    });
  });

  // Portico front pillars (South entrance framing)
  [-4.2, -1.9, 1.9, 4.2].forEach((x, i) => {
    if (i === 1 || i === 2) {
      // Keep central doorway extra grand (widened)
      placePillar(0, x > 0 ? 2.8 : -2.8, 13.4, PLINTH_H, 1, 0, true);
    } else {
      placePillar(3, x * 1.15, 13.4, PLINTH_H, 1, 0, true);
    }
  });

  // --- 4. Low Parapet Seat-backs (Kakasanas) & Perforated Jali Screens ---
  // Kakasana low balustrade along South outer gallery
  [[-9.5, 9.6], [9.5, 9.6], [-13.2, 6.2], [13.2, 6.2]].forEach(([x, z], i) => {
    const isEW = i < 2;
    addBox(isEW ? 6.4 : 0.65, 1.05, isEW ? 0.65 : 6.4, reliefShort, x, PLINTH_H + 0.52, z, true);
  });

  // Perforated stone Jali screens flanking the shrines (casting delicate sun patterns!)
  const jaliSpots = [
    [-6.3, -9.8, 0], [6.3, -9.8, 0],
    [-12.6, -7.8, Math.PI / 2], [12.6, -7.8, Math.PI / 2]
  ];
  jaliSpots.forEach(([x, z, ry]) => {
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.2), M.jali);
    screen.position.set(x, PLINTH_H + 2.1, z);
    screen.rotation.y = ry;
    screen.castShadow = true;
    screen.receiveShadow = true;
    group.add(screen);
  });

  // --- 5. Horizontal Stone Lintels, Coffered Ceiling & Corbeled Central Lotus Dome ---
  // East-West beams
  zCoords.forEach((z) => {
    addBox(27.0, 0.52, 0.72, M.darkGranite, 0, BEAM_Y + 0.26, z, false);
  });
  // North-South beams
  xCoords.forEach((x) => {
    addBox(0.72, 0.52, 20.6, M.darkGranite, x, BEAM_Y + 0.26, -0.2, false);
  });

  // Flat ceiling slabs with carved open skylight oculus feeling around perimeter
  addBox(29.0, 0.34, 22.8, granWall, 0, ROOF_Y + 0.17, -0.2, false);
  // Roof parapet with stepped Kakatiya cornice (kapota) & miniature merlons
  addBox(30.4, 0.42, 24.0, reliefLong, 0, ROOF_Y + 0.55, -0.2, false);
  addBox(30.9, 0.24, 24.5, M.darkGranite, 0, ROOF_Y + 0.85, -0.2, false);
  // South portico sloped overhang canopy (curved Kakatiya Kapota eave with Kudu horseshoe dormer arches!)
  addBox(12.2, 0.38, 6.2, granWall, 0, ROOF_Y + 0.12, 12.6, false);
  const eaveShape = new THREE.Shape();
  eaveShape.moveTo(0, 0);
  eaveShape.quadraticCurveTo(0.85, -0.05, 1.45, -0.62);
  eaveShape.lineTo(1.22, -0.78);
  eaveShape.quadraticCurveTo(0.65, -0.32, 0, -0.26);
  eaveShape.closePath();
  const curvedEaveGeo = new THREE.ExtrudeGeometry(eaveShape, { depth: 13.4, bevelEnabled: false });
  const curvedEave = new THREE.Mesh(curvedEaveGeo, M.darkGranite);
  curvedEave.rotation.y = -Math.PI / 2;
  curvedEave.position.set(6.7, ROOF_Y + 0.15, 15.6);
  curvedEave.castShadow = true;
  group.add(curvedEave);

  // Carved Kudu horseshoe dormer bosses repeating across the temple roof parapet
  for (let k = -10; k <= 10; k += 4) {
    const kudu = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.12, 6, 12, Math.PI), M.sandstoneGold);
    kudu.position.set(k, ROOF_Y + 0.62, 11.9);
    group.add(kudu);
    const kuduS = kudu.clone();
    kuduS.position.set(k * 0.55, ROOF_Y + 0.25, 15.72);
    group.add(kuduS);
  }

  // Environmental storytelling: weathered ancient fallen stone blocks, mossy rubble & brass incense braziers!
  const rubbleSpots = [
    [-22, 34, 0.4], [-24, 31, 1.2], [22, 38, 0.8], [-34, 18, 2.1], [32, -8, 0.6], [-28, -14, 1.5]
  ];
  rubbleSpots.forEach(([rx, rz, rot]) => {
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.52, 0.82), M.graniteWarm);
    block.position.set(rx, 0.24, rz);
    block.rotation.y = rot;
    block.castShadow = true;
    block.receiveShadow = true;
    group.add(block);
  });
  // Carved ancient stepping slab walkway leading straight from south gate to Nandi Pavilion & steps
  for (let s = 0; s < 10; s++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(4.4 + (s % 2) * 0.4, 0.06, 1.45), M.darkGranite);
    slab.position.set((s % 2 === 0 ? -0.08 : 0.08), 0.04, 50 - s * 1.9);
    slab.receiveShadow = true;
    group.add(slab);
  }
  // Sacred Tulsi Vrindavan planter pedestal flanking the courtyard entrance
  const tulsiBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 1.4), M.relief);
  tulsiBase.position.set(-12.5, 0.52, 39.5);
  tulsiBase.castShadow = true;
  group.add(tulsiBase);
  const tulsiCap = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.18, 1.65), M.darkGranite);
  tulsiCap.position.set(-12.5, 1.12, 39.5);
  group.add(tulsiCap);
  const tulsiPlant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), M.foliage);
  tulsiPlant.position.set(-12.5, 1.48, 39.5);
  group.add(tulsiPlant);

  // Dark weathered AO grime skirt anchoring the raised platform naturally to the courtyard stone
  const grimeSkirt = new THREE.Mesh(
    new THREE.RingGeometry(18.5, 22.8, 32),
    new THREE.MeshBasicMaterial({ color: '#0c0906', transparent: true, opacity: 0.24, depthWrite: false })
  );
  grimeSkirt.rotation.x = -Math.PI / 2;
  grimeSkirt.position.set(0, 0.035, -2);
  group.add(grimeSkirt);

  // Corbeled Concentric Lotus Ceiling inside Central Ranga Mandapam (visible when looking up!)
  const domeGroup = new THREE.Group();
  domeGroup.position.set(0, BEAM_Y - 0.02, -0.2);
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.4 - i * 0.72, 0.14 - i * 0.015, 8, i % 2 === 0 ? 4 : 8),
      i % 2 === 0 ? M.dolerite : M.relief
    );
    ring.rotation.x = Math.PI / 2;
    ring.rotation.z = i * (Math.PI / 8);
    ring.position.y = i * 0.14;
    domeGroup.add(ring);
  }
  const lotusDrop = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.05, -0.45),
    new THREE.Vector2(0.28, -0.22),
    new THREE.Vector2(0.55, 0.0),
    new THREE.Vector2(0.75, 0.18)
  ], 12), M.dolerite);
  lotusDrop.position.y = 0.22;
  domeGroup.add(lotusDrop);
  group.add(domeGroup);

  // --- 6. TRIKUTA SHRINES (Shiva North, Vishnu West, Surya East) ---
  const buildShrineCell = (cx, cz, faceRotY, name, deityType) => {
    const sg = new THREE.Group();
    sg.name = name;
    sg.position.set(cx, PLINTH_H, cz);
    sg.rotation.y = faceRotY;
    group.add(sg);

    // Back & side thick granite masonry walls (leaving front doorway open)
    const wallThick = 1.45;
    const shH = PILLAR_H + 0.8;
    // Back wall
    const back = new THREE.Mesh(new THREE.BoxGeometry(9.6, shH, wallThick), granWall);
    back.position.set(0, shH / 2, -4.1);
    back.castShadow = true;
    back.receiveShadow = true;
    sg.add(back);

    // Left & Right walls
    [-4.1, 4.1].forEach((sx) => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(wallThick, shH, 8.6), granWall);
      side.position.set(sx, shH / 2, -0.1);
      side.castShadow = true;
      side.receiveShadow = true;
      sg.add(side);
      // Decorative exterior niche pilaster projection (carved granite relief)
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.45, shH - 0.8, 2.2), M.relief);
      pil.position.set(sx > 0 ? sx + 0.72 : sx - 0.72, shH / 2, -0.2);
      pil.castShadow = true;
      pil.receiveShadow = true;
      sg.add(pil);
      const pilFrame = new THREE.Mesh(new THREE.BoxGeometry(0.28, shH - 0.3, 2.6), M.sandstoneGold);
      pilFrame.position.set(sx > 0 ? sx + 0.65 : sx - 0.65, shH / 2, -0.2);
      sg.add(pilFrame);
    });

    // Front wall split around wide sanctum doorway (gap = 3.1m wide)
    [-3.1, 3.1].forEach((fx) => {
      const fw = new THREE.Mesh(new THREE.BoxGeometry(3.2, shH, wallThick), granWall);
      fw.position.set(fx, shH / 2, 3.6);
      fw.castShadow = true;
      fw.receiveShadow = true;
      sg.add(fw);
    });
    // Lintel wall above doorway
    const topWall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.4, wallThick), granWall);
    topWall.position.set(0, shH - 0.7, 3.6);
    sg.add(topWall);

    // Ornate Carved Multi-Band Doorframe (Dvara-Shakha) in polished black dolerite
    [-1.58, 1.58].forEach((dx) => {
      const jamb1 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 3.65, 0.55), M.dolerite);
      jamb1.position.set(dx, 1.82, 4.18);
      jamb1.castShadow = true;
      sg.add(jamb1);
      const jamb2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.4, 0.35), reliefShort);
      jamb2.position.set(dx > 0 ? dx + 0.28 : dx - 0.28, 1.7, 4.22);
      sg.add(jamb2);
      // Small carved dvarapala base niche
      const niche = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.35, 0.32), M.doleriteMatte);
      niche.position.set(dx > 0 ? dx + 0.76 : dx - 0.76, 1.0, 4.35);
      sg.add(niche);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.48, 0.68), M.dolerite);
    lintel.position.set(0, 3.68, 4.22);
    lintel.castShadow = true;
    sg.add(lintel);
    const lalatabimba = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.4), M.sandstoneGold);
    lalatabimba.position.set(0, 3.75, 4.46);
    sg.add(lalatabimba);
    // Low sacred stone threshold (chandrasila semi-circle step)
    const thresh = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.16, 16, 1, false, 0, Math.PI), M.dolerite);
    thresh.position.set(0, 0.08, 4.35);
    thresh.rotation.y = Math.PI / 2;
    thresh.receiveShadow = true;
    sg.add(thresh);

    // Stepped Dravida-Vesara Stone Shikhara (pyramidal rising spire) above shrine
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.55, 9.6), M.darkGranite);
    roofSlab.position.set(0, shH + 0.28, -0.2);
    roofSlab.castShadow = true;
    sg.add(roofSlab);

    const tiers = deityType === 'shiva' ? 4 : 3;
    for (let t = 0; t < tiers; t++) {
      const tw = 8.4 - t * 1.65;
      const th = 0.92 - t * 0.08;
      const ty = shH + 0.55 + t * 0.96 + th / 2;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(tw, th, tw * 0.96), t % 2 === 0 ? granWall : reliefShort);
      tier.position.set(0, ty, -0.4);
      tier.castShadow = true;
      tier.receiveShadow = true;
      sg.add(tier);
      const corn = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.45, 0.18, tw * 0.96 + 0.45), M.darkGranite);
      corn.position.set(0, ty + th / 2 + 0.09, -0.4);
      sg.add(corn);
    }
    const topY = shH + 0.55 + tiers * 0.96;
    // Octagonal shikhara cupola & bronze Kalasha finial
    const cupola = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(1.4, 0), new THREE.Vector2(1.65, 0.35),
      new THREE.Vector2(1.3, 0.85), new THREE.Vector2(0.55, 1.25),
      new THREE.Vector2(0.28, 1.4)
    ], 8), M.sandstoneGold);
    cupola.position.set(0, topY, -0.4);
    cupola.castShadow = true;
    sg.add(cupola);

    const kalasha = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0.22, 0), new THREE.Vector2(0.32, 0.25),
      new THREE.Vector2(0.14, 0.5), new THREE.Vector2(0.24, 0.65),
      new THREE.Vector2(0.03, 1.05)
    ], 12), M.bronze);
    kalasha.position.set(0, topY + 1.35, -0.4);
    sg.add(kalasha);

    // Interior sacred pedestal & deity representation
    if (deityType === 'shiva') {
      // Respectful black dolerite Shiva Lingam on molded yoni-pitha pedestal
      const pithaBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 2.1), M.dolerite);
      pithaBase.position.set(0, 0.21, -0.6);
      pithaBase.receiveShadow = true;
      sg.add(pithaBase);

      const pithaMid = new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0.88, 0.42), new THREE.Vector2(0.66, 0.64),
        new THREE.Vector2(0.95, 0.82), new THREE.Vector2(0.82, 0.96),
        new THREE.Vector2(0.45, 0.98)
      ], 20), M.dolerite);
      pithaMid.position.set(0, 0, -0.6);
      sg.add(pithaMid);

      // Spout (pranala) extending toward the side
      const spout = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.34), M.dolerite);
      spout.position.set(0.85, 0.84, -0.6);
      sg.add(spout);

      const lingam = new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0.34, 0.95), new THREE.Vector2(0.33, 1.65),
        new THREE.Vector2(0.30, 1.88), new THREE.Vector2(0.18, 2.04),
        new THREE.Vector2(0.01, 2.1)
      ], 24), M.dolerite);
      lingam.position.set(0, 0, -0.6);
      lingam.castShadow = true;
      sg.add(lingam);

      // Respectful Tripundra (three sacred vibhuti ash bands + kumkum bindu) on Shiva Lingam
      const vibhutiMat = new THREE.MeshBasicMaterial({ color: '#ece6da' });
      for (let v = 0; v < 3; v++) {
        const band = new THREE.Mesh(
          new THREE.TorusGeometry(0.335, 0.018, 6, 16, Math.PI * 0.52),
          vibhutiMat
        );
        band.position.set(0, 1.56 + v * 0.075, -0.6);
        band.rotation.x = Math.PI / 2;
        band.rotation.z = Math.PI * 0.24;
        sg.add(band);
      }
      const bindu = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), new THREE.MeshBasicMaterial({ color: '#c42e21' }));
      bindu.position.set(0, 1.635, -0.26);
      sg.add(bindu);

      // Protective carved bronze Naga (five-hooded serpent) canopy arching behind the Lingam
      const nagaGroup = new THREE.Group();
      nagaGroup.position.set(0, 0.95, -0.98);
      const nStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.45, 8), M.bronze);
      nStem.position.y = 0.72;
      nagaGroup.add(nStem);
      for (let h = -2; h <= 2; h++) {
        const hood = new THREE.Mesh(new THREE.SphereGeometry(0.15 - Math.abs(h) * 0.015, 10, 8), M.bronze);
        hood.position.set(h * 0.16, 1.48 - Math.abs(h) * 0.05, 0.1 + (2 - Math.abs(h)) * 0.03);
        hood.scale.set(0.85, 1.35, 0.55);
        nagaGroup.add(hood);
      }
      sg.add(nagaGroup);

      // Marigold floral offering ring around base of Lingam
      const petalMatA = new THREE.MeshStandardMaterial({ color: '#e68c24', roughness: 0.85 });
      const petalMatB = new THREE.MeshStandardMaterial({ color: '#d8b22e', roughness: 0.85 });
      for (let f = 0; f < 10; f++) {
        const fa = (f / 10) * Math.PI * 2;
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), f % 2 === 0 ? petalMatA : petalMatB);
        fl.position.set(Math.cos(fa) * 0.44, 1.0, -0.6 + Math.sin(fa) * 0.44);
        sg.add(fl);
      }

      // Warm restrained brass oil lamps illuminating the sanctum
      const lampLight = new THREE.PointLight('#ffaa4a', 15, 18, 1.7);
      lampLight.position.set(0, 2.35, 1.1);
      sg.add(lampLight);

      [-1.15, 1.15].forEach((lx) => {
        const lamp = buildBrassDeepam(M);
        lamp.position.set(lx, 0, 2.0);
        sg.add(lamp);
      });
    } else if (deityType === 'vishnu') {
      // Sculpted Kakatiya-style black dolerite standing Vishnu (Vasudeva) murti
      // Respectful artistic reconstruction on molded stepped pedestal + prabhavali arch
      const altar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.82, 1.6), M.dolerite);
      altar.position.set(0, 0.41, -0.85);
      sg.add(altar);
      const lotusSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.82, 0.2, 16), M.relief);
      lotusSeat.position.set(0, 0.92, -0.85);
      sg.add(lotusSeat);

      // Ornate scalloped Prabhavali stone halo arch behind deity
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.12, 8, 24, Math.PI), M.doleriteMatte);
      arch.position.set(0, 2.25, -1.12);
      sg.add(arch);
      [-1.05, 1.05].forEach((ax) => {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.35, 8), M.doleriteMatte);
        pil.position.set(ax, 1.58, -1.12);
        sg.add(pil);
      });

      const murti = new THREE.Group();
      murti.position.set(0, 1.02, -0.85);
      // Standing samabhanga legs & lower dhoti drape
      const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.92, 12), M.dolerite);
      legs.position.y = 0.46;
      murti.add(legs);
      // Torso & carved breast garland (vaijayanti)
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.68, 12), M.dolerite);
      torso.position.y = 1.24;
      murti.add(torso);
      const garland = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 6, 16), M.bronze);
      garland.position.set(0, 1.15, 0.12);
      murti.add(garland);
      // Head & tall conical Kirita-Makuta crown
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), M.dolerite);
      head.position.y = 1.72;
      murti.add(head);
      const crown = new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0.16, 0), new THREE.Vector2(0.18, 0.1),
        new THREE.Vector2(0.14, 0.32), new THREE.Vector2(0.08, 0.48),
        new THREE.Vector2(0.02, 0.56)
      ], 12), M.bronze);
      crown.position.y = 1.82;
      murti.add(crown);
      // Four carved arms holding Shankha (conch), Chakra (discus), Gada (mace)
      [[-0.36, 1.48, 0.55], [0.36, 1.48, -0.55]].forEach(([ax, ay, rz], idx) => {
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.42, 6, 8), M.dolerite);
        arm.position.set(ax, ay, 0.06);
        arm.rotation.z = rz;
        murti.add(arm);
        if (idx === 0) {
          // Chakra discus
          const chakra = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 6, 14), M.bronze);
          chakra.position.set(-0.62, 1.74, 0.08);
          murti.add(chakra);
        } else {
          // Shankha conch
          const conch = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 10), M.bronze);
          conch.position.set(0.62, 1.74, 0.08);
          murti.add(conch);
        }
      });
      // Lower right & left arms (Gada mace)
      [[-0.34, 1.15, 0.18], [0.34, 1.15, -0.18]].forEach(([ax, ay, rz], idx) => {
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.38, 6, 8), M.dolerite);
        arm.position.set(ax, ay, 0.1);
        arm.rotation.z = rz;
        murti.add(arm);
        if (idx === 0) {
          const mace = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.03, 0.62, 8), M.bronze);
          mace.position.set(-0.46, 0.72, 0.16);
          murti.add(mace);
        }
      });
      sg.add(murti);

      [-1.15, 1.15].forEach((lx) => {
        const lamp = buildBrassDeepam(M);
        lamp.position.set(lx, 0, 2.0);
        sg.add(lamp);
      });
      // Register shrine lamp into pooled dynamic lights (saves shader compile cost!)
      registerLamp(new THREE.Vector3(cx - 1.5, PLINTH_H + 2.2, cz));
    } else {
      // Sculpted Kakatiya-style black dolerite standing Surya (Sun God) murti
      // Molded chariot pedestal with 7 stylized steed reliefs + radiant 12-ray sun halo
      const altar = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.85, 1.65), M.dolerite);
      altar.position.set(0, 0.42, -0.85);
      sg.add(altar);
      // Seven stylized chariot horse reliefs across the front base
      for (let s = -3; s <= 3; s++) {
        const steed = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.38, 0.18), M.sandstoneGold);
        steed.position.set(s * 0.31, 0.42, -0.02);
        sg.add(steed);
      }
      // Radiant 12-ray bronze solar halo behind Surya
      const halo = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.92, 24), M.bronze);
      halo.position.set(0, 2.55, -1.12);
      sg.add(halo);
      for (let r = 0; r < 12; r++) {
        const ang = (r / 12) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.42, 4), M.bronze);
        ray.position.set(Math.cos(ang) * 1.06, 2.55 + Math.sin(ang) * 1.06, -1.12);
        ray.rotation.z = ang - Math.PI / 2;
        sg.add(ray);
      }

      const murti = new THREE.Group();
      murti.position.set(0, 0.95, -0.85);
      const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.31, 0.92, 12), M.dolerite);
      legs.position.y = 0.46;
      murti.add(legs);
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.22, 0.66, 12), M.dolerite);
      torso.position.y = 1.24;
      murti.add(torso);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), M.dolerite);
      head.position.y = 1.72;
      murti.add(head);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.46, 12), M.bronze);
      crown.position.y = 2.02;
      murti.add(crown);
      // Twin raised arms holding blossoming golden lotus buds
      [-0.4, 0.4].forEach((ax) => {
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.38, 6, 8), M.dolerite);
        arm.position.set(ax, 1.48, 0.14);
        arm.rotation.z = ax > 0 ? -0.35 : 0.35;
        murti.add(arm);
        const lotus = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), M.clothSaffron);
        lotus.position.set(ax * 1.32, 1.82, 0.2);
        murti.add(lotus);
      });
      sg.add(murti);

      [-1.15, 1.15].forEach((lx) => {
        const lamp = buildBrassDeepam(M);
        lamp.position.set(lx, 0, 2.0);
        sg.add(lamp);
      });
      // Register Surya shrine lamp into pooled dynamic lights
      registerLamp(new THREE.Vector3(cx + 1.5, PLINTH_H + 2.2, cz));
    }

    // World-space exact 4-box wall colliders (solid walls & corners, 3.1m doorway stays open!)
    const addLocalWallCollider = (lx, lz, w, d) => {
      const v = new THREE.Vector3(lx, 0, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), faceRotY);
      const rotSwap = Math.abs(Math.sin(faceRotY)) > 0.7;
      const hw = (rotSwap ? d : w) / 2;
      const hd = (rotSwap ? w : d) / 2;
      addCollider({
        minX: cx + v.x - hw, maxX: cx + v.x + hw,
        minZ: cz + v.z - hd, maxZ: cz + v.z + hd,
        topY: PLINTH_H + shH, kind: 'solid'
      });
    };
    addLocalWallCollider(0, -4.1, 9.6, wallThick); // Back wall
    addLocalWallCollider(-4.1, -0.1, wallThick, 8.6); // Left wall
    addLocalWallCollider(4.1, -0.1, wallThick, 8.6); // Right wall
    addLocalWallCollider(-3.1, 3.6, 3.2, wallThick); // Front-left wall
    addLocalWallCollider(3.1, 3.6, 3.2, wallThick); // Front-right wall
  };

  buildShrineCell(0, -14.8, 0, 'ShivaSanctum', 'shiva');
  buildShrineCell(-17.4, -2.0, Math.PI / 2, 'VishnuShrine', 'vishnu');
  buildShrineCell(17.4, -2.0, -Math.PI / 2, 'SuryaShrine', 'surya');

  // --- 7. Detached Monolithic Black Dolerite Nandi Pavilion (Facing Shiva Sanctum) ---
  const nandiGroup = new THREE.Group();
  nandiGroup.name = 'NandiPavilion';
  nandiGroup.position.set(0, 0, 27.5);
  group.add(nandiGroup);

  // Raised pavilion plinth
  addBox(8.6, 0.42, 8.6, granPlinth, 0, 0.21, 27.5, false);
  addBox(7.8, 0.48, 7.8, reliefShort, 0, 0.66, 27.5, false);
  addBox(8.1, 0.18, 8.1, granFloor, 0, 0.99, 27.5, false);
  addCollider({ minX: -3.9, maxX: 3.9, minZ: 23.6, maxZ: 31.4, topY: 1.08, kind: 'floor' });

  // Four corner carved dolerite pavilion pillars
  [[-3.1, -3.1], [3.1, -3.1], [-3.1, 3.1], [3.1, 3.1]].forEach(([px, pz]) => {
    placePillar(0, px, 27.5 + pz, 1.08, 0.86, 0, true);
  });

  // Pavilion roof cornice
  const pRoofY = 1.08 + PILLAR_H * 0.86;
  addBox(8.2, 0.45, 8.2, M.darkGranite, 0, pRoofY + 0.22, 27.5, false);
  addBox(8.8, 0.24, 8.8, reliefShort, 0, pRoofY + 0.56, 27.5, false);
  addBox(6.8, 0.55, 6.8, granWall, 0, pRoofY + 0.92, 27.5, false);
  const pCap = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(1.4, 0), new THREE.Vector2(1.1, 0.5),
    new THREE.Vector2(0.45, 0.88), new THREE.Vector2(0.1, 1.25)
  ], 8), M.sandstoneGold);
  pCap.position.set(0, pRoofY + 1.18, 27.5);
  pCap.castShadow = true;
  group.add(pCap);

  // Sculpted Monolithic Black Basalt/Dolerite Nandi (facing North toward Shiva Lingam)
  const nandi = buildMonolithicNandi(M);
  nandi.position.set(0, 1.08, 0);
  nandi.rotation.y = Math.PI; // Faces -Z (directly into Shiva sanctum!)
  nandiGroup.add(nandi);
  addCollider({ x: 0, z: 27.5, r: 1.85, topY: 3.1, kind: 'cylinder' });

  // --- 8. Stepped Courtyard Tank (Pushkarini) — Hollow Basin With Visible Animated Water ---
  const tankX = 33.5;
  const tankZ = 24;
  // Dark submerged stone basin floor (sits BELOW water!)
  const basinFloor = new THREE.Mesh(new THREE.PlaneGeometry(17.6, 17.6), M.darkGranite);
  basinFloor.rotation.x = -Math.PI / 2;
  basinFloor.position.set(tankX, 0.04, tankZ);
  group.add(basinFloor);
  // Descending visible ghat steps along all 4 inner edges
  for (let s = 0; s < 3; s++) {
    const size = 18.0 - s * 1.6;
    const stepY = 0.44 - s * 0.14;
    const nStep = new THREE.Mesh(new THREE.BoxGeometry(size, 0.14, 0.85), M.granite);
    nStep.position.set(tankX, stepY, tankZ - size / 2 + 0.42);
    group.add(nStep);
    const sStep = nStep.clone();
    sStep.position.z = tankZ + size / 2 - 0.42;
    group.add(sStep);
    const wStep = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, size), M.granite);
    wStep.position.set(tankX - size / 2 + 0.42, stepY, tankZ);
    group.add(wStep);
    const eStep = wStep.clone();
    eStep.position.x = tankX + size / 2 - 0.42;
    group.add(eStep);
  }
  const tankWater = new THREE.Mesh(new THREE.PlaneGeometry(17.4, 17.4, 16, 16), M.water);
  tankWater.rotation.x = -Math.PI / 2;
  tankWater.position.set(tankX, 0.34, tankZ);
  tankWater.receiveShadow = true;
  group.add(tankWater);
  registerAnimatedWater(tankWater);
  // Raised carved parapet coping walls framing the shimmering tank
  addBox(19.2, 0.58, 0.72, granWall, tankX, 0.29, tankZ - 9.2, true);
  addBox(19.2, 0.58, 0.72, granWall, tankX, 0.29, tankZ + 9.2, true);
  addBox(0.72, 0.58, 19.2, granWall, tankX - 9.2, 0.29, tankZ, true);
  addBox(0.72, 0.58, 19.2, granWall, tankX + 9.2, 0.29, tankZ, true);

  // --- 9. Historical Inscription Stele (Illuminated with brass deepam) ---
  const steleX = -15.5;
  const steleZ = 27.0;
  const stelePed = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 1.4), M.darkGranite);
  stelePed.position.set(steleX, 0.275, steleZ);
  stelePed.castShadow = true;
  stelePed.receiveShadow = true;
  group.add(stelePed);

  const steleSlab = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.7, 0.34), M.inscription);
  steleSlab.position.set(steleX, 1.88, steleZ);
  steleSlab.castShadow = true;
  steleSlab.receiveShadow = true;
  group.add(steleSlab);

  const steleArch = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.34, 16, 1, false, 0, Math.PI), M.doleriteMatte);
  steleArch.rotation.z = Math.PI / 2;
  steleArch.rotation.y = Math.PI / 2;
  steleArch.position.set(steleX, 3.23, steleZ);
  group.add(steleArch);
  addCollider({ x: steleX, z: steleZ, r: 1.0, topY: 3.4, kind: 'cylinder' });

  // Warm brass standing lamps (Deepastambhas) & Royal Kakatiya Saffron Temple Banners
  [[-6.8, 19.6], [6.8, 19.6], [-6.8, 35.4], [6.8, 35.4]].forEach(([lx, lz]) => {
    const deepam = buildBrassDeepam(M, 1.25);
    deepam.position.set(lx, 0, lz);
    group.add(deepam);
    registerLamp(new THREE.Vector3(lx, 2.2, lz));
  });

  // Hanging Bronze Temple Bell suspended from South Portico beam!
  const bellPivot = new THREE.Group();
  bellPivot.position.set(0, BEAM_Y - 0.1, 13.4);
  const bellChain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.25, 6), M.bronze);
  bellChain.position.y = -0.62;
  bellPivot.add(bellChain);
  const bellBody = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.08, 0), new THREE.Vector2(0.22, -0.18),
    new THREE.Vector2(0.28, -0.45), new THREE.Vector2(0.38, -0.62),
    new THREE.Vector2(0.42, -0.68), new THREE.Vector2(0.36, -0.68)
  ], 16), M.brassLamp);
  bellBody.position.y = -1.18;
  bellBody.castShadow = true;
  bellPivot.add(bellBody);
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), M.bronze);
  clapper.position.y = -1.88;
  bellPivot.add(clapper);
  group.add(bellPivot);

  // Sacred Marigold Garland draping the South Portico entrance arch
  const marigoldMat = new THREE.MeshStandardMaterial({ color: '#e68c24', roughness: 0.85 });
  const marigoldAlt = new THREE.MeshStandardMaterial({ color: '#d6a92c', roughness: 0.85 });
  for (let i = -8; i <= 8; i++) {
    const t = i / 8;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 7), i % 2 === 0 ? marigoldMat : marigoldAlt);
    bead.position.set(t * 2.65, BEAM_Y - 0.18 - Math.cos(t * Math.PI * 0.5) * 0.55, 13.48);
    group.add(bead);
  }

  // Ceremonial Brass Trishula respectfully flanking the Shiva sanctum entrance
  const trishul = new THREE.Group();
  trishul.position.set(2.35, PLINTH_H, -10.0);
  const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 2.25, 8), M.brassLamp);
  tShaft.position.y = 1.12;
  trishul.add(tShaft);
  [-0.22, 0, 0.22].forEach((px, idx) => {
    const prong = new THREE.Mesh(new THREE.ConeGeometry(0.036, idx === 1 ? 0.5 : 0.36, 6), M.brassLamp);
    prong.position.set(px, idx === 1 ? 2.45 : 2.34, 0);
    prong.rotation.z = idx === 0 ? 0.18 : idx === 2 ? -0.18 : 0;
    trishul.add(prong);
  });
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.14, 12), M.dolerite);
  tBase.position.y = 0.07;
  trishul.add(tBase);
  group.add(trishul);

  // Subtle carved stone lotus corner urns flanking the Pushkarini tank
  [
    [tankX - 9.2, tankZ - 9.2], [tankX + 9.2, tankZ - 9.2],
    [tankX - 9.2, tankZ + 9.2], [tankX + 9.2, tankZ + 9.2]
  ].forEach(([ux, uz]) => {
    const urn = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0.45, 0), new THREE.Vector2(0.55, 0.6),
      new THREE.Vector2(0.32, 0.9), new THREE.Vector2(0.48, 1.15),
      new THREE.Vector2(0.22, 1.45), new THREE.Vector2(0.06, 1.7)
    ], 10), M.sandstoneGold);
    urn.position.set(ux, 0.56, uz);
    urn.castShadow = true;
    group.add(urn);
  });

  // Rising soft incense wisps near the Shiva sanctum portico
  const incenseMat = new THREE.MeshBasicMaterial({
    color: '#e8dcc8',
    transparent: true,
    opacity: 0.14,
    depthWrite: false
  });
  const incenseWisps = [];
  for (let i = 0; i < 6; i++) {
    const wisp = new THREE.Mesh(new THREE.SphereGeometry(0.24 + (i % 3) * 0.1, 8, 8), incenseMat);
    wisp.position.set((i % 2 === 0 ? -1.4 : 1.4) + (i - 2.5) * 0.08, PLINTH_H + 0.8 + i * 0.45, -10.2);
    wisp.userData.baseY = PLINTH_H + 0.8;
    wisp.userData.phase = i * 1.1;
    group.add(wisp);
    incenseWisps.push(wisp);
  }

  // --- 10. Volumetric God-Rays Slanting Through Open Mandapa ---
  const shaftMat = new THREE.MeshBasicMaterial({
    color: '#ffdba0',
    transparent: true,
    opacity: 0.055,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });
  const shafts = [];
  [[-2.0, -3.5], [2.4, 1.5], [-4.8, 4.2], [5.8, -4.0]].forEach(([sx, sz]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.75, 7.6, 12, 1, true), shaftMat);
    cone.position.set(sx + 1.2, 3.5, sz);
    cone.rotation.z = 0.38;
    group.add(cone);
    shafts.push(cone);
  });

  // --- Register Interactive Historical Inspection Points ---
  // Ceremonial Perini Mridangam Drum Pedestal in South Courtyard
  const drumPed = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 1.2), M.darkGranite);
  drumPed.position.set(11.5, 0.3, 28.0);
  drumPed.castShadow = true;
  group.add(drumPed);
  const drumBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.95, 14), M.wood);
  drumBody.rotation.z = Math.PI / 2;
  drumBody.position.set(11.5, 0.86, 28.0);
  drumBody.castShadow = true;
  group.add(drumBody);
  [-0.48, 0.48].forEach((ox) => {
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 14), M.clothCream);
    face.rotation.z = Math.PI / 2;
    face.position.set(11.5 + ox, 0.86, 28.0);
    group.add(face);
  });

  addInteractable({
    id: 'play_perini',
    x: 11.5,
    z: 28.0,
    radius: 3.6,
    label: 'Play Perini Mridangam Drum',
    title: 'Perini Temple Drum',
    speaker: 'Cultural Tradition',
    role: 'Hanamkonda',
    en: '',
    te: ''
  });

  addInteractable({
    id: 'inspect_inscription',
    x: steleX,
    z: steleZ + 1.4,
    radius: 3.6,
    label: 'Read Inscription Stele',
    title: 'Rudradeva Inscription (Illustrative)',
    speaker: 'Historical Record · c. 1163 CE',
    role: 'Hanamkonda',
    en: 'Built under Kakatiya ruler Rudradeva around 1163 CE, this Trikuta (triple-shrine) temple unites shrines to Shiva, Vishnu, and Surya around one pillared dance hall. The carved Telugu lines shown here are illustrative.',
    te: 'క్రీ.శ. 1163 ప్రాంతంలో కాకతీయ రాజు రుద్రదేవుని కాలంలో నిర్మితమైన ఈ త్రికూటాలయం శివ, విష్ణు, సూర్య ఆలయాలను ఒకే మండపంలో కలుపుతుంది. ఈ శిలాఫలకంలోని అక్షరాలు అలంకార రూపంలో చూపబడినవి.'
  });

  addInteractable({
    id: 'inspect_nandi',
    x: 0,
    z: 24.0,
    radius: 4.5,
    label: 'Examine Monolithic Nandi',
    title: 'Monolithic Black Dolerite Nandi',
    speaker: 'Kakatiya Stone Craft',
    role: 'Documented Architecture',
    en: 'Carved from a single massive block of dark basalt-dolerite, Nandi rests in an open pavilion aligned precisely with the Shiva sanctum. Notice the carved bells, chain garlands, and polished finish achieved by skilled artisans.',
    te: 'ఒకే నల్ల డోలరైట్ శిలతో చెక్కబడిన ఈ భారీ నంది విగ్రహం, శివ గర్భగుడికి ఎదురుగా మండపంలో ప్రతిష్టించబడింది. మెడలోని గంటలు, గొలుసుల నగిషీలు కాకతీయ శిల్పకళకు నిదర్శనం.'
  });

  addInteractable({
    id: 'inspect_mandapa',
    x: 0,
    z: 0.2,
    radius: 5.5,
    label: 'Inspect Ranga Mandapam Pillars',
    title: 'Lathe-Turned Pillar Hall',
    speaker: 'Ranga Mandapam',
    role: 'Documented Architecture',
    en: 'Four distinct pillar profiles support the beams and corbeled lotus dome. Engineers aligned the columns so no pillar blocks the sightline from the Nandi pavilion straight to the Rudresvara Shiva Lingam.',
    te: 'నాలుగు విభిన్న శైలుల నగిషీ స్తంభాలు, పద్మ తోరణపు కప్పు ఈ రంగ మండపానికి బలం చేకూర్చుతాయి. నంది మండపం నుండి శివలింగానికి నేరుగా దర్శనం కలిగేలా శిల్పులు ఈ స్తంభాలను అమర్చారు.'
  });

  addInteractable({
    id: 'ring_bell',
    x: 0,
    z: 13.4,
    radius: 3.4,
    label: 'Ring Bronze Temple Bell',
    title: 'Sacred Portico Bell',
    speaker: 'Thousand Pillar Temple',
    role: 'Hanamkonda',
    en: 'The resonant bronze chime echoes through the carved stone mandapa, announcing your presence before Rudresvara.',
    te: 'కంచు గంట నాదం రాతి మండపమంతా ప్రతిధ్వనించి రుద్రేశ్వరుని సన్నిధిని శుభప్రదంగా ఆహ్వానిస్తోంది.'
  });

  addInteractable({
    id: 'inspect_vishnu',
    x: -13.0,
    z: -2.0,
    radius: 4.5,
    label: 'View Vasudeva (Vishnu) Shrine',
    title: 'Vishnu Shrine (Artistic Reconstruction)',
    speaker: 'Trikuta West Shrine',
    role: 'Historical Note',
    en: 'One of the three shrines in the 1163 CE Trikuta plan, dedicated to Lord Vishnu (Vasudeva). The four-armed murti shown with shankha, chakra, and gada is a respectful artistic reconstruction in Kakatiya black-dolerite style.',
    te: 'క్రీ.శ. 1163 త్రికూటాలయంలోని విష్ణు (వాసుదేవ) మందిరం. శంఖు, చక్ర, గదలతో కూడిన ఈ నల్ల డోలరైట్ విగ్రహం భక్తిపూర్వక కళాత్మక పునర్నిర్మాణం.'
  });

  addInteractable({
    id: 'inspect_surya',
    x: 13.0,
    z: -2.0,
    radius: 4.5,
    label: 'View Suryesvara (Surya) Shrine',
    title: 'Surya Shrine (Artistic Reconstruction)',
    speaker: 'Trikuta East Shrine',
    role: 'Historical Note',
    en: 'Dedicated to Lord Surya (the Sun God), balancing Shiva and Vishnu in the Trikuta complex. The standing murti holding twin lotuses with a radiant solar halo and seven-steed base is a respectful Kakatiya-style artistic reconstruction.',
    te: 'త్రికూటాలయంలోని సూర్య భగవానుని మందిరం. ఏడు అశ్వాల పీఠం, తామర పుష్పాలతో కూడిన ఈ విగ్రహం కాకతీయ శైలిలో భక్తిపూర్వక కళాత్మక పునర్నిర్మాణం.'
  });

  addInteractable({
    id: 'inspect_sanctum',
    x: 0,
    z: -9.8,
    radius: 4.6,
    label: 'Offer Respects at Sanctum (Restore)',
    title: 'Rudresvara Garbhagriha',
    speaker: 'Sacred Sanctum',
    role: 'Shiva Shrine',
    en: 'Inside the granite sanctum rests the black dolerite Shiva Lingam on its molded yoni-pitha pedestal, softly lit by brass oil lamps. Your vitality and stamina are quietly restored.',
    te: 'నల్లని రాతి ద్వారబంధం లోపల ఇత్తడి దీపాల వెలుగులో రుద్రేశ్వర శివలింగం కొలువై ఉంది. ఇది భక్తితో కూడిన పవిత్ర గర్భగుడి.'
  });

  return { group, sunShafts: shafts, shaftMat, bellPivot, incenseWisps };
}

function buildMonolithicNandi(M) {
  const n = new THREE.Group();
  const mat = M.dolerite;
  const ornate = M.bronze;

  // Low molded stone pedestal slab
  const slab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.34, 3.6), M.darkGranite);
  slab.position.y = 0.17;
  slab.castShadow = true;
  slab.receiveShadow = true;
  n.add(slab);

  // Recumbent muscular bull torso
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.76, 1.35, 10, 18), mat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.96, -0.05);
  body.scale.set(1.06, 1.0, 0.9);
  body.castShadow = true;
  body.receiveShadow = true;
  n.add(body);

  // Distinctive sacred hump
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 12), mat);
  hump.position.set(0, 1.56, 0.56);
  hump.scale.set(0.84, 0.96, 1.05);
  hump.castShadow = true;
  n.add(hump);

  // Folded legs tucked beneath body
  [[-0.68, 0.65], [0.68, 0.65], [-0.72, -0.78], [0.72, -0.78]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.72, 6, 10), mat);
    leg.rotation.x = Math.PI / 2;
    leg.position.set(lx, 0.5, lz);
    leg.castShadow = true;
    n.add(leg);
  });

  // Neck & proud head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 0.85, 14), mat);
  neck.position.set(0, 1.44, 0.96);
  neck.rotation.x = 0.52;
  neck.castShadow = true;
  n.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.58, 0.92), mat);
  head.position.set(0, 1.72, 1.42);
  head.rotation.x = 0.25;
  head.castShadow = true;
  n.add(head);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mat);
  snout.position.set(0, 1.58, 1.85);
  snout.scale.set(1.05, 0.85, 1.2);
  n.add(snout);

  // Curved horns & ears
  [-0.28, 0.28].forEach((sx) => {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.44, 8), mat);
    horn.position.set(sx, 2.08, 1.24);
    horn.rotation.z = sx > 0 ? -0.42 : 0.42;
    horn.rotation.x = -0.35;
    n.add(horn);

    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mat);
    ear.position.set(sx * 1.48, 1.78, 1.2);
    ear.scale.set(1.4, 0.55, 0.8);
    n.add(ear);
  });

  // Carved ornamental bell-garland torus around neck (Kakatiya signature!)
  const garland = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.065, 8, 20), ornate);
  garland.position.set(0, 1.28, 0.88);
  garland.rotation.x = 0.92;
  n.add(garland);

  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), ornate);
  bell.position.set(0, 0.84, 1.28);
  n.add(bell);

  // Carved saddle blanket drape relief across back
  const drape = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.45, 1.0), M.relief);
  drape.position.set(0, 1.38, -0.32);
  drape.castShadow = true;
  n.add(drape);

  return n;
}

function buildBrassDeepam(M, scale = 1) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.32, 0), new THREE.Vector2(0.24, 0.14),
    new THREE.Vector2(0.08, 0.34), new THREE.Vector2(0.11, 0.72),
    new THREE.Vector2(0.07, 1.15), new THREE.Vector2(0.28, 1.38),
    new THREE.Vector2(0.34, 1.46), new THREE.Vector2(0.12, 1.44),
    new THREE.Vector2(0.02, 1.62)
  ], 14), M.brassLamp);
  stem.castShadow = true;
  g.add(stem);

  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 8), M.flame);
  flame.position.set(0.24, 1.56, 0);
  g.add(flame);

  const flame2 = flame.clone();
  flame2.position.x = -0.24;
  g.add(flame2);

  g.scale.setScalar(scale);
  return g;
}
