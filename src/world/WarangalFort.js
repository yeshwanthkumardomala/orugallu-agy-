import * as THREE from 'three';

/**
 * Warangal Fort Gateways (Kakatiya Kala Toranas) & Fortified Bastion Complex.
 * Reconstructs the iconic twin-pillar stone gateways featuring stepped lintels,
 * upturned hansa (swan-tail) beam projections, lotus bud pendants, miniature
 * shikharas, and bastion perimeter walls.
 */
export function buildWarangalFort(texLib, addCollider, addInteractable, registerLamp) {
  const group = new THREE.Group();
  group.name = 'WarangalFort';
  const M = texLib.materials;
  const cx = 92;
  const cz = -48;
  group.position.set(cx, 0, cz);

  const wallMat = texLib.scaled('granite', 6, 2);
  const plinthMat = texLib.scaled('darkGranite', 4, 1);

  const buildTorana = (lx, lz, rotY) => {
    const t = new THREE.Group();
    t.position.set(lx, 0, lz);
    t.rotation.y = rotY;
    group.add(t);

    // Wide stepped bases & twin split granite pillar shafts
    [-3.15, 3.15].forEach((px) => {
      const base1 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.7, 2.5), plinthMat);
      base1.position.set(px, 0.35, 0);
      base1.castShadow = true;
      base1.receiveShadow = true;
      t.add(base1);

      const base2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 1.9), M.relief);
      base2.position.set(px, 1.2, 0);
      base2.castShadow = true;
      t.add(base2);

      // Characteristic split double-shaft Kakatiya Torana pillar
      [-0.46, 0.46].forEach((sub) => {
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.68, 5.4, 1.02), M.graniteWarm);
        shaft.position.set(px + sub, 4.4, 0);
        shaft.castShadow = true;
        shaft.receiveShadow = true;
        t.add(shaft);
      });

      // Outer stepped pilasters & carved bracket bands
      const midBand = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.42, 1.38), M.doleriteMatte);
      midBand.position.set(px, 4.2, 0);
      t.add(midBand);

      // Stepped capital & miniature shikhara turret on top of each pillar
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.6, 1.65), M.darkGranite);
      cap.position.set(px, 7.25, 0);
      cap.castShadow = true;
      t.add(cap);

      for (let tier = 0; tier < 3; tier++) {
        const tw = 1.65 - tier * 0.42;
        const turret = new THREE.Mesh(new THREE.BoxGeometry(tw, 0.56, tw * 0.8), tier % 2 ? M.relief : M.sandstoneGold);
        turret.position.set(px, 8.95 + tier * 0.58, 0);
        turret.castShadow = true;
        t.add(turret);
      }
      const kal = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 10), M.bronze);
      kal.position.set(px, 10.95, 0);
      t.add(kal);

      // World collider
      const wp = new THREE.Vector3(lx + px * Math.cos(rotY), 0, lz - px * Math.sin(rotY));
      addCollider({ x: cx + wp.x, z: cz + wp.z, r: 1.35, topY: 11, kind: 'cylinder' });
    });

    // Lower great crossbeam (lintel)
    const beam1 = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.82, 1.25), M.graniteWarm);
    beam1.position.set(0, 7.62, 0);
    beam1.castShadow = true;
    t.add(beam1);

    // Upper carved crossbeam extending outward for Hansa tails
    const beam2 = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.65, 1.15), M.relief);
    beam2.position.set(0, 8.35, 0);
    beam2.castShadow = true;
    t.add(beam2);

    // Hanging row of carved lotus bud pendants beneath great beam
    for (let i = -3; i <= 3; i++) {
      if (Math.abs(i) === 0) continue;
      const bud = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.62, 8), M.doleriteMatte);
      bud.rotation.x = Math.PI;
      bud.position.set(i * 0.76, 6.95, 0);
      t.add(bud);
    }

    // Iconic upturned Hansa (swan-tail foliage scroll) projections at both ends
    [-5.6, 5.6].forEach((ex) => {
      const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.24, 8, 14, Math.PI * 1.15), M.dolerite);
      scroll.position.set(ex, 8.85, 0);
      scroll.rotation.z = ex > 0 ? -0.35 : Math.PI - 0.85;
      scroll.castShadow = true;
      t.add(scroll);
    });

    // Central Raya-gaja-kesari stepped crown crest
    const crown = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 1.0), M.sandstoneGold);
    crown.position.set(0, 9.1, 0);
    crown.castShadow = true;
    t.add(crown);
    const finial = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0.5, 0), new THREE.Vector2(0.32, 0.55), new THREE.Vector2(0.06, 1.2)
    ], 10), M.bronze);
    finial.position.set(0, 9.55, 0);
    t.add(finial);
  };

  // Four cardinal Toranas integrated directly into the fort perimeter wall openings
  buildTorana(0, 25, 0); // South
  buildTorana(0, -25, 0); // North
  buildTorana(-25, 0, Math.PI / 2); // West
  buildTorana(25, 0, Math.PI / 2); // East

  // Flagstone inner royal court
  const court = new THREE.Mesh(new THREE.PlaneGeometry(52, 52), texLib.scaled('flagstone', 10, 10));
  court.rotation.x = -Math.PI / 2;
  court.position.y = 0.03;
  court.receiveShadow = true;
  group.add(court);

  // Outer defensive stone walls with projecting semi-circular bastions
  const addWall = (w, h, d, lx, lz) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    m.position.set(lx, h / 2, lz);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    // Merlon battlements
    const count = Math.floor((w > d ? w : d) / 2.8);
    for (let i = 0; i < count; i++) {
      const off = -(w > d ? w : d) / 2 + 1.4 + i * 2.8;
      const merl = new THREE.Mesh(new THREE.BoxGeometry(w > d ? 1.4 : d + 0.2, 0.9, w > d ? d + 0.2 : 1.4), plinthMat);
      merl.position.set(lx + (w > d ? off : 0), h + 0.45, lz + (w > d ? 0 : off));
      group.add(merl);
    }
    addCollider({
      minX: cx + lx - w / 2, maxX: cx + lx + w / 2,
      minZ: cz + lz - d / 2, maxZ: cz + lz + d / 2,
      topY: h, kind: 'solid'
    });
    // Subtle dark base grounding skirt along fort walls
    const skirt = new THREE.Mesh(
      new THREE.PlaneGeometry(w + 1.4, d + 1.4),
      new THREE.MeshBasicMaterial({ color: '#0d0906', transparent: true, opacity: 0.24, depthWrite: false })
    );
    skirt.rotation.x = -Math.PI / 2;
    skirt.position.set(lx, 0.04, lz);
    group.add(skirt);
  };

  // Flanking wall segments leave exact openings for all 4 cardinal Toranas
  addWall(20, 5.2, 2.2, -16, 25);
  addWall(20, 5.2, 2.2, 16, 25);
  addWall(20, 5.2, 2.2, -16, -25);
  addWall(20, 5.2, 2.2, 16, -25);
  addWall(2.2, 5.2, 20, -25, -16);
  addWall(2.2, 5.2, 20, -25, 16);
  addWall(2.2, 5.2, 20, 25, -16);
  addWall(2.2, 5.2, 20, 25, 16);

  // Corner bastions
  [[-25, 25], [25, 25], [-25, -25], [25, -25]].forEach(([bx, bz]) => {
    const bast = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.7, 6.2, 14), wallMat);
    bast.position.set(bx, 3.1, bz);
    bast.castShadow = true;
    bast.receiveShadow = true;
    group.add(bast);
    addCollider({ x: cx + bx, z: cz + bz, r: 4.5, topY: 6.2, kind: 'cylinder' });
  });

  // Central carved royal dais inside fort court
  const dais = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.8, 8.5), plinthMat);
  dais.position.set(0, 0.4, 0);
  dais.receiveShadow = true;
  dais.castShadow = true;
  group.add(dais);
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 3.2), M.relief);
  pedestal.position.set(0, 1.25, 0);
  group.add(pedestal);
  registerLamp(new THREE.Vector3(cx - 5.5, 2.2, cz + 18.5));
  registerLamp(new THREE.Vector3(cx + 5.5, 2.2, cz + 18.5));

  // War Drum pedestal to launch the 3-Wave Siege Defense Chapter!
  const warDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 1.05, 12), M.wood);
  warDrum.position.set(-7.5, 0.525, 12.0);
  warDrum.castShadow = true;
  group.add(warDrum);
  const drumSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.08, 12), M.clothCrimson);
  drumSkin.position.set(-7.5, 1.08, 12.0);
  group.add(drumSkin);

  addInteractable({
    id: 'start_siege',
    x: cx - 7.5,
    z: cz + 12.0,
    radius: 4.0,
    label: 'Sound War Drum (3-Wave Siege)',
    title: 'Warangal Siege Defense',
    speaker: 'Kakatiya Garrison',
    role: 'Battle Event',
    en: '',
    te: ''
  });

  // Repairable stone breach pile inside South Torana
  const breach = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 1), M.granite);
  breach.position.set(6.5, 0.5, 16.5);
  breach.scale.set(1.4, 0.7, 1.0);
  group.add(breach);
  addInteractable({
    id: 'repair_gate',
    x: cx + 6.5,
    z: cz + 16.5,
    radius: 3.8,
    label: 'Repair Torana Breach',
    title: 'Stone Masonry Repair',
    speaker: 'Warangal Fort',
    role: 'Siege Defense',
    en: '',
    te: ''
  });

  addInteractable({
    id: 'inspect_torana',
    x: cx,
    z: cz + 21.5,
    radius: 5.5,
    label: 'Inspect Kakatiya Torana',
    title: 'Kakatiya Kala Torana',
    speaker: 'Warangal Fort',
    role: 'Documented Monument',
    en: 'The iconic gateways of Orugallu feature split granite pillars, lotus pendants, upturned hansa (swan-tail) beam scrolls, and stepped miniature towers. Four cardinal Toranas framed the lost Swayambhu Shiva complex.',
    te: 'ఓరుగల్లు కోటలోని ఈ కాకతీయ కీర్తి తోరణాలు రెండు స్తంభాల శైలి, హంస తోకల వంపులు, తామర మొగ్గల నగిషీలతో ప్రపంచ ప్రసిద్ధి పొందాయి.'
  });

  return group;
}
