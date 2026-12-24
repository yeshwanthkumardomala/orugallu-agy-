import * as THREE from 'three';

/**
 * Sculpted, anatomically tapered Kakatiya warrior rig (no boxy hands/feet/limbs!).
 * Built with LatheGeometry ribcage/waist/limbs/pleated dhoti, layered curved
 * bronze lamellar pauldrons, woven pagadi turban folds, sculpted brow/nose/jaw,
 * curved leaf-bladed khanda sword with disc pommel, studded brass-rimmed shield,
 * flowing multi-segment cape, and grounded contact shadow disc.
 */
function buildContactShadow(radius = 0.62) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(8,6,4,0.58)');
  g.addColorStop(0.55, 'rgba(8,6,4,0.28)');
  g.addColorStop(1, 'rgba(8,6,4,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.03;
  return mesh;
}

export function buildWarriorRig(texLib, opts = {}) {
  const M = texLib.materials;
  const skinMat = new THREE.MeshStandardMaterial({
    color: opts.skinColor || '#8d5939',
    roughness: 0.54,
    metalness: 0.03
  });
  const armorMat = opts.armorMat || M.armorLamellar || M.bronze;
  const trimBronze = M.brassLamp || M.bronze;
  const clothMat = opts.clothMat || M.clothCrimson;
  const sashMat = opts.sashMat || M.clothSaffron;
  const dhotiMat = opts.dhotiMat || M.clothCream;
  const hairMat = new THREE.MeshStandardMaterial({ color: '#19110c', roughness: 0.78 });

  const root = new THREE.Group();
  // Grounded contact AO shadow right beneath feet
  root.add(buildContactShadow(0.68));

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  // Flared pleated silk dhoti / waist-skirt (LatheGeometry silhouette!)
  const dhotiPts = [
    new THREE.Vector2(0.29, 0.56), new THREE.Vector2(0.27, 0.68),
    new THREE.Vector2(0.24, 0.84), new THREE.Vector2(0.21, 0.96),
    new THREE.Vector2(0.23, 1.04)
  ];
  const dhoti = new THREE.Mesh(new THREE.LatheGeometry(dhotiPts, 16), dhotiMat);
  dhoti.scale.set(1.04, 1, 0.88);
  dhoti.castShadow = true;
  dhoti.receiveShadow = true;
  bodyPivot.add(dhoti);

  // Heavy embossed leather & bronze waistband (kamarbandh)
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.045, 8, 18), M.leather);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.08, 0.9, 1);
  belt.position.y = 1.03;
  bodyPivot.add(belt);
  const buckle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 12), trimBronze);
  buckle.rotation.x = Math.PI / 2;
  buckle.position.set(0, 1.03, 0.21);
  bodyPivot.add(buckle);

  // Front pleated crimson cloth panel (uttarīya drape)
  const drapeShape = new THREE.Shape();
  drapeShape.moveTo(-0.11, 0);
  drapeShape.lineTo(0.11, 0);
  drapeShape.lineTo(0.15, -0.44);
  drapeShape.quadraticCurveTo(0, -0.49, -0.15, -0.44);
  drapeShape.closePath();
  const drape = new THREE.Mesh(
    new THREE.ExtrudeGeometry(drapeShape, { depth: 0.025, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008 }),
    clothMat
  );
  drape.position.set(0, 1.01, 0.19);
  drape.rotation.x = -0.06;
  drape.castShadow = true;
  bodyPivot.add(drape);

  // Spine / Tapered Anatomical Torso
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 1.06;
  bodyPivot.add(torsoPivot);

  const chestPts = [
    new THREE.Vector2(0.19, 0.0), new THREE.Vector2(0.20, 0.14),
    new THREE.Vector2(0.24, 0.28), new THREE.Vector2(0.27, 0.42),
    new THREE.Vector2(0.16, 0.50), new THREE.Vector2(0.09, 0.54)
  ];
  const cuirass = new THREE.Mesh(new THREE.LatheGeometry(chestPts, 18), armorMat);
  cuirass.scale.set(1.08, 1.0, 0.78);
  cuirass.castShadow = true;
  cuirass.receiveShadow = true;
  torsoPivot.add(cuirass);

  // Bronze breastplate rim & central sun medallion emblem
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.026, 8, 18), trimBronze);
  collar.rotation.x = Math.PI / 2 - 0.1;
  collar.position.set(0, 0.49, 0.02);
  torsoPivot.add(collar);
  const chestMedallion = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.032, 16), trimBronze);
  chestMedallion.rotation.x = Math.PI / 2;
  chestMedallion.position.set(0, 0.34, 0.19);
  torsoPivot.add(chestMedallion);

  // Layered curved shoulder pauldrons (2 overlapping plates per side!)
  [-1, 1].forEach((side) => {
    const p1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.135, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      armorMat
    );
    p1.position.set(side * 0.28, 0.42, 0);
    p1.rotation.z = side * -0.58;
    p1.castShadow = true;
    torsoPivot.add(p1);
    const p2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.115, 0.016, 6, 14),
      trimBronze
    );
    p2.position.set(side * 0.31, 0.37, 0);
    p2.rotation.y = Math.PI / 2;
    p2.rotation.z = side * 0.5;
    torsoPivot.add(p2);
  });

  // Diagonal woven silk angavastram sash
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.034, 6, 20), sashMat);
  sash.position.set(0, 0.28, 0);
  sash.rotation.set(0.25, 0.12, 0.72);
  sash.scale.set(1.08, 1.0, 0.86);
  torsoPivot.add(sash);

  // Flowing two-part split cape tail
  const capeTail = new THREE.Group();
  capeTail.position.set(0, 0.46, -0.18);
  const capeGeo = new THREE.PlaneGeometry(0.36, 0.88, 2, 4);
  capeGeo.translate(0, -0.44, 0);
  const capeMesh = new THREE.Mesh(capeGeo, clothMat.clone());
  capeMesh.material.side = THREE.DoubleSide;
  capeMesh.castShadow = true;
  capeTail.add(capeMesh);
  const capeHem = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.015), sashMat);
  capeHem.position.set(0, -0.86, 0);
  capeTail.add(capeHem);
  torsoPivot.add(capeTail);

  // Neck & Sculpted Head
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.53;
  torsoPivot.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.098, 0.15, 12), skinMat);
  neck.position.y = 0.05;
  headPivot.add(neck);

  // Sculpted egg-shaped cranium with tapered chin & jaw
  const headGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.068, 0.03),
    new THREE.Vector2(0.112, 0.10), new THREE.Vector2(0.132, 0.19),
    new THREE.Vector2(0.128, 0.27), new THREE.Vector2(0.092, 0.32),
    new THREE.Vector2(0.01, 0.34)
  ], 18);
  const head = new THREE.Mesh(
    headGeo,
    opts.useFaceTex && M.warriorFace ? M.warriorFace : skinMat
  );
  head.position.y = 0.08;
  head.rotation.y = -Math.PI / 2;
  head.scale.set(0.95, 1.0, 1.04);
  head.castShadow = true;
  headPivot.add(head);

  // Subtle sculpted nose bridge & ears
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.065, 6), skinMat);
  nose.rotation.x = Math.PI * 0.6;
  nose.position.set(0, 0.225, 0.138);
  headPivot.add(nose);
  [-0.122, 0.122].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), skinMat);
    ear.scale.set(0.45, 1.15, 0.72);
    ear.position.set(ex, 0.23, 0);
    headPivot.add(ear);
  });

  // Trimmed beard along jawline
  const beard = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 10, 8, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
    hairMat
  );
  beard.position.set(0, 0.175, 0.045);
  beard.scale.set(1.02, 0.85, 0.96);
  headPivot.add(beard);

  // Layered Kakatiya wrapped Pagadi / Bronze Helm vs Hair Topknot
  if (!opts.noHelmet) {
    const helm = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.138, 0), new THREE.Vector2(0.145, 0.06),
        new THREE.Vector2(0.128, 0.14), new THREE.Vector2(0.075, 0.19),
        new THREE.Vector2(0.022, 0.25)
      ], 16),
      armorMat
    );
    helm.position.set(0, 0.29, -0.005);
    helm.castShadow = true;
    headPivot.add(helm);
    // Double wrapped silk turban folds around helmet brow
    const fold1 = new THREE.Mesh(new THREE.TorusGeometry(0.136, 0.032, 8, 18), sashMat);
    fold1.position.set(0, 0.305, -0.005);
    fold1.rotation.x = Math.PI / 2 - 0.14;
    headPivot.add(fold1);
    const fold2 = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.028, 8, 18), clothMat);
    fold2.position.set(0, 0.325, -0.005);
    fold2.rotation.x = Math.PI / 2 + 0.08;
    headPivot.add(fold2);
    // Brass finial crest & brow plate
    const crest = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0.035, 0), new THREE.Vector2(0.022, 0.07), new THREE.Vector2(0.004, 0.16)
    ], 10), trimBronze);
    crest.position.set(0, 0.51, 0.0);
    headPivot.add(crest);
  } else {
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.138, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairMat
    );
    hair.position.set(0, 0.27, -0.01);
    headPivot.add(hair);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), hairMat);
    bun.position.set(0, 0.37, -0.095);
    headPivot.add(bun);
  }

  // Tapered Muscular Arms + Leather/Bronze Vambrace + Rounded Hands
  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.31, 0.40, 0);
    torsoPivot.add(shoulder);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.06, 0.29, 10), skinMat);
    upper.position.y = -0.145;
    upper.castShadow = true;
    shoulder.add(upper);

    // Bronze bicep armlet (baju-bandh)
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 6, 12), trimBronze);
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.11;
    shoulder.add(band);

    const elbow = new THREE.Group();
    elbow.position.y = -0.30;
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.044, 0.27, 10), M.leather);
    forearm.position.y = -0.135;
    forearm.castShadow = true;
    elbow.add(forearm);

    const wrist = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.011, 6, 10), trimBronze);
    wrist.rotation.x = Math.PI / 2;
    wrist.position.y = -0.25;
    elbow.add(wrist);

    const hand = new THREE.Group();
    hand.position.y = -0.29;
    elbow.add(hand);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), skinMat);
    palm.scale.set(0.85, 1.0, 1.15);
    hand.add(palm);

    return { shoulder, elbow, hand };
  };

  const armR = makeArm(1);
  const armL = makeArm(-1);

  // Tapered Muscular Legs + Leather Greaves + Sculpted Curved-Toe Mojari Sandals
  const makeLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.125, 0.85, 0);
    bodyPivot.add(hip);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.072, 0.39, 12), dhotiMat);
    thigh.position.y = -0.195;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.40;
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.066, 8, 8), trimBronze);
    kneeCap.position.z = 0.025;
    knee.add(kneeCap);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.38, 10), M.leather);
    shin.position.y = -0.19;
    shin.castShadow = true;
    knee.add(shin);

    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.15, 6, 8), M.leather);
    foot.rotation.x = Math.PI / 2;
    foot.position.set(0, -0.39, 0.06);
    foot.scale.set(1.05, 1.0, 0.72);
    foot.castShadow = true;
    knee.add(foot);

    return { hip, knee };
  };

  const legR = makeLeg(1);
  const legL = makeLeg(-1);

  // --- Detailed Weapons ---
  // 1. Deccan Khanda Sword (curved beveled blade + brass basket guard + spike pommel)
  const sword = new THREE.Group();
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.2, 8), M.leather);
  sword.add(hilt);
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), trimBronze);
  pommel.position.y = -0.11;
  sword.add(pommel);
  const guard = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.015, 6, 12, Math.PI), trimBronze);
  guard.rotation.z = Math.PI / 2;
  guard.position.set(0.015, 0.05, 0);
  sword.add(guard);
  const cross = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 0.048), trimBronze);
  cross.position.y = 0.1;
  sword.add(cross);
  const bShape = new THREE.Shape();
  bShape.moveTo(-0.026, 0);
  bShape.lineTo(0.026, 0);
  bShape.lineTo(0.042, 0.72);
  bShape.lineTo(0.018, 0.96);
  bShape.lineTo(0, 1.05);
  bShape.lineTo(-0.022, 0.94);
  bShape.lineTo(-0.03, 0.65);
  bShape.closePath();
  const blade = new THREE.Mesh(
    new THREE.ExtrudeGeometry(bShape, { depth: 0.01, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004 }),
    M.steel
  );
  blade.position.set(0, 0.11, -0.005);
  blade.castShadow = true;
  sword.add(blade);
  sword.rotation.x = Math.PI / 2;
  sword.position.set(0, -0.02, 0.06);
  armR.hand.add(sword);

  // 2. Kakatiya War Spear (Bhalla) with brass ferrule & ribbed leaf head
  const spear = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 2.38, 10), M.wood);
  shaft.position.y = 0.55;
  shaft.castShadow = true;
  spear.add(shaft);
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.18, 8), trimBronze);
  ferrule.position.y = 1.66;
  spear.add(ferrule);
  const spearHead = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.36, 4), M.steel);
  spearHead.scale.set(1.0, 1.0, 0.38);
  spearHead.position.y = 1.92;
  spear.add(spearHead);
  spear.rotation.x = Math.PI / 2;
  spear.visible = false;
  armR.hand.add(spear);

  // 3. Composite Horn Bow
  const bow = new THREE.Group();
  const bowLimb = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.026, 8, 22, Math.PI * 1.16), M.wood);
  bowLimb.rotation.z = -Math.PI * 0.58;
  bowLimb.castShadow = true;
  bow.add(bowLimb);
  const bowStr = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.12, 4), M.clothCream);
  bowStr.position.x = -0.14;
  bow.add(bowStr);
  bow.rotation.y = Math.PI / 2;
  bow.visible = false;
  armL.hand.add(bow);

  // 4. Ornate Round Hide & Brass Kakatiya Dhal Shield (4 brass bosses + rim!)
  const shield = new THREE.Group();
  const shieldDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.34, 0.06, 22), M.leather);
  shieldDisc.rotation.x = Math.PI / 2;
  shieldDisc.castShadow = true;
  shield.add(shieldDisc);
  const shieldRim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.022, 8, 24), trimBronze);
  shieldRim.position.z = 0.02;
  shield.add(shieldRim);
  const centerBoss = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), trimBronze);
  centerBoss.scale.set(1, 1, 0.48);
  centerBoss.position.z = 0.035;
  shield.add(centerBoss);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), trimBronze);
    stud.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.036);
    stud.scale.set(1, 1, 0.5);
    shield.add(stud);
  }
  shield.position.set(-0.08, 0.02, 0.14);
  armL.elbow.add(shield);

  return {
    root,
    bodyPivot,
    torsoPivot,
    headPivot,
    capeTail,
    armR,
    armL,
    legR,
    legL,
    weapons: { sword, spear, bow, shield }
  };
}

