import * as THREE from 'three';

/**
 * Multi-Mode CameraController:
 *  - 'follow': Smooth third-person over-the-shoulder chase camera (auto-zoomable with scroll wheel)
 *  - 'pov':    True immersive first-person eye-level camera (hides player rig so no clipping)
 *  - 'explore': Free-roam fly camera to explore the entire Kakatiya world from any angle!
 */
export const CAMERA_MODES = ['follow', 'pov', 'explore'];

export class CameraController {
  constructor(camera) {
    this.camera = camera;
    this.mode = 'follow';
    this.yaw = Math.PI; // Facing North (-Z) along village road toward Thousand Pillar Temple
    this.pitch = 0.2;
    this.distance = 6.2;
    this.userDistance = 6.2;
    this.sensitivity = 1.0;

    this.currentPos = new THREE.Vector3(0, 4.5, 89);
    this.currentLook = new THREE.Vector3(0, 2.0, 80);
    this.flyPos = new THREE.Vector3(0, 8.5, 42);
    this.shake = 0;
    this.cinematic = null;
    this._manualLookIdle = 99;
  }

  setMode(mode, playerPos = null) {
    if (!CAMERA_MODES.includes(mode)) return this.mode;
    this.mode = mode;
    if (mode === 'explore' && playerPos) {
      this.flyPos.set(playerPos.x, Math.max(playerPos.y + 4.0, 5.5), playerPos.z + 8);
    }
    if (mode === 'pov') {
      this.pitch = Math.max(-0.9, Math.min(0.95, 0.04));
    }
    return this.mode;
  }

  cycleMode(playerPos = null) {
    const next = CAMERA_MODES[(CAMERA_MODES.indexOf(this.mode) + 1) % CAMERA_MODES.length];
    return this.setMode(next, playerPos);
  }

  get modeLabel() {
    if (this.mode === 'pov') return 'Cam: POV';
    if (this.mode === 'explore') return 'Cam: Fly';
    return 'Cam: Follow';
  }

  addShake(amount) {
    this.shake = Math.min(0.65, this.shake + amount);
  }

  rotate(dx, dy) {
    const s = 0.0034 * this.sensitivity;
    this.yaw -= dx * s;
    const minP = this.mode === 'pov' || this.mode === 'explore' ? -1.15 : -0.24;
    const maxP = this.mode === 'pov' || this.mode === 'explore' ? 1.15 : 1.08;
    this.pitch = Math.max(minP, Math.min(maxP, this.pitch + dy * s));
    this._manualLookIdle = 0;
  }

  zoom(deltaY) {
    if (this.mode === 'explore') {
      const forward = new THREE.Vector3(-Math.sin(this.yaw), -Math.sin(this.pitch), -Math.cos(this.yaw)).normalize();
      this.flyPos.addScaledVector(forward, deltaY > 0 ? -4.5 : 4.5);
      return;
    }
    this.userDistance = Math.max(2.2, Math.min(16.0, this.userDistance + deltaY * 0.008));
    if (this.mode === 'pov' && deltaY > 0) {
      this.mode = 'follow';
      this.userDistance = 3.6;
    } else if (this.mode === 'follow' && this.userDistance <= 2.25 && deltaY < 0) {
      this.mode = 'pov';
    }
  }

  setCinematic(pathFn, duration, onComplete) {
    this.cinematic = { pathFn, duration, elapsed: 0, onComplete };
  }

  stopCinematic() {
    this.cinematic = null;
  }

