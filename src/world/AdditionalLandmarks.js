import * as THREE from 'three';

/**
 * Additional Kakatiya-era Telangana Landmarks:
 *  - Bhadrakali Temple & Lake (West-Southwest of Thousand Pillar Temple)
 *  - Pakhal Lake Bund & Sluice Gate Piers (East of Orugallu, Ganapatideva era)
 */
export function buildAdditionalLandmarks(texLib, addCollider, addInteractable, registerAnimatedWater) {
  const group = new THREE.Group();
  group.name = 'AdditionalLandmarks';
  const M = texLib.materials;

  // --- 1. BHADRAKALI TEMPLE & LAKE (-76, 0, 26) ---
  const bx = -76;
  const bz = 26;
  const bGroup = new THREE.Group();
  bGroup.position.set(bx, 0, bz);
  group.add(bGroup);

  // Shimmering Bhadrakali Lake sheet beside rocky shore
  const bLake = new THREE.Mesh(new THREE.CircleGeometry(24, 32), M.water);
  bLake.rotation.x = -Math.PI / 2;
  bLake.position.set(-14, 0.1, 14);
  bGroup.add(bLake);
  registerAnimatedWater(bLake);

  // Raised granite shrine terrace
  const bPlinth = new THREE.Mesh(new THREE.BoxGeometry(15, 0.9, 13), M.darkGranite);
  bPlinth.position.set(0, 0.45, 0);
  bPlinth.castShadow = true;
  bPlinth.receiveShadow = true;
  bGroup.add(bPlinth);
  addCollider({ minX: bx - 7.5, maxX: bx + 7.5, minZ: bz - 6.5, maxZ: bz + 6.5, topY: 0.9, kind: 'floor' });

  // Temple body & stepped Dravida-Kakatiya spire
  const bBody = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.4, 8.2), texLib.scaled('graniteWarm', 2, 1.5));
  bBody.position.set(0, 3.1, -1.2);
  bBody.castShadow = true;
  bBody.receiveShadow = true;
  bGroup.add(bBody);
  addCollider({ minX: bx - 4.7, maxX: bx + 4.7, minZ: bz - 5.4, maxZ: bz + 3.0, topY: 5.5, kind: 'solid' });

  // Ornate doorway facing East toward Orugallu
  const bDoor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.1, 0.45), M.dolerite);
  bDoor.position.set(0, 2.45, 2.95);
  bGroup.add(bDoor);
  const bPortal = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.35, 0.25), new THREE.MeshBasicMaterial({ color: '#1a0f0c' }));
  bPortal.position.set(0, 2.08, 3.1);
  bGroup.add(bPortal);

  // Stepped pyramidal brick-ochre shikhara
  for (let i = 0; i < 4; i++) {
    const w = 7.4 - i * 1.4;
    const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.85, w * 0.9), i % 2 ? M.relief : M.sandstoneGold);
    t.position.set(0, 5.7 + i * 0.88, -1.2);
    t.castShadow = true;
    bGroup.add(t);
  }
  const bKalasha = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.75, 0), new THREE.Vector2(0.85, 0.35),
    new THREE.Vector2(0.28, 0.85), new THREE.Vector2(0.06, 1.3)
  ], 10), M.bronze);
  bKalasha.position.set(0, 9.15, -1.2);
  bGroup.add(bKalasha);

  addInteractable({
    id: 'inspect_bhadrakali',
    x: bx,
    z: bz + 7.5,
    radius: 5.0,
    label: 'Inspect Bhadrakali Temple',
    title: 'Bhadrakali Temple & Lake',
    speaker: 'Warangal — Hanamkonda',
    role: 'Historical Site',
    en: 'Seated beside Bhadrakali Lake between Orugallu and Hanamkonda, the shrine celebrates the fierce guardian goddess linked with the Kakatiya dynasty’s spiritual heritage.',
    te: 'హనుమకొండ, ఓరుగల్లు మధ్య భద్రకాళి చెరువు ఒడ్డున వెలసిన ఈ ఆలయం కాకతీయుల ఆధ్యాత్మిక చరిత్రకు ప్రతీక.'
  });

  // --- 2. PAKHAL LAKE BUND & SLUICE GATE PIERS (112, 0, 56) ---
  const px = 112;
  const pz = 56;
  const pGroup = new THREE.Group();
  pGroup.position.set(px, 0, pz);
  group.add(pGroup);

  // Expansive shimmering Pakhal tank water
  const pWater = new THREE.Mesh(new THREE.CircleGeometry(36, 36), M.water);
  pWater.rotation.x = -Math.PI / 2;
  pWater.position.set(16, 0.08, 0);
  pGroup.add(pWater);
  registerAnimatedWater(pWater);

  // Long stone masonry embankment bund wall
  const bund = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.2, 54), texLib.scaled('darkGranite', 8, 1));
  bund.position.set(-16, 1.1, 0);
  bund.castShadow = true;
  bund.receiveShadow = true;
  pGroup.add(bund);
  addCollider({ minX: px - 18.4, maxX: px - 13.6, minZ: pz - 27, maxZ: pz + 27, topY: 2.2, kind: 'floor' });

  // Five historic irrigation sluice piers along the bund
  for (let s = -2; s <= 2; s++) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.6, 2.2), M.graniteWarm);
    pier.position.set(-16, 1.8, s * 9.5);
    pier.castShadow = true;
    pGroup.add(pier);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.35, 2.6), M.relief);
    cap.position.set(-16, 3.75, s * 9.5);
    pGroup.add(cap);
    // Wooden sluice gate bar
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.6, 0.35), M.wood);
    bar.position.set(-13.4, 1.5, s * 9.5);
    pGroup.add(bar);
  }

  addInteractable({
    id: 'inspect_pakhal',
    x: px - 22,
    z: pz,
    radius: 6.0,
    label: 'Inspect Pakhal Lake Bund',
    title: 'Pakhal Lake Irrigation Bund',
    speaker: 'Kakatiya Water Engineering',
    role: 'Documented Engineering (c. 1213 CE)',
    en: 'Commissioned under Kakatiya emperor Ganapatideva, Pakhal Lake and its stone bunds anchor the renowned chain-tank irrigation network that transformed arid Deccan plains into fertile paddy lands.',
    te: 'కాకతీయ చక్రవర్తి గణపతిదేవుని కాలంలో నిర్మితమైన పాఖాల చెరువు, దక్కన్ నేలను సస్యశ్యామలం చేసిన గొలుసుకట్టు చెరువుల ఇంజినీరింగ్ అద్భుతం.'
  });

  return group;
}