export class Player {
  constructor(scene, texLib, audio) {
    this.scene = scene;
    this.texLib = texLib;
    this.audio = audio;

    this.rig = buildWarriorRig(texLib, {
      clothMat: texLib.materials.clothCrimson,
      sashMat: texLib.materials.clothSaffron,
      armorMat: texLib.materials.armorLamellar || texLib.materials.bronze,
      useFaceTex: true
    });
    this.mesh = this.rig.root;
    this.mesh.position.set(0, 0, 82);
    this.mesh.rotation.y = Math.PI;
    this.scene.add(this.mesh);

    this.velocity = new THREE.Vector3();
    this.yaw = Math.PI;
    this.grounded = true;
    this.maxHealth = 100;
    this.health = 100;
    this.maxStamina = 100;
    this.stamina = 100;
    this.weapon = 'sword';
    this.blocking = false;
    this.aiming = false;
    this.mounted = false;
    this.dead = false;

    this.animTime = 0;
    this.stepTimer = 0;
    this.attackTimer = 0;
    this.attackDuration = 0;
    this.attackType = 'none';
    this.attackHitApplied = false;
    this.dodgeTimer = 0;
    this.dodgeDir = new THREE.Vector3();
    this.hitFlash = 0;
    this.comboStep = 0;
    this.invulnerableTimer = 0;
    this.blockWindowTimer = 0;
    this.slashArcTrigger = null;
  }

