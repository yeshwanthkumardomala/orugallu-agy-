import * as THREE from 'three';
import { buildWarriorRig } from './Player.js';

/**
 * 3 distinct historical-style enemy archetypes stationed along the road to
 * Warangal Fort and near the ancient hillside outskirts (respectfully keeping
 * combat OUT of the Thousand Pillar Temple sanctum!):
 *   1. Raider Swordsman (fast skirmisher)
 *   2. Heavy Shieldman (armored, blocks light frontal attacks)
 *   3. Rebel Archer (keeps range & fires arrows)
 */
const ARCHETYPES = {
  raider: {
    name: 'Bandit Raider',
    hp: 65,
    damage: 13,
    speed: 4.3,
    range: 2.35,
    weapon: 'sword',
    cloth: '#3e352f',
    sash: '#7a3329',
    armorColor: '#5c5349'
  },
  shieldman: {
    name: 'Heavy Shieldman',
    hp: 115,
    damage: 20,
    speed: 3.1,
    range: 2.5,
    weapon: 'spear',
    cloth: '#2f3238',
    sash: '#6b4728',
    armorColor: '#484d52'
  },
  archer: {
    name: 'Rebel Archer',
    hp: 52,
    damage: 12,
    speed: 3.9,
    range: 19.0,
    weapon: 'bow',
    cloth: '#3a4231',
    sash: '#876335',
    armorColor: '#5a4a36'
  },
  captain: {
    name: 'Fort Captain',
    hp: 185,
    damage: 25,
    speed: 3.7,
    range: 3.1,
    weapon: 'spear',
    cloth: '#5e1f1c',
    sash: '#d49a3a',
    armorColor: '#967238'
  }
};

