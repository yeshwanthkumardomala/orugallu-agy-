/**
 * Responsive touch controls for mobile and tablet browsers:
 * virtual left joystick, right-side drag camera rotation, and action buttons.
 */
export class MobileControls {
  constructor(input, cameraCtrl) {
    this.input = input;
    this.cameraCtrl = cameraCtrl;
    this.root = document.getElementById('mobile-controls');
    this.moveZone = document.getElementById('touch-move-zone');
    this.lookZone = document.getElementById('touch-look-zone');
    this.joyBase = document.getElementById('joystick-base');
    this.joyKnob = document.getElementById('joystick-knob');
    this.interactBtn = document.getElementById('tc-interact');
    this.sprintBtn = document.getElementById('tc-sprint');

    this.isTouchDevice =
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      'ontouchstart' in window;

    this._moveId = null;
    this._moveOrigin = { x: 0, y: 0 };
    this._lookId = null;
    this._lookLast = { x: 0, y: 0 };
    this._bind();
  }

  setVisible(show) {
    if (!this.root) return;
    this.root.hidden = !(show && this.isTouchDevice);
  }

  setInteractVisible(show) {
    if (this.interactBtn) this.interactBtn.hidden = !show;
  }

  _bind() {
    if (!this.moveZone || !this.lookZone) return;

    this.moveZone.addEventListener('touchstart', (e) => {
      if (this._moveId !== null) return;
      const t = e.changedTouches[0];
      this._moveId = t.identifier;
      const rect = this.joyBase.getBoundingClientRect();
      this._moveOrigin = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
      this._updateJoystick(t.clientX, t.clientY);
      e.preventDefault();
    }, { passive: false });

    this.moveZone.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this._moveId) {
          this._updateJoystick(t.clientX, t.clientY);
          e.preventDefault();
        }
      }
    }, { passive: false });

    const endMove = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this._moveId) {
          this._moveId = null;
          this.input.touchMoveX = 0;
          this.input.touchMoveY = 0;
          this.joyKnob.style.transform = 'translate(0, 0)';
        }
      }
    };
    this.moveZone.addEventListener('touchend', endMove);
    this.moveZone.addEventListener('touchcancel', endMove);

    this.lookZone.addEventListener('touchstart', (e) => {
      if (this._lookId !== null) return;
      const t = e.changedTouches[0];
      this._lookId = t.identifier;
      this._lookLast = { x: t.clientX, y: t.clientY };
    }, { passive: true });

    this.lookZone.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this._lookId) {
          const dx = t.clientX - this._lookLast.x;
          const dy = t.clientY - this._lookLast.y;
          this._lookLast = { x: t.clientX, y: t.clientY };
          this.cameraCtrl.rotate(dx * 1.65, dy * 1.35);
          e.preventDefault();
        }
      }
    }, { passive: false });

    const endLook = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this._lookId) this._lookId = null;
      }
    };
    this.lookZone.addEventListener('touchend', endLook);
    this.lookZone.addEventListener('touchcancel', endLook);

    const bindTap = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (this.input.onAnyGesture) this.input.onAnyGesture();
        if (!this.input.enabled) return;
        fn();
      }, { passive: false });
    };

    bindTap('tc-attack', () => this.input.onAttack && this.input.onAttack(false));
    bindTap('tc-heavy', () => this.input.onAttack && this.input.onAttack(true));
    bindTap('tc-dodge', () => this.input.onJump && this.input.onJump());
    bindTap('tc-interact', () => this.input.onInteract && this.input.onInteract());
    bindTap('tc-swap', () => this.input.onCycleWeapon && this.input.onCycleWeapon());
    bindTap('tc-lock', () => this.input.onLockToggle && this.input.onLockToggle());
    bindTap('tc-cam', () => this.input.onCycleCamera && this.input.onCycleCamera());
    bindTap('tc-horse', () => this.input.onToggleHorse && this.input.onToggleHorse());
    bindTap('tc-sprint', () => {
      this.input.touchSprint = !this.input.touchSprint;
      if (this.sprintBtn) this.sprintBtn.classList.toggle('active', this.input.touchSprint);
    });

    const blockBtn = document.getElementById('tc-block');
    if (blockBtn) {
      blockBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!this.input.enabled) return;
        this.input.touchBlock = true;
      }, { passive: false });
      const endBlk = () => { this.input.touchBlock = false; };
      blockBtn.addEventListener('touchend', endBlk);
      blockBtn.addEventListener('touchcancel', endBlk);
    }
  }

  _updateJoystick(cx, cy) {
    const maxR = 44;
    let dx = cx - this._moveOrigin.x;
    let dy = cy - this._moveOrigin.y;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    this.joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    this.input.touchMoveX = dx / maxR;
    this.input.touchMoveY = -dy / maxR;
  }
}