  get position() {
    return this.mesh.position;
  }

  setWeapon(type) {
    if (!['sword', 'spear', 'bow'].includes(type)) return;
    this.weapon = type;
    this.rig.weapons.sword.visible = type === 'sword';
    this.rig.weapons.spear.visible = type === 'spear';
    this.rig.weapons.bow.visible = type === 'bow';
    this.rig.weapons.shield.visible = type !== 'bow';
    this.audio.playClick();
  }

  cycleWeapon() {
    const order = ['sword', 'spear', 'bow'];
    const next = order[(order.indexOf(this.weapon) + 1) % order.length];
    this.setWeapon(next);
    return next;
  }

  triggerAttack(heavy = false) {
    if (this.dead || this.dodgeTimer > 0) return false;
    if (this.weapon === 'bow') return false;
    if (this.attackTimer > 0.14) return false;
    const cost = heavy ? 24 : 14;
    if (this.stamina < cost) return false;
    this.stamina -= cost;
    this.attackType = heavy ? 'heavy' : 'light';
    this.attackDuration = heavy ? 0.56 : 0.36;
    if (this.weapon === 'spear') this.attackDuration += 0.08;
    this.attackTimer = this.attackDuration;
    this.attackHitApplied = false;
    this.comboStep = (this.comboStep + 1) % 3;
    this.audio.playSwing(heavy || this.comboStep === 2);
    if (this.slashArcTrigger) {
      this.slashArcTrigger(this.position, this.yaw, heavy || this.comboStep === 2, this.comboStep);
    }
    return true;
  }

