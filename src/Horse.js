import * as THREE from 'three';

/**
 * Mountable Deccan / Marwari Warhorse.
 * Features articulated 4-leg galloping gait, arched neck, curved inward ears,
 * flowing mane & tail, leather saddle, crimson Kakatiya caparison saddlecloth,
 * and brass bridle fittings. Press H (or mobile HRS button) to summon & mount!
 */
export class Horse {
  constructor(scene, texLib) {
    this.scene = scene;
    this.mounted = false;
    this.yaw = Math.PI;
    this.animTime = 0;

    const coatMat = new THREE.MeshStandardMaterial({ color: '#4d3322', roughness: 0.72, metalness: 0.04 });
    const hairMat = new THREE.MeshStandardMaterial({ color: '#1b120d', roughness: 0.9 });
    const clothMat = texLib.materials.clothCrimson;
    const brassMat = texLib.materials.bronze;
    const leatherMat = texLib.materials.leather;

    this.mesh = new THREE.Group();
    this.mesh.position.set(4.5, 0, 81);
    scene.add(this.mesh);

    this.bodyPivot = new THREE.Group();
    this.mesh.add(this.bodyPivot);

    // Muscular barrel torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.25, 10, 14), coatMat);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, 1.32, 0);
    torso.castShadow = true;
    torso.receiveShadow = true;
    this.bodyPivot.add(torso);

    // Royal crimson Kakatiya saddlecloth & leather saddle
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.42, 0.92), clothMat);
    blanket.position.set(0, 1.56, -0.04);
    blanket.castShadow = true;
    this.bodyPivot.add(blanket);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.56), leatherMat);
    saddle.position.set(0, 1.82, -0.04);
    this.bodyPivot.add(saddle);
    // Brass saddle trim & stirrups
    [-0.36, 0.36].forEach((sx) => {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.65), brassMat);
      trim.position.set(sx * 1.38, 1.48, -0.04);
      this.bodyPivot.add(trim);
    });

    // Arched proud neck
    this.neckPivot = new THREE.Group();
    this.neckPivot.position.set(0, 1.52, 0.66);
    this.bodyPivot.add(this.neckPivot);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.96, 12), coatMat);
    neck.position.set(0, 0.4, 0.22);
    neck.rotation.x = 0.52;
    neck.castShadow = true;
    this.neckPivot.add(neck);

    // Flowing mane ridge
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.24), hairMat);
    mane.position.set(0, 0.45, 0.04);
    mane.rotation.x = 0.52;
    this.neckPivot.add(mane);

    // Sculpted equine head & snout
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.66), coatMat);
    head.position.set(0, 0.78, 0.66);
    head.rotation.x = 0.35;
    head.castShadow = true;
    this.neckPivot.add(head);

    // Brass bridle band
    const bridle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 6, 12), brassMat);
    bridle.position.set(0, 0.76, 0.76);
    bridle.rotation.x = 0.35;
    this.neckPivot.add(bridle);

    // Curved Marwari-style ears
    [-0.1, 0.1].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.22, 6), coatMat);
      ear.position.set(ex, 0.98, 0.46);
      ear.rotation.z = ex > 0 ? 0.22 : -0.22;
      this.neckPivot.add(ear);
    });

    // Flowing tail
    this.tailPivot = new THREE.Group();
    this.tailPivot.position.set(0, 1.48, -0.92);
    this.bodyPivot.add(this.tailPivot);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.92, 8), hairMat);
    tail.position.set(0, -0.44, -0.14);
    tail.rotation.x = 2.8;
    this.tailPivot.add(tail);

    // Four articulated legs
    const makeLeg = (lx, lz) => {
      const pivot = new THREE.Group();
      pivot.position.set(lx, 1.15, lz);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.6, 8), coatMat);
      upper.position.y = -0.3;
      upper.castShadow = true;
      pivot.add(upper);
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.56, 8), coatMat);
      lower.position.y = -0.82;
      lower.castShadow = true;
      pivot.add(lower);
      const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.1, 8), hairMat);
      hoof.position.y = -1.1;
      pivot.add(hoof);
      this.bodyPivot.add(pivot);
      return pivot;
    };

    this.legs = [
      makeLeg(-0.28, 0.62),  // FL
      makeLeg(0.28, 0.62),   // FR
      makeLeg(-0.3, -0.66),  // BL
      makeLeg(0.3, -0.66)    // BR
    ];
  }

  get position() {
    return this.mesh.position;
  }

  summonNear(playerPos, yaw) {
    if (this.mounted) return;
    this.mesh.position.set(
      playerPos.x + Math.cos(yaw) * 1.4,
      playerPos.y,
      playerPos.z - Math.sin(yaw) * 1.4
    );
    this.yaw = yaw;
    this.mesh.rotation.y = yaw;
  }

  animate(dt, speed = 0) {
    this.animTime += dt;
    const moving = speed > 0.5;
    if (moving) {
      const freq = speed > 11 ? 13.5 : 8.5;
      const amp = speed > 11 ? 0.62 : 0.36;
      const s = Math.sin(this.animTime * freq);
      const c = Math.cos(this.animTime * freq);
      this.legs[0].rotation.x = s * amp;
      this.legs[1].rotation.x = speed > 11 ? s * amp * 0.85 : -s * amp;
      this.legs[2].rotation.x = speed > 11 ? -s * amp : -s * amp;
      this.legs[3].rotation.x = speed > 11 ? -s * amp * 0.85 : s * amp;
      this.bodyPivot.position.y = Math.abs(c) * (speed > 11 ? 0.14 : 0.06);
      this.neckPivot.rotation.x = 0.06 + s * 0.08;
      this.tailPivot.rotation.x = 0.35 + c * 0.18;
    } else {
      this.legs.forEach((l) => { l.rotation.x = THREE.MathUtils.lerp(l.rotation.x, 0, dt * 8); });
      this.bodyPivot.position.y = THREE.MathUtils.lerp(this.bodyPivot.position.y, 0, dt * 8);
      this.neckPivot.rotation.x = Math.sin(this.animTime * 1.5) * 0.04;
      this.tailPivot.rotation.x = Math.sin(this.animTime * 2.2) * 0.08;
    }
    this.mesh.rotation.y = this.yaw;
  }
}
