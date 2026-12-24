import * as THREE from 'three';

/**
 * Medieval Telangana Village — South of Thousand Pillar Temple along the
 * Hanamkonda processional road. Includes traditional stone-and-mud houses,
 * terracotta tiled & palm-thatch roofs, wooden doors, market stalls with cloth
 * awnings, a blacksmith forge with glowing embers, pottery workshop, stone
 * stepwell, irrigated paddy fields, and village tank.
 */
export function buildVillage(texLib, addCollider, addInteractable, registerAnimatedWater, registerLamp) {
  const group = new THREE.Group();
  group.name = 'TelanganaVillage';
  const M = texLib.materials;

  const mudMat = texLib.scaled('mudWall', 2, 1.2);
  const stoneBase = texLib.scaled('granite', 2.5, 0.6);
  const tileRoof = texLib.scaled('clayTile', 3, 2);
  const thatchRoof = texLib.scaled('thatch', 3, 2);
  const woodMat = texLib.scaled('wood', 1.5, 1.5);

  const buildHouse = (x, z, rotY, w, d, h, useTile = true) => {
    const hg = new THREE.Group();
    hg.position.set(x, 0, z);
    hg.rotation.y = rotY;
    group.add(hg);

    // Raised stone foundation plinth (jagali veranda)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.55, d + 1.4), stoneBase);
    plinth.position.set(0, 0.275, 0.35);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    hg.add(plinth);

    // Mud plaster house walls
    const walls = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mudMat);
    walls.position.set(0, 0.55 + h / 2, 0);
    walls.castShadow = true;
    walls.receiveShadow = true;
    hg.add(walls);

    // Carved wooden entrance door & frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.25, 0.22), M.darkGranite);
    frame.position.set(0, 0.55 + 1.12, d / 2 + 0.05);
    hg.add(frame);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.05, 0.14), woodMat);
    door.position.set(0, 0.55 + 1.02, d / 2 + 0.1);
    hg.add(door);

    // Small shuttered windows
    [-w * 0.3, w * 0.3].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 0.12), M.wood);
      win.position.set(wx, 0.55 + h * 0.58, d / 2 + 0.06);
      hg.add(win);
    });

    // Timber veranda posts supporting overhanging eaves
    [-w / 2 + 0.2, 0 - 1.05, 1.05, w / 2 - 0.2].forEach((px, i) => {
      if (w < 6 && (i === 1 || i === 2)) return;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, h - 0.2, 8), M.wood);
      post.position.set(px, 0.55 + (h - 0.2) / 2, d / 2 + 0.9);
      post.castShadow = true;
      hg.add(post);
    });

    // Pitched roof (either terracotta tiles or palm thatch)
    const roofGeo = new THREE.ConeGeometry(Math.max(w, d) * 0.82, 2.35, 4);
    roofGeo.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofGeo, useTile ? tileRoof : thatchRoof);
    roof.scale.set((w + 1.9) / Math.max(w, d), 1, (d + 2.6) / Math.max(w, d));
    roof.position.set(0, 0.55 + h + 0.96, 0.25);
    roof.castShadow = true;
    roof.receiveShadow = true;
    hg.add(roof);

    // Approximate bounding collider
    const rad = Math.max(w, d) * 0.52;
    addCollider({ x, z, r: rad, topY: 0.55 + h, kind: 'cylinder' });
  };

  // Village houses lining the Hanamkonda road (player spawns at 0, 0, 82 facing North)
  buildHouse(-13.5, 68, Math.PI / 2 - 0.1, 7.2, 5.2, 3.0, true);
  buildHouse(-15.0, 80, Math.PI / 2 + 0.08, 6.4, 4.8, 2.8, false);
  buildHouse(-13.0, 92, Math.PI / 2 - 0.05, 7.0, 5.4, 3.1, true);

  buildHouse(14.0, 66, -Math.PI / 2 + 0.06, 7.4, 5.2, 3.1, true);
  buildHouse(15.5, 78, -Math.PI / 2 - 0.06, 6.2, 4.8, 2.8, false);
  buildHouse(13.5, 91, -Math.PI / 2 + 0.04, 6.8, 5.0, 2.9, true);

  // Market stalls with saffron/crimson cloth awnings flanking the lane
  const buildStall = (x, z, rotY, clothMat) => {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    // 4 bamboo/wood poles
    [[-1.6, -1.0], [1.6, -1.0], [-1.6, 1.0], [1.6, 1.0]].forEach(([px, pz], i) => {
      const h = i < 2 ? 2.55 : 2.15;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, h, 6), M.wood);
      pole.position.set(px, h / 2, pz);
      pole.castShadow = true;
      sg.add(pole);
    });
    // Slanted cloth canopy
    const awning = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.45), clothMat);
    awning.material = clothMat.clone();
    awning.material.side = THREE.DoubleSide;
    awning.position.set(0, 2.38, 0);
    awning.rotation.x = -Math.PI / 2 + 0.2;
    awning.castShadow = true;
    sg.add(awning);
    // Wooden counter
    const table = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.85, 1.15), M.wood);
    table.position.set(0, 0.425, 0.2);
    table.castShadow = true;
    sg.add(table);
    // Grain / spice sacks & copper pots
    for (let i = -1; i <= 1; i++) {
      const pot = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), i === 0 ? M.bronze : M.floatingBrick);
      pot.position.set(i * 0.82, 1.04, 0.25);
      pot.scale.set(1, 0.82, 1);
      sg.add(pot);
    }
    addCollider({ x, z, r: 1.5, topY: 1.2, kind: 'cylinder' });
  };

  buildStall(-7.8, 72.5, Math.PI / 2, M.clothSaffron);
  buildStall(-7.8, 84.5, Math.PI / 2, M.clothCrimson);
  buildStall(7.8, 74.0, -Math.PI / 2, M.clothCream);
  buildStall(7.8, 86.0, -Math.PI / 2, M.clothSaffron);

  // Blacksmith Forge Workshop (East side)
  const forgeX = 24;
  const forgeZ = 76;
  const forge = new THREE.Group();
  forge.position.set(forgeX, 0, forgeZ);
  group.add(forge);
  // Open-sided tiled shed
  const fFloor = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.3, 6.2), stoneBase);
  fFloor.position.y = 0.15;
  fFloor.receiveShadow = true;
  forge.add(fFloor);
  [[-3.2, -2.6], [3.2, -2.6], [-3.2, 2.6], [3.2, 2.6]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.2, 0.24), M.wood);
    post.position.set(px, 1.75, pz);
    post.castShadow = true;
    forge.add(post);
  });
  const fRoof = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.28, 7.2), tileRoof);
  fRoof.position.set(0, 3.45, 0);
  fRoof.rotation.x = 0.12;
  fRoof.castShadow = true;
  forge.add(fRoof);
  // Glowing charcoal hearth
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.0, 1.6), M.darkGranite);
  hearth.position.set(-1.6, 0.8, -1.2);
  forge.add(hearth);
  const coals = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 0.95), M.ember);
  coals.position.set(-1.6, 1.32, -1.2);
  forge.add(coals);
  const forgeLight = new THREE.PointLight('#ff6e24', 10, 12, 2);
  forgeLight.position.set(-1.6, 1.9, -1.0);
  forge.add(forgeLight);
  // Anvil
  const anvilBase = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 0.65, 8), M.wood);
  anvilBase.position.set(1.2, 0.62, 0.4);
  forge.add(anvilBase);
  const anvilTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 0.38), M.steel);
  anvilTop.position.set(1.2, 1.08, 0.4);
  forge.add(anvilTop);
  addCollider({ x: forgeX - 1.6, z: forgeZ - 1.2, r: 1.4, topY: 1.5, kind: 'cylinder' });

  // Pottery Workshop (West side)
  const potX = -24;
  const potZ = 70;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rad = 1.4 + (i % 3) * 0.7;
    const jar = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.16, 0), new THREE.Vector2(0.38, 0.32),
        new THREE.Vector2(0.34, 0.58), new THREE.Vector2(0.18, 0.74),
        new THREE.Vector2(0.24, 0.84)
      ], 10),
      M.floatingBrick
    );
    jar.position.set(potX + Math.cos(a) * rad, 0, potZ + Math.sin(a) * rad);
    jar.scale.setScalar(0.8 + (i % 3) * 0.25);
    jar.castShadow = true;
    group.add(jar);
  }
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.16, 16), M.darkGranite);
  wheel.position.set(potX, 0.42, potZ);
  group.add(wheel);

  // Stone Village Well near road entrance
  const wellX = -10.5;
  const wellZ = 60.5;
  const wellRing = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.42, 8, 18), stoneBase);
  wellRing.rotation.x = Math.PI / 2;
  wellRing.position.set(wellX, 0.72, wellZ);
  wellRing.castShadow = true;
  group.add(wellRing);
  const wellWater = new THREE.Mesh(new THREE.CircleGeometry(1.22, 16), M.water);
  wellWater.rotation.x = -Math.PI / 2;
  wellWater.position.set(wellX, 0.65, wellZ);
  group.add(wellWater);
  registerAnimatedWater(wellWater);
  addCollider({ x: wellX, z: wellZ, r: 1.85, topY: 1.2, kind: 'cylinder' });

  // Village Irrigation Tank (Cheruvu) with bund on West outskirts
  const tankX = -46;
  const tankZ = 78;
  const tankWater = new THREE.Mesh(new THREE.CircleGeometry(20, 28), M.water);
  tankWater.rotation.x = -Math.PI / 2;
  tankWater.position.set(tankX, 0.12, tankZ);
  tankWater.receiveShadow = true;
  group.add(tankWater);
  registerAnimatedWater(tankWater);
  // Stone bund rim
  const bund = new THREE.Mesh(new THREE.BoxGeometry(36, 0.9, 3.2), stoneBase);
  bund.position.set(tankX + 18, 0.45, tankZ);
  bund.rotation.y = Math.PI / 2;
  bund.receiveShadow = true;
  group.add(bund);

  // Agricultural Paddy Fields (terraced verdant plots east of village)
  const paddyMat = new THREE.MeshStandardMaterial({ color: '#5c7538', roughness: 0.92, metalness: 0.0 });
  const dikeMat = new THREE.MeshStandardMaterial({ color: '#7a6345', roughness: 0.95 });
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      const px = 40 + col * 14;
      const pz = 64 + row * 12;
      const plot = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.16, 10.2), paddyMat);
      plot.position.set(px, 0.08, pz);
      plot.receiveShadow = true;
      group.add(plot);
      const border = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.24, 0.55), dikeMat);
      border.position.set(px, 0.12, pz - 5.2);
      group.add(border);
    }
  }

  // Realistic Zebu Livestock (Deccan humped cattle with neck, horns, ears & tail)
  const buildCow = (x, z, ry, colHex) => {
    const cow = new THREE.Group();
    cow.position.set(x, 0, z);
    cow.rotation.y = ry;
    const cm = new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.88 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.96, 8, 12), cm);
    body.rotation.x = Math.PI / 2;
    body.position.y = 1.02;
    body.castShadow = true;
    cow.add(body);
    // Iconic Zebu shoulder hump
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), cm);
    hump.position.set(0, 1.44, 0.4);
    hump.scale.set(0.75, 1.05, 1.0);
    cow.add(hump);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.56, 8), cm);
    neck.position.set(0, 1.18, 0.76);
    neck.rotation.x = 0.65;
    cow.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.48), cm);
    head.position.set(0, 1.24, 1.06);
    cow.add(head);
    [-0.14, 0.14].forEach((sx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.28, 6), M.clothCream);
      horn.position.set(sx, 1.46, 0.94);
      horn.rotation.z = sx > 0 ? -0.45 : 0.45;
      cow.add(horn);
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.09), cm);
      ear.position.set(sx * 1.65, 1.32, 0.92);
      cow.add(ear);
    });
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.68, 6), cm);
    tail.position.set(0, 0.85, -0.96);
    tail.rotation.x = -0.22;
    cow.add(tail);
    [[-0.24, 0.42], [0.24, 0.42], [-0.24, -0.46], [0.24, -0.46]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.82, 6), cm);
      leg.position.set(lx, 0.41, lz);
      leg.castShadow = true;
      cow.add(leg);
    });
    group.add(cow);
  };
  buildCow(28, 88, 0.6, '#c8baa2');
  buildCow(31, 91, -1.2, '#7d5a3f');
  buildCow(-28, 88, 2.0, '#d2c8b6');

  // Village street torch/lamp posts guiding player north toward the temple!
  [[-6.2, 60], [6.2, 60], [-6.2, 78], [6.2, 78], [-6.2, 94], [6.2, 94]].forEach(([lx, lz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.8, 6), M.wood);
    pole.position.set(lx, 1.4, lz);
    pole.castShadow = true;
    group.add(pole);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 0.18, 8), M.bronze);
    bowl.position.set(lx, 2.85, lz);
    group.add(bowl);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 6), M.flame);
    fl.position.set(lx, 3.05, lz);
    group.add(fl);
    registerLamp(new THREE.Vector3(lx, 3.1, lz));
  });

  addInteractable({
    id: 'inspect_forge',
    x: forgeX,
    z: forgeZ + 2.8,
    radius: 3.8,
    label: 'Inspect Village Forge',
    title: 'Kakatiya Blacksmith Forge',
    speaker: 'Village Craft',
    role: 'Hanamkonda Outskirts',
    en: 'Deccan smiths forged curved khanda swords, iron chisels for carving granite and dolerite, and plowshares for irrigated paddy fields sustained by Kakatiya tank networks.',
    te: 'కాకతీయ కమ్మరులు ఖండ ఖడ్గాలతో పాటు నల్లరాతి శిల్పాలను చెక్కడానికి ఉలి, వ్యవసాయ పరికరాలను తయారు చేసేవారు.'
  });

  return group;
}