  triggerDodge(moveDir) {
    if (this.dead || this.dodgeTimer > 0) return false;
    if (this.stamina < 22) return false;
    this.stamina -= 22;
    this.dodgeTimer = 0.42;
    this.invulnerableTimer = 0.36;
    if (moveDir.lengthSq() > 0.01) {
      this.dodgeDir.copy(moveDir).normalize();
    } else {
      this.dodgeDir.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    }
    this.audio.playSwing(false);
    return true;
  }

  triggerJump() {
    if (this.dead || !this.grounded) return false;
    this.velocity.y = 7.4;
    this.grounded = false;
    return true;
  }

  takeDamage(amount) {
    if (this.dead || this.invulnerableTimer > 0) return { hit: false, blocked: false, parried: false };
    if (this.blocking && this.weapon !== 'bow' && this.stamina >= 6) {
      const isParry = this.blockWindowTimer > 0;
      if (isParry) {
        this.stamina = Math.min(this.maxStamina, this.stamina + 18);
        this.audio.playTempleBell();
        return { hit: true, blocked: true, parried: true };
      }
      this.stamina = Math.max(0, this.stamina - 10);
      this.audio.playBlock();
      return { hit: true, blocked: true, parried: false };
    }
    this.health = Math.max(0, this.health - amount);
    this.hitFlash = 0.35;
    this.audio.playHit(amount >= 18);
    if (this.health <= 0) this.dead = true;
    return { hit: true, blocked: false, parried: false };
  }

