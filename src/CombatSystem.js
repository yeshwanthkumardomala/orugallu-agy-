import * as THREE from 'three';

/**
 * CombatSystem — Handles melee hitboxes, sword/spear damage, bow projectile
 * arrows, hit-stop sparks, enemy target lock-on, and block/parry interactions.
 */
export class CombatSystem {
  constructor(scene, texLib, audio, cameraCtrl) {
    this.scene = scene;
    this.texLib = texLib;
    this.audio = audio;
    this.cameraCtrl = cameraCtrl;

    this.arrows = [];
    this.sparks = [];
    this.arcs = [];
    this.lockTarget = null;
    this.hitStopTimer = 0;

    this._arrowGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.95, 6);
    this._arrowGeo.rotateX(Math.PI / 2);
    this._arrowMat = new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.8 });
    this._sparkGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
    this._arcGeo = new THREE.RingGeometry(1.15, 2.05, 16, 1, -Math.PI * 0.45, Math.PI * 0.9);
    this._arcGeo.rotateX(-Math.PI / 2);
    this._arcMat = new THREE.MeshBasicMaterial({
      color: '#ffd98a',
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this._sparkMats = new Map();
    this._sparkMats.set('#ffd36c', new THREE.MeshBasicMaterial({ color: '#ffd36c' }));
    this._sparkMats.set('#ffcf70', new THREE.MeshBasicMaterial({ color: '#ffcf70' }));
    this._sparkMats.set('#ffe090', new THREE.MeshBasicMaterial({ color: '#ffe090' }));
    this._sparkMats.set('#d44d42', new THREE.MeshBasicMaterial({ color: '#d44d42' }));
  }

  spawnSlashArc(pos, yaw, heavy = false, comboStep = 0) {
    const mat = this._arcMat.clone();
    const arc = new THREE.Mesh(this._arcGeo, mat);
    arc.position.set(pos.x, pos.y + 1.25, pos.z);
    arc.rotation.y = yaw - Math.PI / 2;
    arc.rotation.z = comboStep === 1 ? 0.35 : -0.22;
    arc.scale.setScalar(heavy ? 1.28 : 0.98);
    this.scene.add(arc);
    this.arcs.push({ mesh: arc, life: heavy ? 0.28 : 0.18, maxLife: heavy ? 0.28 : 0.18 });
  }

  clear() {
    this.arrows.forEach((a) => this.scene.remove(a.mesh));
    this.sparks.forEach((s) => this.scene.remove(s.mesh));
    this.arcs.forEach((a) => { this.scene.remove(a.mesh); a.mesh.material.dispose(); });
    this.arrows = [];
    this.sparks = [];
    this.arcs = [];
    this.lockTarget = null;
    this.hitStopTimer = 0;
  }

  toggleLockOn(player, enemies) {
    if (this.lockTarget && !this.lockTarget.dead) {
      this.lockTarget = null;
      return null;
    }
    let best = null;
    let bestDist = 24;
    enemies.forEach((e) => {
      if (e.dead) return;
      const d = e.position.distanceTo(player.position);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    });
    this.lockTarget = best;
    return best;
  }

  fireArrow(origin, dir, fromPlayer = true, damage = 28) {
    const mesh = new THREE.Mesh(this._arrowGeo, this._arrowMat);
    mesh.position.copy(origin);
    const norm = dir.clone().normalize();
    mesh.lookAt(origin.clone().add(norm));
    this.scene.add(mesh);
    this.arrows.push({
      mesh,
      vel: norm.multiplyScalar(fromPlayer ? 36 : 22),
      fromPlayer,
      damage,
      life: 2.6
    });
    this.audio.playBowRelease();
  }

  spawnSparks(pos, count = 8, colorHex = '#ffd36c') {
    let mat = this._sparkMats.get(colorHex);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({ color: colorHex });
      this._sparkMats.set(colorHex, mat);
    }
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this._sparkGeo, mat);
      m.position.copy(pos);
      this.scene.add(m);
      this.sparks.push({
        mesh: m,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 6,
          1.5 + Math.random() * 4.5,
          (Math.random() - 0.5) * 6
        ),
        life: 0.25 + Math.random() * 0.2
      });
    }
  }

  update(dt, player, enemies, world, onDamagePlayer, onEnemyKilled) {
    if (this.lockTarget && (this.lockTarget.dead || this.lockTarget.position.distanceTo(player.position) > 30)) {
      this.lockTarget = null;
    }

    // Active melee hit frame (midway through player swing/thrust)
    if (player.attackTimer > 0 && !player.attackHitApplied && player.attackTimer < player.attackDuration * 0.58) {
      player.attackHitApplied = true;
      const range = player.weapon === 'spear' ? 3.8 : 2.85;
      const heavy = player.attackType === 'heavy';
      const baseDmg = player.weapon === 'spear' ? (heavy ? 42 : 26) : (heavy ? 38 : 22);
      const forward = new THREE.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw));

      let landed = false;
      enemies.forEach((e) => {
        if (e.dead) return;
        const toE = new THREE.Vector3().subVectors(e.position, player.position);
        const dist = toE.length();
        if (dist > range) return;
        // Prevent cleaving through solid walls
        const midX = (player.position.x + e.position.x) * 0.5;
        const midZ = (player.position.z + e.position.z) * 0.5;
        if (world && world.isSolidAt(midX, player.position.y + 1.0, midZ, 0.05)) return;
        toE.y = 0;
        if (toE.lengthSq() > 0.01) toE.normalize();
        const dot = toE.dot(forward);
        if (dot > (player.weapon === 'spear' ? 0.52 : 0.2)) {
          const killed = e.takeDamage(baseDmg, player.position, heavy, world);
          this.spawnSparks(e.position.clone().add(new THREE.Vector3(0, 1.35, 0)), heavy ? 12 : 7, '#ffcf70');
          landed = true;
          if (killed && onEnemyKilled) onEnemyKilled(e);
        }
      });

      if (landed) {
        this.audio.playHit(heavy);
        this.cameraCtrl.addShake(heavy ? 0.22 : 0.12);
        this.hitStopTimer = heavy ? 0.055 : 0.03;
      }
    }

    // Update flying arrows with terrain & solid-wall collision checks
    for (let i = this.arrows.length - 1; i >= 0; i--) {
      const a = this.arrows[i];
      a.life -= dt;
      a.vel.y -= 9.8 * dt;
      a.mesh.position.addScaledVector(a.vel, dt);
      a.mesh.lookAt(a.mesh.position.clone().add(a.vel));

      let hit = false;
      if (world) {
        const floorY = world.getFloorHeight(a.mesh.position.x, a.mesh.position.z, a.mesh.position.y + 0.5);
        if (a.mesh.position.y <= floorY + 0.05 || world.isSolidAt(a.mesh.position.x, a.mesh.position.y, a.mesh.position.z, 0.02)) {
          hit = true;
        }
      }
      if (!hit && a.fromPlayer) {
        for (const e of enemies) {
          if (e.dead) continue;
          const center = e.position.clone().add(new THREE.Vector3(0, 1.25, 0));
          if (center.distanceTo(a.mesh.position) < 1.05) {
            const killed = e.takeDamage(a.damage, a.mesh.position, true, world);
            this.spawnSparks(a.mesh.position, 8, '#ffd36c');
            this.audio.playHit(true);
            if (killed && onEnemyKilled) onEnemyKilled(e);
            hit = true;
            break;
          }
        }
      } else if (!hit) {
        const pCenter = player.position.clone().add(new THREE.Vector3(0, 1.2, 0));
        if (pCenter.distanceTo(a.mesh.position) < 0.85) {
          const res = player.takeDamage(a.damage);
          if (res.hit) {
            this.spawnSparks(a.mesh.position, 6, res.blocked ? '#ffe090' : '#d44d42');
            if (!res.blocked && onDamagePlayer) onDamagePlayer();
          }
          hit = true;
        }
      }

      if (hit || a.life <= 0 || a.mesh.position.y < -2.0) {
        this.scene.remove(a.mesh);
        this.arrows.splice(i, 1);
      }
    }

    // Update melee slash ribbon arcs
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      const arc = this.arcs[i];
      arc.life -= dt;
      arc.mesh.material.opacity = Math.max(0, (arc.life / arc.maxLife) * 0.65);
      arc.mesh.scale.multiplyScalar(1 + dt * 1.4);
      if (arc.life <= 0) {
        this.scene.remove(arc.mesh);
        arc.mesh.material.dispose();
        this.arcs.splice(i, 1);
      }
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      s.vel.y -= 14 * dt;
      s.mesh.position.addScaledVector(s.vel, dt);
      const sc = Math.max(0.01, s.life * 2.5);
      s.mesh.scale.setScalar(sc);
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        this.sparks.splice(i, 1);
      }
    }
  }
}
