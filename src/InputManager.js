/**
 * Unified InputManager handling desktop keyboard/mouse/pointer-lock and
 * mobile virtual touch controls seamlessly.
 */
export class InputManager {
  constructor(canvas, cameraCtrl) {
    this.canvas = canvas;
    this.cameraCtrl = cameraCtrl;
    this.keys = new Set();
    this.pointerLocked = false;
    this.mouseDragging = false;
    this.rightMouseDown = false;
    this.enabled = false;
    this.lastX = 0;
    this.lastY = 0;

    // Virtual mobile overrides
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchSprint = false;
    this.touchBlock = false;

    // Event callback hooks set by Game.js
    this.onAttack = null;
    this.onJump = null;
    this.onDodge = null;
    this.onInteract = null;
    this.onWeaponSlot = null;
    this.onCycleWeapon = null;
    this.onLockToggle = null;
    this.onPause = null;
    this.onMap = null;
    this.onJournal = null;
    this.onInventory = null;
    this.onMute = null;
    this.onNextTrack = null;
    this.onToggleMusicPause = null;
    this.onHelp = null;
    this.onCycleCamera = null;
    this.onToggleHorse = null;
    this.onAnyGesture = null;
    this._dragDist = 0;

    this._bindEvents();
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (this.onAnyGesture) this.onAnyGesture();
      const code = e.code;
      this.keys.add(code);

      if (code === 'Escape' && !e.repeat) {
        if (this.onPause) this.onPause();
        return;
      }
      if (code === 'KeyK' && !e.repeat && this.onMute) {
        this.onMute();
        return;
      }
      if (code === 'KeyN' && !e.repeat && this.onNextTrack) {
        this.onNextTrack();
        return;
      }
      if (code === 'KeyP' && !e.repeat && this.onToggleMusicPause) {
        this.onToggleMusicPause();
        return;
      }
      if ((e.key === '?' || (code === 'Slash' && e.shiftKey) || code === 'F1') && !e.repeat && this.onHelp) {
        e.preventDefault();
        this.onHelp();
        return;
      }
      if (!this.enabled) return;

      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(code)) {
        e.preventDefault();
      }
      if (e.repeat) return; // Prevent holding E/Tab/Q/Space from strobing toggles!
      if (code === 'Space' && this.onJump) this.onJump();
      if (code === 'KeyC' && this.onDodge) this.onDodge();
      if (code === 'KeyE' && this.onInteract) this.onInteract();
      if (code === 'KeyQ' && this.onCycleWeapon) this.onCycleWeapon();
      if (code === 'Digit1' && this.onWeaponSlot) this.onWeaponSlot('sword');
      if (code === 'Digit2' && this.onWeaponSlot) this.onWeaponSlot('spear');
      if (code === 'Digit3' && this.onWeaponSlot) this.onWeaponSlot('bow');
      if (code === 'Tab' && this.onLockToggle) this.onLockToggle();
      if (code === 'KeyM' && this.onMap) this.onMap();
      if (code === 'KeyJ' && this.onJournal) this.onJournal();
      if (code === 'KeyI' && this.onInventory) this.onInventory();
      if (code === 'KeyV' && this.onCycleCamera) this.onCycleCamera();
      if (code === 'KeyH' && this.onToggleHorse) this.onToggleHorse();
    });

    this.canvas.addEventListener('wheel', (e) => {
      if (!this.enabled) return;
      e.preventDefault();
      this.cameraCtrl.zoom(e.deltaY);
    }, { passive: false });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.rightMouseDown = false;
      this.mouseDragging = false;
    });

    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.canvas;
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    this.canvas.addEventListener('mousedown', (e) => {
      if (this.onAnyGesture) this.onAnyGesture();
      if (!this.enabled) return;
      if (e.button === 2) {
        this.rightMouseDown = true;
        return;
      }
      if (e.button === 0) {
        if (this.pointerLocked) {
          if (this.onAttack) this.onAttack(this.isShiftHeld());
          return;
        }
        // When unlocked, distinguish quick click (attack) vs drag (look around)
        this.mouseDragging = true;
        this._dragDist = 0;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        if (this.canvas.requestPointerLock) {
          try {
            const p = this.canvas.requestPointerLock();
            if (p && p.catch) p.catch(() => {});
          } catch {
            // Pointer lock blocked; click-drag look remains active
          }
        }
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 2) this.rightMouseDown = false;
      if (e.button === 0 && this.mouseDragging) {
        this.mouseDragging = false;
        if (this.enabled && !this.pointerLocked && this._dragDist < 5 && this.onAttack) {
          this.onAttack(this.isShiftHeld());
        }
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.enabled) return;
      if (this.pointerLocked) {
        this.cameraCtrl.rotate(e.movementX, e.movementY);
      } else if (this.mouseDragging) {
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this._dragDist += Math.hypot(dx, dy);
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.cameraCtrl.rotate(dx, dy);
      }
    });
  }

  isShiftHeld() {
    return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchSprint;
  }

  getState() {
    let moveX = this.touchMoveX;
    let moveY = this.touchMoveY;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveY += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveY -= 1;
    const len = Math.hypot(moveX, moveY);
    if (len > 1) {
      moveX /= len;
      moveY /= len;
    }
    let turnKey = 0;
    if (this.keys.has('KeyZ') || this.keys.has('BracketLeft')) turnKey += 1;
    if (this.keys.has('KeyX') || this.keys.has('BracketRight')) turnKey -= 1;
    return {
      moveX,
      moveY,
      turnKey,
      flyUp: this.keys.has('Space') || this.keys.has('KeyE'),
      flyDown: this.keys.has('KeyC') || this.keys.has('ControlLeft'),
      sprint: this.isShiftHeld(),
      block: this.rightMouseDown || this.touchBlock
    };
  }

  unlockPointer() {
    if (document.pointerLockElement && document.exitPointerLock) {
      document.exitPointerLock();
    }
  }
}