  respawn(x = 0, z = 82) {
    this.dead = false;
    this.health = this.maxHealth;
    this.stamina = this.maxStamina;
    this.mesh.position.set(x, 0, z);
    this.yaw = Math.PI;
    this.mesh.rotation.y = this.yaw;
    this.velocity.set(0, 0, 0);
    this.attackTimer = 0;
    this.dodgeTimer = 0;
    this.rig.bodyPivot.rotation.set(0, 0, 0);
    this.rig.bodyPivot.position.set(0, 0, 0);
  }

  update(dt, input, cameraYaw, world, lockTarget = null) {
    this.animTime += dt;
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;
    if (this.hitFlash > 0) this.hitFlash -= dt;

    if (this.dead) {
      this.rig.bodyPivot.rotation.x = THREE.MathUtils.lerp(this.rig.bodyPivot.rotation.x, -Math.PI / 2.1, dt * 4);
      this.rig.bodyPivot.position.y = THREE.MathUtils.lerp(this.rig.bodyPivot.position.y, 0.25, dt * 4);
      return;
    }

    if (this.attackTimer <= 0 && this.dodgeTimer <= 0) {
      const regen = this.blocking ? 6 : 22;
      this.stamina = Math.min(this.maxStamina, this.stamina + regen * dt);
    }

    const wasBlocking = this.blocking;
    this.blocking = input.block && this.weapon !== 'bow' && this.attackTimer <= 0;
    if (this.blocking && !wasBlocking) this.blockWindowTimer = 0.28;
    if (this.blockWindowTimer > 0) this.blockWindowTimer = Math.max(0, this.blockWindowTimer - dt);
    this.aiming = input.block && this.weapon === 'bow';

    const forward = new THREE.Vector3(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
    const right = new THREE.Vector3(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));
    const moveDir = new THREE.Vector3();
    moveDir.addScaledVector(forward, input.moveY);
    moveDir.addScaledVector(right, input.moveX);
    const moving = moveDir.lengthSq() > 0.01;
    if (moving) moveDir.normalize();

    if (this.dodgeTimer > 0) {
      this.dodgeTimer -= dt;
      this.mesh.position.addScaledVector(this.dodgeDir, 11.2 * dt);
      this.yaw = Math.atan2(this.dodgeDir.x, this.dodgeDir.z);
    } else {
      const sprinting = input.sprint && moving && !this.blocking && !this.aiming && this.stamina > 6;
      if (sprinting && !this.mounted) this.stamina = Math.max(0, this.stamina - 10 * dt);
      const speed = this.mounted
        ? (sprinting ? 16.5 : 9.8)
        : this.attackTimer > 0 ? 1.8 : this.blocking || this.aiming ? 2.8 : sprinting ? 9.4 : 6.0;
      if (moving) {
        this.mesh.position.addScaledVector(moveDir, speed * dt);
        const targetYaw = lockTarget
          ? Math.atan2(lockTarget.position.x - this.mesh.position.x, lockTarget.position.z - this.mesh.position.z)
          : this.aiming
            ? Math.atan2(forward.x, forward.z)
            : Math.atan2(moveDir.x, moveDir.z);
        this.yaw = lerpAngle(this.yaw, targetYaw, dt * 11);
      } else if (lockTarget) {
        const targetYaw = Math.atan2(lockTarget.position.x - this.mesh.position.x, lockTarget.position.z - this.mesh.position.z);
        this.yaw = lerpAngle(this.yaw, targetYaw, dt * 10);
      } else if (this.aiming) {
        this.yaw = lerpAngle(this.yaw, Math.atan2(forward.x, forward.z), dt * 12);
      }

      if (moving && this.grounded) {
        this.stepTimer -= dt * (sprinting ? 1.45 : 1.0);
        if (this.stepTimer <= 0) {
          this.stepTimer = 0.36;
          this.audio.playFootstep(world.isOnStone(this.mesh.position.x, this.mesh.position.z));
        }
      }
    }

    this.velocity.y -= 20 * dt;
    this.mesh.position.y += this.velocity.y * dt;
    world.resolveHorizontalCollision(this.mesh.position, 0.45);
    const floorY = world.getFloorHeight(this.mesh.position.x, this.mesh.position.z, this.mesh.position.y);
    if (this.mesh.position.y <= floorY) {
      this.mesh.position.y = floorY;
      this.velocity.y = 0;
      this.grounded = true;
    } else {
      this.grounded = false;
    }

    this.mesh.rotation.y = this.yaw;
    if (this.attackTimer > 0) this.attackTimer = Math.max(0, this.attackTimer - dt);
    this._animateRig(moving, input.sprint && !this.blocking && this.stamina > 6);
  }