  update(dt, player, world, lockTarget = null, inputState = null) {
    this._manualLookIdle += dt;

    if (this.cinematic) {
      this.cinematic.elapsed += dt;
      const t = Math.min(1, this.cinematic.elapsed / this.cinematic.duration);
      const { pos, look } = this.cinematic.pathFn(t);
      this.camera.position.lerp(pos, Math.min(1, dt * 6));
      this.currentLook.lerp(look, Math.min(1, dt * 6));
      this.camera.lookAt(this.currentLook);
      if (t >= 1) {
        const done = this.cinematic.onComplete;
        this.cinematic = null;
        if (done) done();
      }
      return;
    }

    // Smooth keyboard turn fallback (Z / X) for trackpad-only laptops!
    if (inputState && inputState.turnKey) {
      this.yaw += inputState.turnKey * dt * 2.1 * this.sensitivity;
      this._manualLookIdle = 0;
    }

    // --- 1. FREE-ROAM FLY / EXPLORE MODE ---
    if (this.mode === 'explore') {
      player.mesh.visible = true;
      const speed = (inputState && inputState.sprint ? 34 : 16) * dt;
      const fwd = new THREE.Vector3(
        -Math.sin(this.yaw) * Math.cos(this.pitch),
        -Math.sin(this.pitch),
        -Math.cos(this.yaw) * Math.cos(this.pitch)
      ).normalize();
      const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      if (inputState) {
        this.flyPos.addScaledVector(fwd, inputState.moveY * speed);
        this.flyPos.addScaledVector(right, inputState.moveX * speed);
        if (inputState.flyUp) this.flyPos.y += speed * 0.85;
        if (inputState.flyDown) this.flyPos.y -= speed * 0.85;
      }
      const floor = world.getFloorHeight(this.flyPos.x, this.flyPos.z, this.flyPos.y);
      this.flyPos.y = Math.max(floor + 1.0, Math.min(85, this.flyPos.y));
      this.flyPos.x = Math.max(-165, Math.min(165, this.flyPos.x));
      this.flyPos.z = Math.max(-165, Math.min(165, this.flyPos.z));

      this.currentPos.lerp(this.flyPos, Math.min(1, dt * 12));
      this.camera.position.copy(this.currentPos);
      const lookAt = this.currentPos.clone().addScaledVector(fwd, 12);
      this.camera.lookAt(lookAt);
      return;
    }

    // --- 2. FIRST-PERSON POV MODE ---
    if (this.mode === 'pov') {
      player.mesh.visible = false; // Hide own body so camera never clips inside helmet/torso
      const eye = new THREE.Vector3(
        player.position.x,
        player.position.y + 1.66,
        player.position.z
      );
      const fwd = new THREE.Vector3(
        -Math.sin(this.yaw) * Math.cos(this.pitch),
        -Math.sin(this.pitch),
        -Math.cos(this.yaw) * Math.cos(this.pitch)
      ).normalize();
      this.currentPos.lerp(eye, Math.min(1, dt * 22));
      this.camera.position.copy(this.currentPos);
      if (this.shake > 0.005) {
        this.camera.position.x += (Math.random() - 0.5) * this.shake * 0.5;
        this.camera.position.y += (Math.random() - 0.5) * this.shake * 0.5;
        this.shake = Math.max(0, this.shake - dt * 2.4);
      }
      this.camera.lookAt(this.currentPos.clone().addScaledVector(fwd, 10));
      return;
    }

    // --- 3. THIRD-PERSON FOLLOW MODE ---
    player.mesh.visible = true;

    // Gentle auto-steer behind movement when strafing without manually dragging mouse
    if (!lockTarget && inputState && Math.abs(inputState.moveX) > 0.25 && inputState.moveY >= 0 && this._manualLookIdle > 0.8) {
      this.yaw -= inputState.moveX * dt * 1.15;
    }

    // Softly steer camera behind locked target when engaged in combat
    if (lockTarget && !lockTarget.dead) {
      const dx = lockTarget.position.x - player.position.x;
      const dz = lockTarget.position.z - player.position.z;
      const desiredYaw = Math.atan2(-dx, -dz);
      let diff = ((desiredYaw - this.yaw + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * Math.min(1, dt * 5.0);
    }

    const aiming = player.aiming;
    const targetDist = aiming ? 3.2 : this.userDistance;
    this.distance = THREE.MathUtils.lerp(this.distance, targetDist, dt * 8);

    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const shoulderOffset = aiming ? 0.85 : 0.6;
    const pivot = new THREE.Vector3(
      player.position.x + right.x * shoulderOffset,
      player.position.y + (aiming ? 1.85 : 1.75),
      player.position.z + right.z * shoulderOffset
    );

    const horiz = Math.cos(this.pitch) * this.distance;
    const vert = Math.sin(this.pitch) * this.distance;
    const desiredPos = new THREE.Vector3(
      pivot.x + Math.sin(this.yaw) * horiz,
      pivot.y + vert + 0.35,
      pivot.z + Math.cos(this.yaw) * horiz
    );

    // Sweep-sample pivot -> desiredPos against walls/pillars so nothing blocks view
    let safeDist = this.distance;
    const samples = 10;
    const dirX = desiredPos.x - pivot.x;
    const dirY = desiredPos.y - pivot.y;
    const dirZ = desiredPos.z - pivot.z;
    for (let s = 1; s <= samples; s++) {
      const f = s / samples;
      if (world.isSolidAt(pivot.x + dirX * f, pivot.y + dirY * f, pivot.z + dirZ * f, 0.28)) {
        safeDist = Math.max(1.35, this.distance * (f - 0.14));
        break;
      }
    }
    if (safeDist < this.distance) {
      const ratio = safeDist / this.distance;
      desiredPos.set(pivot.x + dirX * ratio, pivot.y + dirY * ratio, pivot.z + dirZ * ratio);
    }

    const groundAtCam = world.getFloorHeight(desiredPos.x, desiredPos.z, desiredPos.y);
    if (desiredPos.y < groundAtCam + 0.72) desiredPos.y = groundAtCam + 0.72;

    this.currentPos.lerp(desiredPos, Math.min(1, dt * 11));
    const lookTarget = lockTarget && !lockTarget.dead
      ? new THREE.Vector3(
          (pivot.x + lockTarget.position.x) * 0.5,
          Math.max(pivot.y, lockTarget.position.y + 1.3),
          (pivot.z + lockTarget.position.z) * 0.5
        )
      : new THREE.Vector3(
          pivot.x - Math.sin(this.yaw) * 4.0,
          pivot.y - Math.sin(this.pitch) * 1.4,
          pivot.z - Math.cos(this.yaw) * 4.0
        );

    this.currentLook.lerp(lookTarget, Math.min(1, dt * 14));
    this.camera.position.copy(this.currentPos);
    if (this.shake > 0.005) {
      this.camera.position.x += (Math.random() - 0.5) * this.shake;
      this.camera.position.y += (Math.random() - 0.5) * this.shake;
      this.shake = Math.max(0, this.shake - dt * 2.4);
    }
    this.camera.lookAt(this.currentLook);
  }
}
