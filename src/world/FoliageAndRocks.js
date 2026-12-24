import * as THREE from 'three';

/**
 * Instanced Deccan Landscape Builder.
 * Uses InstancedMesh batching for granite boulders, tree trunks, branching
 * foliage canopy cards, palmyra palm trunks/fronds, and alpha-cutout grass
 * tufts — cutting ~1,500+ draw calls down to ~7 for silky FPS on laptop/mobile!
 */
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildFoliageAndRocks(texLib, getHeight, isClearZone, profile, addCollider) {
  const group = new THREE.Group();
  group.name = 'DeccanFoliageAndRocks';
  const M = texLib.materials;
  const rnd = seededRandom(1289);
  const dummy = new THREE.Object3D();

  // --- 1. Instanced Deccan Granite Boulders ---
  const rockGeo = new THREE.DodecahedronGeometry(1, 2);
  const rPos = rockGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const x = rPos.getX(i);
    const y = rPos.getY(i);
    const z = rPos.getZ(i);
    const n = 1 + 0.22 * Math.sin(x * 3.1 + y * 2.4) * Math.cos(z * 2.8);
    rPos.setXYZ(i, x * n * 1.15, y * n * 0.72, z * n);
  }
  rockGeo.computeVertexNormals();

  const rockCount = Math.round(90 * profile.foliageDensity + 30);
  const rockMesh = new THREE.InstancedMesh(rockGeo, M.granite, rockCount);
  rockMesh.castShadow = true;
  rockMesh.receiveShadow = true;
  let placedRocks = 0;
  for (let attempt = 0; attempt < 950 && placedRocks < rockCount; attempt++) {
    const ang = rnd() * Math.PI * 2;
    const dist = 54 + rnd() * 145;
    const x = Math.cos(ang) * dist;
    const z = Math.sin(ang) * dist + 10;
    if (isClearZone(x, z, 6)) continue;
    const y = getHeight(x, z);
    const sx = 1.6 + rnd() * 4.2;
    const sy = 1.1 + rnd() * 2.8;
    const sz = 1.4 + rnd() * 3.8;
    dummy.position.set(x, y - sy * 0.14, z);
    dummy.rotation.set(rnd() * 0.4, rnd() * Math.PI * 2, rnd() * 0.4);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    rockMesh.setMatrixAt(placedRocks++, dummy.matrix);
    if (sx > 3.2 && dist < 120) {
      addCollider({ x, z, r: Math.max(sx, sz) * 0.65, topY: y + sy, kind: 'cylinder' });
    }
  }
  rockMesh.count = placedRocks;
  rockMesh.instanceMatrix.needsUpdate = true;
  group.add(rockMesh);

  // --- 2. Collect Canopy Tree & Palmyra Palm Transforms ---
  const heroTrees = [
    [-26, 48, 1.35, false], [26, 48, 1.3, false], [-42, 42, 1.4, true], [42, 42, 1.25, false],
    [-22, -26, 1.3, false], [22, -26, 1.35, false], [-52, 10, 1.2, true], [54, 10, 1.25, false],
    [-32, 96, 1.2, false], [32, 96, 1.15, false], [-66, 62, 1.3, true], [60, 58, 1.25, false]
  ];

  const canopyTrees = [];
  const palms = [];

  heroTrees.forEach(([x, z, s, isPalm]) => {
    (isPalm ? palms : canopyTrees).push([x, z, s]);
  });

  const extraTrees = Math.min(profile.treeCount, 120);
  for (let i = 0; i < extraTrees; i++) {
    const ang = rnd() * Math.PI * 2;
    const dist = 56 + rnd() * 145;
    const x = Math.cos(ang) * dist;
    const z = Math.sin(ang) * dist + 10;
    if (isClearZone(x, z, 7.5)) continue;
    if (rnd() > 0.72) palms.push([x, z, 0.8 + rnd() * 0.4]);
    else canopyTrees.push([x, z, 0.9 + rnd() * 0.55]);
  }

  // Instanced Canopy Trunks + Branches + Leaf Cards
  const cardsPerTree = profile.id === 'low' ? 6 : 11;
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.46, 4.4, 7);
  trunkGeo.translate(0, 2.2, 0);
  const trunkInst = new THREE.InstancedMesh(trunkGeo, M.bark, canopyTrees.length);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;

  const branchGeo = new THREE.CylinderGeometry(0.08, 0.17, 2.3, 6);
  const branchInst = new THREE.InstancedMesh(branchGeo, M.bark, canopyTrees.length * 3);
  branchInst.castShadow = false;

  const cardGeo = new THREE.PlaneGeometry(3.9, 3.5);
  const leafInst = new THREE.InstancedMesh(cardGeo, M.foliage, canopyTrees.length * cardsPerTree);
  leafInst.castShadow = profile.id === 'high';
  leafInst.receiveShadow = true;

  let bIdx = 0;
  let lIdx = 0;
  const leafCol = new THREE.Color();

  canopyTrees.forEach(([x, z, s], i) => {
    const y = getHeight(x, z);
    const leanZ = (rnd() - 0.5) * 0.14;
    dummy.position.set(x, y - 0.08, z);
    dummy.rotation.set(0, rnd() * Math.PI * 2, leanZ);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    const topY = y + 4.4 * s;
    for (let b = 0; b < 3; b++) {
      const ba = (b / 3) * Math.PI * 2 + rnd() * 0.5;
      dummy.position.set(x + Math.cos(ba) * 0.65 * s, topY - 0.7 * s, z + Math.sin(ba) * 0.65 * s);
      dummy.rotation.set(Math.sin(ba) * 0.58, 0, -Math.cos(ba) * 0.58);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      branchInst.setMatrixAt(bIdx++, dummy.matrix);
    }

    for (let c = 0; c < cardsPerTree; c++) {
      const ca = rnd() * Math.PI * 2;
      const cr = rnd() * 2.15 * s;
      dummy.position.set(x + Math.cos(ca) * cr, topY + (rnd() * 1.75 - 0.25) * s, z + Math.sin(ca) * cr);
      dummy.rotation.set((rnd() - 0.5) * 0.9, rnd() * Math.PI, (rnd() - 0.5) * 0.6);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      leafInst.setMatrixAt(lIdx, dummy.matrix);
      leafCol.setHSL(0.24 + (rnd() - 0.5) * 0.06, 0.34 + rnd() * 0.16, 0.38 + rnd() * 0.14);
      leafInst.setColorAt(lIdx, leafCol);
      lIdx++;
    }
    addCollider({ x, z, r: 0.55 * s, topY: y + 4.4 * s, kind: 'cylinder' });
  });

  trunkInst.instanceMatrix.needsUpdate = true;
  branchInst.instanceMatrix.needsUpdate = true;
  leafInst.instanceMatrix.needsUpdate = true;
  if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
  group.add(trunkInst, branchInst, leafInst);

  // Instanced Palmyra Palm Trunks & Fan Fronds
  if (palms.length > 0) {
    const pTrunkGeo = new THREE.CylinderGeometry(0.14, 0.3, 9.6, 7);
    pTrunkGeo.translate(0, 4.8, 0);
    const pTrunkInst = new THREE.InstancedMesh(pTrunkGeo, M.bark, palms.length);
    pTrunkInst.castShadow = true;

    const frondsPerPalm = 10;
    const frondGeo = new THREE.PlaneGeometry(2.6, 3.2);
    frondGeo.translate(0, 1.3, 0);
    const frondInst = new THREE.InstancedMesh(frondGeo, M.palmFrond, palms.length * frondsPerPalm);
    frondInst.castShadow = false;

    let fIdx = 0;
    palms.forEach(([x, z, s], i) => {
      const y = getHeight(x, z);
      const tiltX = (rnd() - 0.5) * 0.1;
      dummy.position.set(x, y - 0.1, z);
      dummy.rotation.set(tiltX, rnd() * Math.PI * 2, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      pTrunkInst.setMatrixAt(i, dummy.matrix);

      const crownY = y + 9.4 * s;
      for (let f = 0; f < frondsPerPalm; f++) {
        const fa = (f / frondsPerPalm) * Math.PI * 2;
        dummy.position.set(x, crownY, z);
        dummy.rotation.order = 'YXZ';
        dummy.rotation.set(0.86 + (f % 2) * 0.28, fa, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        frondInst.setMatrixAt(fIdx++, dummy.matrix);
      }
      addCollider({ x, z, r: 0.42 * s, topY: crownY, kind: 'cylinder' });
    });

    pTrunkInst.instanceMatrix.needsUpdate = true;
    frondInst.instanceMatrix.needsUpdate = true;
    group.add(pTrunkInst, frondInst);
  }

  // --- 3. Instanced Alpha-Cutout Deccan Grass Tuft Cards ---
  const grassCount = profile.grassCount;
  const bladeGeo = new THREE.PlaneGeometry(0.92, 0.78);
  bladeGeo.translate(0, 0.36, 0);
  const grassInst = new THREE.InstancedMesh(bladeGeo, M.grassCard, grassCount);
  const color = new THREE.Color();
  let placedGrass = 0;
  for (let attempt = 0; attempt < grassCount * 3 && placedGrass < grassCount; attempt++) {
    const ang = rnd() * Math.PI * 2;
    const dist = 36 + rnd() * 118;
    const x = Math.cos(ang) * dist;
    const z = Math.sin(ang) * dist + 18;
    if (isClearZone(x, z, 2.2)) continue;
    const y = getHeight(x, z);
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, rnd() * Math.PI, (rnd() - 0.5) * 0.22);
    const s = 0.72 + rnd() * 0.85;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    grassInst.setMatrixAt(placedGrass, dummy.matrix);
    color.setHSL(0.16 + rnd() * 0.08, 0.34 + rnd() * 0.14, 0.72 + rnd() * 0.24);
    grassInst.setColorAt(placedGrass, color);
    placedGrass++;
  }
  grassInst.count = placedGrass;
  grassInst.instanceMatrix.needsUpdate = true;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  group.add(grassInst);

  return group;
}