  _animateRig(moving, sprinting) {
    const r = this.rig;
    const t = this.animTime;

    r.capeTail.rotation.x = 0.14 + (moving ? (sprinting ? 0.65 : 0.38) : 0.05) + Math.sin(t * 5.2) * 0.07;

    if (this.dodgeTimer > 0) {
      const p = 1 - this.dodgeTimer / 0.42;
      r.bodyPivot.rotation.x = Math.sin(p * Math.PI) * 0.9;
      r.bodyPivot.position.y = Math.sin(p * Math.PI) * 0.25 - 0.12;
      r.legR.hip.rotation.x = 0.8;
      r.legL.hip.rotation.x = -0.6;
      return;
    }
    r.bodyPivot.rotation.x = 0;
    r.bodyPivot.position.y = 0;

    if (this.mounted) {
      r.legR.hip.rotation.x = -0.85;
      r.legL.hip.rotation.x = -0.85;
      r.legR.knee.rotation.x = 0.95;
      r.legL.knee.rotation.x = 0.95;
      r.torsoPivot.rotation.x = moving ? 0.14 : 0.04;
      r.bodyPivot.position.y = moving ? Math.abs(Math.sin(t * 10)) * 0.08 : 0;
    } else if (!this.grounded) {
      r.legR.hip.rotation.x = -0.4;
      r.legL.hip.rotation.x = 0.35;
      r.torsoPivot.rotation.x = 0.1;
    } else if (moving) {
      const freq = sprinting ? 12.5 : 8.8;
      const amp = sprinting ? 0.72 : 0.48;
      const s = Math.sin(t * freq);
      r.legR.hip.rotation.x = s * amp;
      r.legL.hip.rotation.x = -s * amp;
      r.legR.knee.rotation.x = Math.max(0, -s) * 0.55;
      r.legL.knee.rotation.x = Math.max(0, s) * 0.55;
      r.bodyPivot.position.y = Math.abs(Math.cos(t * freq)) * (sprinting ? 0.08 : 0.04);
      r.torsoPivot.rotation.x = sprinting ? 0.18 : 0.07;
      r.armL.shoulder.rotation.x = s * amp * 0.5;
      r.armR.shoulder.rotation.x = -s * amp * 0.5;
    } else {
      const breath = Math.sin(t * 2.1);
      r.legR.hip.rotation.x = 0;
      r.legL.hip.rotation.x = 0;
      r.legR.knee.rotation.x = 0;
      r.legL.knee.rotation.x = 0;
      r.torsoPivot.rotation.x = breath * 0.02;
      r.armR.shoulder.rotation.x = 0.06 + breath * 0.03;
      r.armL.shoulder.rotation.x = 0.06 - breath * 0.03;
      r.armR.shoulder.rotation.z = -0.14;
      r.armL.shoulder.rotation.z = 0.14;
    }

    if (this.attackTimer > 0) {
      const prog = 1 - this.attackTimer / this.attackDuration;
      if (this.weapon === 'spear') {
        const thrust = Math.sin(prog * Math.PI);
        r.torsoPivot.rotation.y = -0.3 + thrust * 0.45;
        r.armR.shoulder.rotation.x = -Math.PI * 0.46;
        r.armR.shoulder.rotation.z = -0.1;
        r.armR.elbow.rotation.x = -0.2 * (1 - thrust);
        r.bodyPivot.position.z = thrust * 0.28;
      } else {
        const heavy = this.attackType === 'heavy';
        const swing = Math.sin(prog * Math.PI);
        const dir = this.comboStep === 1 ? -1 : 1;
        r.torsoPivot.rotation.y = heavy ? -0.95 + swing * 2.0 : dir * (-0.65 + swing * 1.45);
        r.armR.shoulder.rotation.x = heavy ? -2.2 + swing * 2.6 : -1.55 + swing * 1.85;
        r.armR.shoulder.rotation.z = heavy ? 0.2 : dir * (-0.4 + swing * 0.8);
        r.armR.elbow.rotation.x = -0.28;
      }
    } else if (this.blocking) {
      r.torsoPivot.rotation.y = 0.35;
      r.armL.shoulder.rotation.x = -1.2;
      r.armL.shoulder.rotation.z = 0.45;
      r.armL.elbow.rotation.x = -0.65;
      r.bodyPivot.position.z = 0;
    } else if (this.aiming) {
      r.torsoPivot.rotation.y = 0.45;
      r.armL.shoulder.rotation.x = -1.48;
      r.armL.shoulder.rotation.z = 0.08;
      r.armR.shoulder.rotation.x = -1.35;
      r.armR.elbow.rotation.x = -0.9;
    } else {
      r.torsoPivot.rotation.y = 0;
      r.armR.elbow.rotation.x = -0.28;
      r.armL.elbow.rotation.x = -0.25;
      r.bodyPivot.position.z = 0;
    }
  }
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * Math.min(1, t);
}