export class Enemy {
  constructor(scene, texLib, type, id, x, z) {
    this.id = id;
    this.type = type;
    const cfg = ARCHETYPES[type] || ARCHETYPES.raider;
    this.name = cfg.name;
    this.maxHealth = cfg.hp;
    this.health = cfg.hp;
    this.damage = cfg.damage;
    this.speed = cfg.speed;
    this.attackRange = cfg.range;
    this.weaponType = cfg.weapon;

    this.rig = buildWarriorRig(texLib, {
      skinColor: '#7a5239',
      armorMat: new THREE.MeshStandardMaterial({ color: cfg.armorColor, roughness: 0.45, metalness: 0.65 }),
      clothMat: new THREE.MeshStandardMaterial({ color: cfg.cloth, roughness: 0.88 }),
      sashMat: new THREE.MeshStandardMaterial({ color: cfg.sash, roughness: 0.85 }),
      dhotiMat: new THREE.MeshStandardMaterial({ color: '#473e34', roughness: 0.9 })
    });
    this.rig.weapons.sword.visible = cfg.weapon === 'sword';
    this.rig.weapons.spear.visible = cfg.weapon === 'spear';
    this.rig.weapons.bow.visible = cfg.weapon === 'bow';
    this.rig.weapons.shield.visible = type === 'shieldman';

    this.mesh = this.rig.root;
    if (type === 'captain') {
      this.mesh.scale.setScalar(1.16);
    }
    this.mesh.position.set(x, 0, z);
    scene.add(this.mesh);

    // Sleek floating world-space health bar (shown when damaged or close)
    this.hpBar = new THREE.Group();
    this.hpBar.position.set(0, 2.28, 0);
    const bg = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.1),
      new THREE.MeshBasicMaterial({ color: '#140f0c', side: THREE.DoubleSide })
    );
    this.hpFill = new THREE.Mesh(
      new THREE.PlaneGeometry(0.86, 0.065),
      new THREE.MeshBasicMaterial({ color: '#d44d42', side: THREE.DoubleSide })
    );
    this.hpFill.position.z = 0.005;
    this.hpBar.add(bg, this.hpFill);
    this.hpBar.visible = false;
    this.mesh.add(this.hpBar);

    this.homePos = new THREE.Vector3(x, 0, z);
    this.patrolTarget = new THREE.Vector3(x + 4, 0, z + 3);
    this.state = 'patrol'; // patrol | chase | attack | retreat | dead
    this.dead = false;
    this.yaw = Math.random() * Math.PI * 2;
    this.attackCooldown = 1.0 + Math.random() * 0.6;
    this.attackTimer = 0;
    this.pendingHitTimer = 0;
    this.hitReactTimer = 0;
    this.animTime = Math.random() * 10;
    this.blocking = false;
  }

  get position() {
    return this.mesh.position;
  }

  markDeadInstant() {
    this.health = 0;
    this.dead = true;
    this.state = 'dead';
    this.pendingHitTimer = 0;
    this.rig.bodyPivot.rotation.x = -Math.PI / 2.05;
    this.rig.bodyPivot.position.y = 0.22;
  }

  takeDamage(amount, attackerPos, heavy = false, world = null) {
    if (this.dead) return false;
    // Heavy Shieldmen block frontal light attacks only (check facing cone!)
    if (this.type === 'shieldman' && !heavy) {
      const fwdX = Math.sin(this.yaw);
      const fwdZ = Math.cos(this.yaw);
      const toAx = attackerPos.x - this.position.x;
      const toAz = attackerPos.z - this.position.z;
      const len = Math.hypot(toAx, toAz) || 1;
      const frontDot = (fwdX * toAx + fwdZ * toAz) / len;
      if (frontDot > 0.35 && Math.random() < 0.55) {
        amount *= 0.32;
        this.blocking = true;
      } else {
        this.blocking = false;
      }
    } else {
      this.blocking = false;
    }
    this.health -= amount;
    this.hitReactTimer = 0.25;
    this.pendingHitTimer = 0; // Interrupt pending windup on stagger!
    // Knockback with wall collision resolution
    const kb = new THREE.Vector3().subVectors(this.position, attackerPos);
    kb.y = 0;
    if (kb.lengthSq() > 0.01) {
      kb.normalize();
      this.position.addScaledVector(kb, heavy ? 0.85 : 0.42);
      if (world) world.resolveHorizontalCollision(this.position, 0.45);
    }
    this.state = 'chase';
    if (this.health <= 0) {
      this.health = 0;
      this.dead = true;
      this.state = 'dead';
      return true;
    }
    return false;
  }

  update(dt, player, world, combat, onPlayerHit) {
    this.animTime += dt;
    if (this.dead) {
      this.hpBar.visible = false;
      this.rig.bodyPivot.rotation.x = THREE.MathUtils.lerp(this.rig.bodyPivot.rotation.x, -Math.PI / 2.05, dt * 5);
      this.rig.bodyPivot.position.y = THREE.MathUtils.lerp(this.rig.bodyPivot.position.y, 0.22, dt * 5);
      return;
    }

    // Update world-space floating health bar
    const playerDist = this.position.distanceTo(player.position);
    const showBar = !player.dead && (this.health < this.maxHealth || playerDist < 16);
    this.hpBar.visible = showBar;
    if (showBar) {
      const ratio = Math.max(0.01, this.health / this.maxHealth);
      this.hpFill.scale.x = ratio;
      this.hpFill.position.x = -(1 - ratio) * 0.43;
      this.hpBar.lookAt(player.position.x, this.position.y + 2.28, player.position.z);
    }

    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.hitReactTimer > 0) this.hitReactTimer -= dt;
    if (this.attackTimer > 0) this.attackTimer -= dt;

    // Simulation-driven melee hit timer (automatically pauses & cancels on death/stagger/reset!)
    if (this.pendingHitTimer > 0) {
      this.pendingHitTimer -= dt;
      if (this.pendingHitTimer <= 0 && !this.dead && !player.dead) {
        if (this.position.distanceTo(player.position) <= this.attackRange + 0.9) {
          const res = player.takeDamage(this.damage);
          if (res.hit && !res.blocked && onPlayerHit) onPlayerHit();
          if (res.parried) {
            // Perfect Parry staggers attacker & launches bright golden sparks!
            this.hitReactTimer = 0.72;
            this.attackTimer = 0;
            combat.spawnSparks(player.position.clone().add(new THREE.Vector3(0, 1.35, 0)), 14, '#fff1b5');
            combat.cameraCtrl.addShake(0.18);
            if (combat.onParry) combat.onParry();
          } else if (res.blocked) {
            combat.spawnSparks(player.position.clone().add(new THREE.Vector3(0, 1.3, 0)), 8, '#ffe090');
          }
        }
      }
    }

    const toPlayer = new THREE.Vector3().subVectors(player.position, this.position);
    toPlayer.y = 0;
    const dist = toPlayer.length();
    const distHome = this.position.distanceTo(this.homePos);

    // State transitions
    if (!player.dead && dist < 24 && distHome < 42) {
      if (this.health < this.maxHealth * 0.25 && this.type === 'archer' && dist < 7) {
        this.state = 'retreat';
      } else {
        this.state = 'chase';
      }
    } else if (distHome > 40 || dist > 32) {
      this.state = 'patrol';
    }

    let moving = false;
    if (this.hitReactTimer <= 0) {
      if (this.state === 'patrol') {
        const toP = new THREE.Vector3().subVectors(this.patrolTarget, this.position);
        toP.y = 0;
        if (toP.length() < 1.2) {
          this.patrolTarget.set(
            this.homePos.x + (Math.random() - 0.5) * 10,
            0,
            this.homePos.z + (Math.random() - 0.5) * 10
          );
        } else {
          toP.normalize();
          this.position.addScaledVector(toP, this.speed * 0.4 * dt);
          this.yaw = Math.atan2(toP.x, toP.z);
          moving = true;
        }
      } else if (this.state === 'retreat') {
        const away = toPlayer.clone().negate().normalize();
        this.position.addScaledVector(away, this.speed * 0.85 * dt);
        this.yaw = Math.atan2(away.x, away.z);
        moving = true;
      } else if (this.state === 'chase') {
        if (dist > 0.01) {
          const dir = toPlayer.clone().normalize();
          this.yaw = Math.atan2(dir.x, dir.z);

          if (this.type === 'archer') {
            if (dist > this.attackRange) {
              this.position.addScaledVector(dir, this.speed * dt);
              moving = true;
            } else if (dist < 7.5) {
              this.position.addScaledVector(dir, -this.speed * 0.55 * dt);
              moving = true;
            }
            if (this.attackCooldown <= 0 && dist < 24) {
              this.attackCooldown = 2.4 + Math.random() * 0.9;
              this.attackTimer = 0.5;
              const start = this.position.clone().add(new THREE.Vector3(0, 1.5, 0));
              const aim = player.position.clone().add(new THREE.Vector3(0, 1.25, 0)).sub(start).normalize();
              aim.y += 0.07; // slight arc
              combat.fireArrow(start, aim, false, this.damage);
            }
          } else {
            if (dist > this.attackRange - 0.3) {
              this.position.addScaledVector(dir, this.speed * dt);
              moving = true;
            } else if (this.attackCooldown <= 0) {
              this.attackCooldown = this.type === 'shieldman' ? 1.85 : 1.35;
              this.attackTimer = 0.55;
              this.pendingHitTimer = 0.24;
            }
          }
        }
      }
    }

    world.resolveHorizontalCollision(this.position, 0.45);
    this.position.y = world.getFloorHeight(this.position.x, this.position.z, this.position.y);
    this.mesh.rotation.y = this.yaw;

    // Procedural animation with knee bend, arm swing, cape & body bounce
    const r = this.rig;
    const t = this.animTime;
    r.capeTail.rotation.x = 0.14 + (moving ? 0.34 : 0.05) + Math.sin(t * 4.5) * 0.05;
    if (this.hitReactTimer > 0) {
      r.torsoPivot.rotation.x = -0.35;
    } else if (moving) {
      const s = Math.sin(t * 7.8);
      r.legR.hip.rotation.x = s * 0.48;
      r.legL.hip.rotation.x = -s * 0.48;
      r.legR.knee.rotation.x = Math.max(0, -s) * 0.45;
      r.legL.knee.rotation.x = Math.max(0, s) * 0.45;
      r.armL.shoulder.rotation.x = s * 0.25;
      r.bodyPivot.position.y = Math.abs(Math.cos(t * 7.8)) * 0.04;
      r.torsoPivot.rotation.x = 0.09;
    } else {
      r.legR.hip.rotation.x = 0;
      r.legL.hip.rotation.x = 0;
      r.legR.knee.rotation.x = 0;
      r.legL.knee.rotation.x = 0;
      r.bodyPivot.position.y = 0;
      r.torsoPivot.rotation.x = Math.sin(t * 2) * 0.03;
    }
    if (this.attackTimer > 0) {
      const p = 1 - this.attackTimer / 0.55;
      r.torsoPivot.rotation.y = Math.sin(p * Math.PI) * 0.65;
      r.armR.shoulder.rotation.x = -1.6 + Math.sin(p * Math.PI) * 1.9;
      // Clear amber telegraph tint during strike windup so players can parry!
      if (this.pendingHitTimer > 0.08 && this.hpFill) {
        this.hpFill.material.color.set('#f5b841');
      } else if (this.hpFill) {
        this.hpFill.material.color.set('#d44d42');
      }
    } else if (this.type === 'shieldman') {
      if (this.hpFill) this.hpFill.material.color.set('#d44d42');
      r.torsoPivot.rotation.y = 0.22;
      r.armL.shoulder.rotation.x = -0.95;
      r.armR.shoulder.rotation.x = -0.15;
    } else {
      r.torsoPivot.rotation.y = 0;
      r.armR.shoulder.rotation.x = 0.1;
    }
  }
}

