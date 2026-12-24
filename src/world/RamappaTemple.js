import * as THREE from 'three';

/**
 * Ramappa Temple (Rudreshwara Temple, Palampet, c. 1213 CE).
 * Built with star-stepped jagati platform, polished black dolerite pillars,
 * outward-leaning sculpted madanika bracket figures beneath deep eaves,
 * porous floating-brick stepped pyramidal shikhara, and facing Nandi pavilion.
 */
export function buildRamappaTemple(texLib, addCollider, addInteractable, registerAnimatedWater) {
  const group = new THREE.Group();
  group.name = 'RamappaTemple';
  const cx = -92;
  const cz = -68;
  group.position.set(cx, 0, cz);
  const M = texLib.materials;

  const granWall = texLib.scaled('graniteWarm', 2.5, 1.5);
  const brickMat = texLib.scaled('floatingBrick', 3, 2);
  const reliefBand = texLib.scaled('relief', 5, 1);

  // Star-shaped offset plinth (jagati)
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(22, 0.55, 22), M.darkGranite);
  p1.position.y = 0.275;
  p1.receiveShadow = true;
  p1.castShadow = true;
  group.add(p1);

  const p2 = new THREE.Mesh(new THREE.BoxGeometry(20, 0.55, 20), M.darkGranite);
  p2.position.y = 0.275;
  p2.rotation.y = Math.PI / 4;
  p2.receiveShadow = true;
  p2.castShadow = true;
  group.add(p2);

  const p3 = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.65, 19.2), reliefBand);
  p3.position.y = 0.875;
  p3.castShadow = true;
  group.add(p3);

  const pTop = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.22, 18.6), texLib.scaled('flagstone', 6, 6));
  pTop.position.y = 1.3;
  pTop.receiveShadow = true;
  group.add(pTop);
  addCollider({ minX: cx - 9.4, maxX: cx + 9.4, minZ: cz - 9.4, maxZ: cz + 9.4, topY: 1.41, kind: 'floor' });

  // South access steps
  for (let i = 0; i < 6; i++) {
    const sy = ((i + 1) / 6) * 1.41;
    const step = new THREE.Mesh(new THREE.BoxGeometry(4.4, sy, 0.55), M.darkGranite);
    step.position.set(0, sy / 2, 12.2 - i * 0.52);
    group.add(step);
  }
  addCollider({
    minX: cx - 2.3, maxX: cx + 2.3,
    minZ: cz + 9.2, maxZ: cz + 12.5,
    topY: 1.41, kind: 'ramp', startZ: cz + 12.5, endZ: cz + 9.2, startY: 0, endY: 1.41
  });

  // Main sandstone temple body & recessed sanctum doorway frame
  const bodyH = 4.6;
  const body = new THREE.Mesh(new THREE.BoxGeometry(11.6, bodyH, 11.6), granWall);
  body.position.set(0, 1.41 + bodyH / 2, -1.6);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);
  addCollider({ minX: cx - 5.9, maxX: cx + 5.9, minZ: cz - 7.5, maxZ: cz + 4.3, topY: 6.2, kind: 'solid' });

  // Ornate carved black dolerite doorway surround & sacred dark recess
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.55, 0.52), M.dolerite);
  doorFrame.position.set(0, 1.41 + 1.77, 4.32);
  doorFrame.castShadow = true;
  group.add(doorFrame);
  const doorOpening = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 2.85, 0.3),
    new THREE.MeshBasicMaterial({ color: '#140f0b' })
  );
  doorOpening.position.set(0, 1.41 + 1.42, 4.46);
  group.add(doorOpening);

  // Front mandapa dolerite columns
  const colPts = [
    new THREE.Vector2(0.32, 0), new THREE.Vector2(0.34, 0.4),
    new THREE.Vector2(0.22, 0.65), new THREE.Vector2(0.34, 1.1),
    new THREE.Vector2(0.24, 1.8), new THREE.Vector2(0.35, 2.7),
    new THREE.Vector2(0.22, 3.2), new THREE.Vector2(0.42, 3.65),
    new THREE.Vector2(0.38, 4.0)
  ];
  const colGeo = new THREE.LatheGeometry(colPts, 14);
  [[-5.2, 6.2], [-2.2, 6.2], [2.2, 6.2], [5.2, 6.2], [-7.2, 1.2], [7.2, 1.2]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(colGeo, M.dolerite);
    col.position.set(px, 1.41, pz);
    col.castShadow = true;
    group.add(col);
    addCollider({ x: cx + px, z: cz + pz, r: 0.45, topY: 5.5, kind: 'cylinder' });
  });

  // Deep overhanging eaves (kapota) with outward-leaning black dolerite madanika brackets
  const eave = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.36, 15.2), M.darkGranite);
  eave.position.set(0, 5.95, 0.2);
  eave.castShadow = true;
  group.add(eave);

  const bracketSpots = [
    [-5.2, 6.5, 0.35, 0], [-2.2, 6.5, 0.35, 0], [2.2, 6.5, 0.35, 0], [5.2, 6.5, 0.35, 0],
    [-7.3, 1.2, 0, -0.35], [7.3, 1.2, 0, 0.35]
  ];
  bracketSpots.forEach(([bx, bz, rx, rz]) => {
    // Stylized sculpted dancing bracket figure silhouette (madanika) in black dolerite
    const fig = new THREE.Group();
    fig.position.set(bx, 4.95, bz);
    fig.rotation.set(rx, 0, rz);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.85, 6, 8), M.dolerite);
    torso.castShadow = true;
    fig.add(torso);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), M.dolerite);
    hd.position.y = 0.62;
    fig.add(hd);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 6), M.dolerite);
    crown.position.y = 0.84;
    fig.add(crown);
    group.add(fig);
  });

  // Iconic lightweight porous floating-brick stepped Shikhara superstructure!
  const shikharaBaseY = 6.15;
  for (let i = 0; i < 6; i++) {
    const w = 9.2 - i * 1.22;
    const h = 0.92 - i * 0.05;
    const y = shikharaBaseY + i * 0.92 + h / 2;
    const tier = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), brickMat);
    tier.position.set(0, y, -1.6);
    tier.castShadow = true;
    tier.receiveShadow = true;
    group.add(tier);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.16, w + 0.35), M.relief);
    rim.position.set(0, y + h / 2, -1.6);
    group.add(rim);
  }
  const cupola = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(1.4, 0), new THREE.Vector2(1.7, 0.42),
    new THREE.Vector2(1.25, 0.95), new THREE.Vector2(0.45, 1.45),
    new THREE.Vector2(0.12, 1.9)
  ], 12), brickMat);
  cupola.position.set(0, shikharaBaseY + 5.55, -1.6);
  cupola.castShadow = true;
  group.add(cupola);

  // Small Nandi Pavilion facing Ramappa (4 legs, hump, neck, head, canopy)
  const np = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.65, 5.8), M.darkGranite);
  np.position.set(0, 0.325, 18.5);
  np.receiveShadow = true;
  group.add(np);
  [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 3.1, 10), M.dolerite);
    col.position.set(px, 2.18, 18.5 + pz);
    col.castShadow = true;
    group.add(col);
  });
  const npRoof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.36, 5.6), M.darkGranite);
  npRoof.position.set(0, 3.9, 18.5);
  npRoof.castShadow = true;
  group.add(npRoof);
  const nBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.56, 1.0, 8, 12), M.dolerite);
  nBody.rotation.x = Math.PI / 2;
  nBody.position.set(0, 1.08, 18.5);
  nBody.castShadow = true;
  group.add(nBody);
  const nHump = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), M.dolerite);
  nHump.position.set(0, 1.56, 18.1);
  group.add(nHump);
  const nNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.56, 10), M.dolerite);
  nNeck.position.set(0, 1.38, 17.8);
  nNeck.rotation.x = -0.45;
  group.add(nNeck);
  const nHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.6), M.dolerite);
  nHead.position.set(0, 1.62, 17.42);
  group.add(nHead);
  [[-0.44, 18.0], [0.44, 18.0], [-0.46, 19.0], [0.46, 19.0]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.45, 5, 8), M.dolerite);
    leg.rotation.x = Math.PI / 2;
    leg.position.set(lx, 0.78, lz);
    group.add(leg);
  });
  addCollider({ x: cx, z: cz + 18.5, r: 2.3, topY: 3.8, kind: 'cylinder' });

  // Adjacent Ramappa Lake edge shimmering on carved flat bed behind temple
  const lake = new THREE.Mesh(new THREE.CircleGeometry(28, 32), M.water);
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(-28, 0.08, -24);
  group.add(lake);
  registerAnimatedWater(lake);

  addInteractable({
    id: 'inspect_ramappa',
    x: cx,
    z: cz + 13.5,
    radius: 5.5,
    label: 'Inspect Ramappa Temple',
    title: 'Ramappa Temple (c. 1213 CE)',
    speaker: 'Palampet · Kakatiya Era',
    role: 'Documented Monument',
    en: 'Famous for its porous bricks light enough to float on water (~0.9 g/cm³), reducing roof load on the granite sanctum, and for its slender black-dolerite madanika bracket figures that inspired the revival of Perini dance.',
    te: 'నీటిపై తేలే తేలికపాటి ఇటుకలతో నిర్మించిన గోపురం, నగిషీలు చెక్కిన నల్ల డోలరైట్ మదనిక విగ్రహాలు రామప్ప ఆలయ ప్రత్యేకత.'
  });

  return group;
}