export class EnemyManager {
  constructor(scene, texLib) {
    this.scene = scene;
    this.texLib = texLib;
    this.enemies = [];
    this.spawnAll();
  }

  spawnAll(defeatedIds = []) {
    const deadSet = new Set(defeatedIds);
    this.enemies.forEach((e) => this.scene.remove(e.mesh));
    this.enemies = [];

    const specs = [
      ['raider', 'road_raider_1', 56, -4],
      ['shieldman', 'road_shield_1', 64, -14],
      ['archer', 'road_archer_1', 60, -22],
      ['raider', 'fort_raider_1', 84, -18],
      ['shieldman', 'fort_shield_1', 96, -24],
      ['captain', 'fort_captain_1', 92, -48]
    ];
    specs.forEach(([type, id, x, z]) => {
      const e = new Enemy(this.scene, this.texLib, type, id, x, z);
      if (deadSet.has(id)) e.markDeadInstant();
      this.enemies.push(e);
    });
  }

  get defeatedIds() {
    return this.enemies.filter((e) => e.dead).map((e) => e.id);
  }

  get defeatedCount() {
    return this.enemies.filter((e) => e.dead).length;
  }

  update(dt, player, world, combat, onPlayerHit) {
    this.enemies.forEach((e) => e.update(dt, player, world, combat, onPlayerHit));
  }
}
