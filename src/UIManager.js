import { REGIONS, TIME_PRESETS } from './World.js';
import { PROFILES } from './PerformanceManager.js';
import { SOUNDTRACKS } from './AudioManager.js';

/**
 * UIManager — Drives all game menus, HUD gauges, minimap, interactive world
 * map with fast travel, bilingual Telugu/English subtitles, settings,
 * quest log, gear screen, pause menu, and cinematic title cards.
 */
export class UIManager {
  constructor(callbacks) {
    this.cb = callbacks;
    this.showTelugu = true;
    this.showFps = false;
    this._toastTimer = null;
    this.modalOpen = false;
    this._dialogueOpen = false;

    this.el = {
      loading: document.getElementById('loading-screen'),
      loadStatus: document.getElementById('loading-status'),
      loadBar: document.getElementById('loading-bar-fill'),
      loadError: document.getElementById('loading-error'),
      menu: document.getElementById('main-menu'),
      btnContinue: document.getElementById('btn-continue'),
      cinematic: document.getElementById('cinematic-bars'),
      cinKicker: document.getElementById('cinematic-kicker'),
      cinHeading: document.getElementById('cinematic-heading'),
      cinSub: document.getElementById('cinematic-sub'),
      hud: document.getElementById('hud'),
      region: document.getElementById('hud-region'),
      objTitle: document.getElementById('objective-title'),
      objDetail: document.getElementById('objective-detail'),
      compassLabel: document.getElementById('compass-label'),
      compassMarker: document.getElementById('compass-marker'),
      compassStrip: document.getElementById('compass-strip'),
      weaponDiamondLabel: document.getElementById('weapon-diamond-label'),
      timeBadge: document.getElementById('time-badge'),
      minimap: document.getElementById('minimap'),
      hitVig: document.getElementById('hit-vignette'),
      reticle: document.getElementById('reticle'),
      lockInd: document.getElementById('lock-indicator'),
      lockName: document.getElementById('lock-enemy-name'),
      lockHp: document.getElementById('lock-enemy-hp'),
      toast: document.getElementById('toast'),
      toastKicker: document.getElementById('toast-kicker'),
      toastText: document.getElementById('toast-text'),
      prompt: document.getElementById('interact-prompt'),
      promptLabel: document.getElementById('interact-label'),
      dialogue: document.getElementById('dialogue-box'),
      dlgSpeaker: document.getElementById('dialogue-speaker'),
      dlgRole: document.getElementById('dialogue-role'),
      dlgEn: document.getElementById('dialogue-text-en'),
      dlgTe: document.getElementById('dialogue-text-te'),
      hpText: document.getElementById('hp-text'),
      hpFill: document.getElementById('hp-fill'),
      stText: document.getElementById('stamina-text'),
      stFill: document.getElementById('stamina-fill'),
      xpBadge: document.getElementById('xp-badge'),
      fpsBadge: document.getElementById('fps-badge'),
      modalBackdrop: document.getElementById('modal-backdrop'),
      modalKicker: document.getElementById('modal-kicker'),
      modalTitle: document.getElementById('modal-title'),
      modalBody: document.getElementById('modal-body'),
      death: document.getElementById('death-screen'),
      victory: document.getElementById('victory-screen'),
      victorySum: document.getElementById('victory-summary')
    };

    this._minimapCtx = this.el.minimap ? this.el.minimap.getContext('2d') : null;
    this._bindButtons();
  }

  _bindButtons() {
    document.getElementById('btn-new-game').addEventListener('click', () => this.cb.onNewGame());
    const expBtn = document.getElementById('btn-free-explore');
    if (expBtn) expBtn.addEventListener('click', () => this.cb.onFreeExplore && this.cb.onFreeExplore());
    this.el.btnContinue.addEventListener('click', () => this.cb.onContinue());
    document.getElementById('btn-menu-settings').addEventListener('click', () => this.openSettings());
    document.getElementById('btn-menu-about').addEventListener('click', () => this.openHistoricalNotes());
    document.getElementById('btn-skip-cutscene').addEventListener('click', () => this.cb.onSkipCutscene());
    const camBtn = document.getElementById('btn-cam');
    if (camBtn) camBtn.addEventListener('click', () => this.cb.onCycleCamera && this.cb.onCycleCamera());
    const mpBtn = document.getElementById('btn-music-pause');
    if (mpBtn) mpBtn.addEventListener('click', () => this.cb.onToggleMusicPause && this.cb.onToggleMusicPause());
    const musBtn = document.getElementById('btn-music');
    if (musBtn) musBtn.addEventListener('click', () => this.cb.onNextTrack && this.cb.onNextTrack());
    const helpBtn = document.getElementById('btn-help');
    if (helpBtn) helpBtn.addEventListener('click', () => this.openShortcuts());
    document.getElementById('btn-map').addEventListener('click', () => this.cb.onOpenMap());
    document.getElementById('btn-journal').addEventListener('click', () => this.cb.onOpenJournal());
    document.getElementById('btn-inventory').addEventListener('click', () => this.cb.onOpenInventory());
    document.getElementById('btn-pause').addEventListener('click', () => this.cb.onOpenPause());
    document.getElementById('btn-modal-close').addEventListener('click', () => this.closeModal());
    document.getElementById('btn-dialogue-next').addEventListener('click', () => this.closeDialogue());
    document.getElementById('btn-respawn').addEventListener('click', () => this.cb.onRespawn());
    document.getElementById('btn-death-menu').addEventListener('click', () => this.cb.onReturnMenu());
    document.getElementById('btn-continue-explore').addEventListener('click', () => this.cb.onResumeExplore());
    document.getElementById('btn-victory-menu').addEventListener('click', () => this.cb.onReturnMenu());

    document.querySelectorAll('.weapon-slot').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = btn.getAttribute('data-weapon');
        this.cb.onSelectWeapon(w);
      });
    });

    this.el.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.el.modalBackdrop) this.closeModal();
    });
  }

  setLoadingProgress(pct, text) {
    this.el.loadBar.style.width = `${Math.max(4, Math.min(100, pct))}%`;
    if (text) this.el.loadStatus.textContent = text;
  }

  showLoadingError(msg) {
    this.el.loadError.hidden = false;
    this.el.loadError.textContent = msg;
  }

  showMainMenu(hasSave) {
    document.body.dataset.state = 'menu';
    this.el.loading.hidden = true;
    this.el.hud.hidden = true;
    this.el.cinematic.hidden = true;
    this.el.death.hidden = true;
    this.el.victory.hidden = true;
    this.el.btnContinue.hidden = !hasSave;
    this.el.menu.hidden = false;
    this.closeModal();
  }

  showCinematic(kicker, heading, sub) {
    document.body.dataset.state = 'cinematic';
    this.el.menu.hidden = true;
    this.el.hud.hidden = true;
    this.el.cinKicker.textContent = kicker;
    this.el.cinHeading.textContent = heading;
    this.el.cinSub.textContent = sub;
    this.el.cinematic.hidden = false;
  }

  showHUD() {
    document.body.dataset.state = 'play';
    this.el.loading.hidden = true;
    this.el.menu.hidden = true;
    this.el.cinematic.hidden = true;
    this.el.death.hidden = true;
    this.el.victory.hidden = true;
    this.el.hud.hidden = false;
  }

  showDeath() {
    this.el.death.hidden = false;
    this.el.hud.hidden = true;
  }

  showVictory(summary) {
    this.el.victorySum.textContent = summary;
    this.el.victory.hidden = false;
    this.el.hud.hidden = true;
  }

  toast(kicker, text, duration = 3600) {
    this.el.toastKicker.textContent = kicker;
    this.el.toastText.textContent = text;
    this.el.toast.hidden = false;
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.el.toast.hidden = true;
    }, duration);
  }

  showDialogue(item) {
    this._dialogueOpen = true;
    this.el.dlgSpeaker.textContent = item.speaker || item.title;
    this.el.dlgRole.textContent = item.role || '';
    this.el.dlgEn.textContent = item.en;
    this.el.dlgTe.textContent = item.te || '';
    this.el.dlgTe.hidden = !this.showTelugu || !item.te;
    this.el.dialogue.hidden = false;
    this.el.prompt.hidden = true;
  }

  closeDialogue() {
    if (!this._dialogueOpen) return;
    this._dialogueOpen = false;
    this.el.dialogue.hidden = true;
    if (this.cb.onDialogueClosed) this.cb.onDialogueClosed();
  }

  get isDialogueOpen() {
    return this._dialogueOpen;
  }

  setPrompt(item) {
    if (!item || this._dialogueOpen) {
      this.el.prompt.hidden = true;
      return;
    }
    this.el.promptLabel.textContent = item.label;
    this.el.prompt.hidden = false;
  }

  setActiveWeapon(weapon) {
    document.querySelectorAll('.weapon-slot').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-weapon') === weapon);
    });
    if (this.el.weaponDiamondLabel) {
      const code = weapon === 'spear' ? 'SPR' : weapon === 'bow' ? 'BOW' : 'SWD';
      this.el.weaponDiamondLabel.textContent = code;
    }
  }

  setCameraLabel(label) {
    const camBtn = document.getElementById('btn-cam');
    if (camBtn) camBtn.textContent = label;
  }

  setMusicPaused(paused) {
    const mpBtn = document.getElementById('btn-music-pause');
    if (mpBtn) {
      mpBtn.textContent = paused ? '▶' : '⏸';
      mpBtn.title = paused ? 'Play Music (P)' : 'Pause Music (P)';
    }
  }

  updateHUD(state) {
    const { player, region, objective, timeLabel, lockTarget, targetPos, cameraYaw, enemies, inspectedCount, fps } = state;

    this.el.region.textContent = region.name;
    this.el.objTitle.textContent = objective.title;
    this.el.objDetail.textContent = objective.detail;
    this.el.timeBadge.textContent = timeLabel;

    this.el.hpText.textContent = `${Math.ceil(player.health)} / ${player.maxHealth}`;
    this.el.hpFill.style.width = `${(player.health / player.maxHealth) * 100}%`;
    this.el.stText.textContent = `${Math.round(player.stamina)} / ${player.maxStamina}`;
    this.el.stFill.style.width = `${(player.stamina / player.maxStamina) * 100}%`;
    this.el.xpBadge.textContent = `HERITAGE ${inspectedCount}/4`;
    this.el.fpsBadge.textContent = `${fps} FPS`;
    this.el.fpsBadge.hidden = !this.showFps;

    this.el.hitVig.style.opacity = player.hitFlash > 0 ? String(Math.min(1, player.hitFlash * 2.4)) : '0';
    this.el.reticle.hidden = !player.aiming;

    if (lockTarget && !lockTarget.dead) {
      this.el.lockInd.hidden = false;
      this.el.lockName.textContent = lockTarget.name;
      this.el.lockHp.style.width = `${(lockTarget.health / lockTarget.maxHealth) * 100}%`;
    } else {
      this.el.lockInd.hidden = true;
    }

    // Smooth scrolling SVG tick-mark compass ribbon + heading + bearing marker
    const deg = (((-cameraYaw * 180) / Math.PI) % 360 + 360) % 360;
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    this.el.compassLabel.textContent = dirs[Math.round(deg / 45) % 8];
    if (this.el.compassStrip) {
      // 720px = 360deg (2px/deg), North mark at x=360 centered inside compass bar
      const barW = this.el.compassStrip.parentElement ? this.el.compassStrip.parentElement.clientWidth || 280 : 280;
      const offsetX = barW / 2 - 360 - deg * 2;
      this.el.compassStrip.style.backgroundPositionX = `${offsetX}px`;
    }
    if (targetPos) {
      const targetYaw = Math.atan2(-(targetPos.x - player.position.x), -(targetPos.z - player.position.z));
      let rel = ((targetYaw - cameraYaw + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (rel < -Math.PI) rel += Math.PI * 2;
      const arrow = Math.abs(rel) < 0.32 ? '▲' : rel > 0 ? '▸' : '◂';
      this.el.compassMarker.textContent = `${arrow} ${Math.round(Math.hypot(targetPos.x - player.position.x, targetPos.z - player.position.z))}m`;
      this.el.compassMarker.hidden = false;
    } else {
      this.el.compassMarker.hidden = true;
    }

    this._drawMinimap(player, enemies, targetPos);
  }

  _drawMinimap(player, enemies, targetPos) {
    const ctx = this._minimapCtx;
    if (!ctx) return;
    const w = this.el.minimap.width;
    const r = w / 2;
    const scale = 1.1; // px per meter

    ctx.clearRect(0, 0, w, w);
    ctx.save();
    ctx.beginPath();
    ctx.arc(r, r, r - 2, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#18130e';
    ctx.fillRect(0, 0, w, w);

    // Grid ring
    ctx.strokeStyle = 'rgba(196,151,86,0.18)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(r, r, r * 0.55, 0, Math.PI * 2);
    ctx.stroke();

    const toMap = (wx, wz) => [
      r + (wx - player.position.x) * scale,
      r + (wz - player.position.z) * scale
    ];

    // All 3 roads connecting village, temple, fort & Ramappa
    ctx.strokeStyle = 'rgba(190,154,104,0.38)';
    ctx.lineWidth = 5;
    const drawRoad = (ax, az, bx, bz) => {
      const [x1, y1] = toMap(ax, az);
      const [x2, y2] = toMap(bx, bz);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };
    drawRoad(0, 96, 0, 48);
    drawRoad(48, 4, 78, -28);
    drawRoad(-48, 0, -82, -52);

    // Temple courtyard footprint outline
    const [tx, ty] = toMap(-49, -34);
    ctx.strokeStyle = 'rgba(242,201,125,0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tx, ty, 98 * scale, 86 * scale);

    // Landmarks
    REGIONS.forEach((reg) => {
      const [mx, my] = toMap(reg.x, reg.z);
      ctx.fillStyle = reg.id === 'temple' ? '#f2c97d' : '#9e7a48';
      ctx.beginPath();
      ctx.arc(mx, my, reg.id === 'temple' ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Objective beacon
    if (targetPos) {
      const dx = (targetPos.x - player.position.x) * scale;
      const dz = (targetPos.z - player.position.z) * scale;
      const d = Math.hypot(dx, dz);
      const clamp = Math.min(d, r - 12);
      const bx = r + (d > 0.1 ? (dx / d) * clamp : 0);
      const by = r + (d > 0.1 ? (dz / d) * clamp : 0);
      ctx.fillStyle = '#ffdf7a';
      ctx.beginPath();
      ctx.moveTo(bx, by - 6);
      ctx.lineTo(bx + 5, by);
      ctx.lineTo(bx, by + 6);
      ctx.lineTo(bx - 5, by);
      ctx.closePath();
      ctx.fill();
    }

    // Active enemies
    enemies.forEach((e) => {
      if (e.dead) return;
      const [ex, ey] = toMap(e.position.x, e.position.z);
      ctx.fillStyle = '#d44d42';
      ctx.beginPath();
      ctx.arc(ex, ey, 3.6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Player arrow
    ctx.translate(r, r);
    ctx.rotate(Math.PI - player.yaw);
    ctx.fillStyle = '#fff5dc';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(5.5, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-5.5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  _openModal(kicker, title, htmlOrNode) {
    this.modalOpen = true;
    this.el.modalKicker.textContent = kicker;
    this.el.modalTitle.textContent = title;
    this.el.modalBody.innerHTML = '';
    if (typeof htmlOrNode === 'string') {
      this.el.modalBody.innerHTML = htmlOrNode;
    } else if (htmlOrNode) {
      this.el.modalBody.appendChild(htmlOrNode);
    }
    this.el.modalBackdrop.hidden = false;
    this.cb.onModalStateChange(true);
  }

  closeModal() {
    if (!this.modalOpen) return;
    this.modalOpen = false;
    this.el.modalBackdrop.hidden = true;
    this.cb.onModalStateChange(false);
  }

  openPause() {
    const wrap = document.createElement('div');
    wrap.style.display = 'grid';
    wrap.style.gap = '10px';
    const items = [
      { label: 'Resume Game', cls: 'btn-primary', fn: () => this.closeModal() },
      { label: 'Settings & Soundtrack', cls: 'btn-secondary', fn: () => this.openSettings() },
      { label: 'Controls & Shortcuts (?)', cls: 'btn-secondary', fn: () => this.openShortcuts() },
      { label: 'Historical Notes', cls: 'btn-secondary', fn: () => this.openHistoricalNotes() },
      { label: 'Save & Return to Menu', cls: 'btn-ghost', fn: () => { this.cb.onSave(); this.closeModal(); this.cb.onReturnMenu(); } }
    ];
    items.forEach((it) => {
      const b = document.createElement('button');
      b.className = it.cls;
      b.textContent = it.label;
      b.addEventListener('click', it.fn);
      wrap.appendChild(b);
    });
    this._openModal('PAUSED', 'ORUGALLU', wrap);
  }

  openSettings() {
    const settings = this.cb.getSettings();
    const wrap = document.createElement('div');

    // Graphics Profile
    const qRow = document.createElement('div');
    qRow.className = 'settings-row';
    qRow.innerHTML = `<div><label>Graphics Profile</label><small>Adjusts shadows, SSAO, bloom, and foliage</small></div>`;
    const qSeg = document.createElement('div');
    qSeg.className = 'segmented';
    Object.values(PROFILES).forEach((p) => {
      const b = document.createElement('button');
      b.textContent = p.id.toUpperCase();
      b.classList.toggle('active', settings.quality === p.id);
      b.addEventListener('click', () => {
        this.cb.onSetQuality(p.id);
        this.openSettings();
      });
      qSeg.appendChild(b);
    });
    qRow.appendChild(qSeg);
    wrap.appendChild(qRow);

    // Time of Day
    const tRow = document.createElement('div');
    tRow.className = 'settings-row';
    tRow.innerHTML = `<div><label>Time of Day</label><small>Recomputes sunlight, sky scattering & IBL</small></div>`;
    const tSeg = document.createElement('div');
    tSeg.className = 'segmented';
    Object.values(TIME_PRESETS).forEach((tp) => {
      const b = document.createElement('button');
      b.textContent = tp.label;
      b.classList.toggle('active', settings.timePreset === tp.id);
      b.addEventListener('click', () => {
        this.cb.onSetTime(tp.id);
        this.openSettings();
      });
      tSeg.appendChild(b);
    });
    tRow.appendChild(tSeg);
    wrap.appendChild(tRow);

    // Telugu Subtitles
    const lRow = document.createElement('div');
    lRow.className = 'settings-row';
    lRow.innerHTML = `<div><label>Dialogue Language</label><small>Show Telugu subtitles alongside English</small></div>`;
    const lBtn = document.createElement('button');
    lBtn.textContent = this.showTelugu ? 'EN + తెలుగు' : 'English Only';
    lBtn.addEventListener('click', () => {
      this.showTelugu = !this.showTelugu;
      this.openSettings();
    });
    lRow.appendChild(lBtn);
    wrap.appendChild(lRow);

    // Camera Sensitivity
    const sRow = document.createElement('div');
    sRow.className = 'settings-row';
    sRow.innerHTML = `<div><label>Camera Sensitivity</label><small>${settings.sensitivity.toFixed(1)}x</small></div>`;
    const sIn = document.createElement('input');
    sIn.type = 'range';
    sIn.min = '0.4';
    sIn.max = '2.2';
    sIn.step = '0.1';
    sIn.value = String(settings.sensitivity);
    sIn.addEventListener('input', () => {
      const v = parseFloat(sIn.value);
      this.cb.onSetSensitivity(v);
      sRow.querySelector('small').textContent = `${v.toFixed(1)}x`;
    });
    sRow.appendChild(sIn);
    wrap.appendChild(sRow);

    // Audio Volume & Mute
    const vRow = document.createElement('div');
    vRow.className = 'settings-row';
    vRow.innerHTML = `<div><label>Master Audio</label><small>${settings.muted ? 'Muted' : `${Math.round(settings.volume * 100)}%`}</small></div>`;
    const vControls = document.createElement('div');
    vControls.style.display = 'flex';
    vControls.style.gap = '10px';
    vControls.style.alignItems = 'center';
    const vIn = document.createElement('input');
    vIn.type = 'range';
    vIn.min = '0';
    vIn.max = '1';
    vIn.step = '0.05';
    vIn.value = String(settings.volume);
    vIn.addEventListener('input', () => {
      const v = parseFloat(vIn.value);
      this.cb.onSetVolume(v);
      vRow.querySelector('small').textContent = `${Math.round(v * 100)}%`;
    });
    const mBtn = document.createElement('button');
    mBtn.textContent = settings.muted ? 'Unmute' : 'Mute';
    mBtn.style.minHeight = '32px';
    mBtn.style.padding = '4px 10px';
    mBtn.addEventListener('click', () => {
      this.cb.onToggleMute();
      this.openSettings();
    });
    vControls.appendChild(vIn);
    vControls.appendChild(mBtn);
    vRow.appendChild(vControls);
    wrap.appendChild(vRow);

    // FPS Counter Toggle & Dynamic Resolution Scaling
    const fRow = document.createElement('div');
    fRow.className = 'settings-row';
    fRow.innerHTML = `<div><label>Performance Overlay</label><small>Show live FPS counter in HUD</small></div>`;
    const fBtn = document.createElement('button');
    fBtn.textContent = this.showFps ? 'FPS: ON' : 'FPS: OFF';
    fBtn.addEventListener('click', () => {
      this.showFps = !this.showFps;
      this.openSettings();
    });
    fRow.appendChild(fBtn);
    wrap.appendChild(fRow);

    // Soundtrack / Music Selector (Auto Context + All 7 Original Tracks!)
    const muHeader = document.createElement('div');
    muHeader.className = 'settings-row';
    muHeader.style.flexDirection = 'column';
    muHeader.style.alignItems = 'stretch';
    const currentLabel = settings.musicMode === 'auto'
      ? `Auto (${settings.nowPlaying ? settings.nowPlaying.title : 'Context'})`
      : settings.musicMode === 'off'
        ? 'Off'
        : (settings.nowPlaying ? settings.nowPlaying.title : settings.musicMode);
    const topBar = document.createElement('div');
    topBar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;width:100%;margin-bottom:8px;gap:8px;flex-wrap:wrap;';
    topBar.innerHTML = `<div><label>Soundtrack / Music</label><small>Now: ${currentLabel}${settings.musicPaused ? ' · PAUSED' : ''}</small></div>`;
    const ppBtn = document.createElement('button');
    ppBtn.textContent = settings.musicPaused ? '▶ Play Music' : '⏸ Pause Music';
    ppBtn.style.cssText = 'min-height:32px;padding:4px 12px;font-size:0.72rem;';
    ppBtn.addEventListener('click', () => {
      this.cb.onToggleMusicPause && this.cb.onToggleMusicPause();
      this.openSettings();
    });
    topBar.appendChild(ppBtn);
    muHeader.appendChild(topBar);

    const muList = document.createElement('div');
    muList.style.display = 'grid';
    muList.style.gridTemplateColumns = 'repeat(auto-fit, minmax(210px, 1fr))';
    muList.style.gap = '6px';

    const makeTrackBtn = (label, sub, modeId) => {
      const b = document.createElement('button');
      const isAct = settings.musicMode === modeId;
      b.className = isAct ? 'btn-primary' : 'btn-secondary';
      b.style.padding = '8px 10px';
      b.style.textAlign = 'left';
      b.style.textTransform = 'none';
      b.style.fontFamily = 'Inter, sans-serif';
      b.style.fontSize = '0.78rem';
      b.innerHTML = `<div style="font-weight:700;">${isAct ? '♪ ' : ''}${label}</div><div style="font-size:0.68rem;opacity:0.8;">${sub}</div>`;
      b.addEventListener('click', () => {
        this.cb.onSelectMusic && this.cb.onSelectMusic(modeId);
        this.openSettings();
      });
      return b;
    };

    muList.appendChild(makeTrackBtn('Auto (By Area & Battle)', 'Switches automatically', 'auto'));
    muList.appendChild(makeTrackBtn('Music Off', 'Ambient nature & SFX only', 'off'));
    SOUNDTRACKS.forEach((tr) => {
      muList.appendChild(makeTrackBtn(tr.title, `${tr.te} · ${tr.role}`, tr.id));
    });
    muHeader.appendChild(muList);
    wrap.appendChild(muHeader);

    // Optional Voice Narration Toggle (Web Speech API)
    const nRow = document.createElement('div');
    nRow.className = 'settings-row';
    nRow.innerHTML = `<div><label>Voice Narration</label><small>Speak monument descriptions aloud</small></div>`;
    const nBtn = document.createElement('button');
    nBtn.textContent = settings.voice ? 'Voice: ON' : 'Voice: OFF';
    nBtn.addEventListener('click', () => {
      this.cb.onToggleVoice && this.cb.onToggleVoice();
      this.openSettings();
    });
    nRow.appendChild(nBtn);
    wrap.appendChild(nRow);

    // Fullscreen button (great for mobile landscape & desktop immersion!)
    const fsRow = document.createElement('div');
    fsRow.className = 'settings-row';
    fsRow.innerHTML = `<div><label>Display</label><small>Enter fullscreen landscape mode</small></div>`;
    const fsBtn = document.createElement('button');
    fsBtn.textContent = document.fullscreenElement ? 'Exit Fullscreen' : 'Fullscreen';
    fsBtn.addEventListener('click', () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
      this.closeModal();
    });
    fsRow.appendChild(fsBtn);
    wrap.appendChild(fsRow);

    this._openModal('CONFIGURATION', 'Settings', wrap);
  }

  openMap(playerPos) {
    const wrap = document.createElement('div');
    wrap.className = 'world-map-wrap';
    const canvas = document.createElement('canvas');
    canvas.id = 'world-map-canvas';
    canvas.width = 640;
    canvas.height = 400;
    wrap.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1d1610';
    ctx.fillRect(0, 0, 640, 400);
    const toC = (x, z) => [320 + x * 2.2, 200 + z * 1.65];

    // Roads
    ctx.strokeStyle = '#73583a';
    ctx.lineWidth = 5;
    const drawLine = (x1, z1, x2, z2) => {
      const [ax, ay] = toC(x1, z1);
      const [bx, by] = toC(x2, z2);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    };
    drawLine(0, 82, 0, 12);
    drawLine(0, 8, 92, -48);
    drawLine(0, 8, -92, -68);

    REGIONS.forEach((reg) => {
      const [mx, my] = toC(reg.x, reg.z);
      ctx.fillStyle = reg.id === 'temple' ? '#f2c97d' : '#c49655';
      ctx.beginPath();
      ctx.arc(mx, my, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f3e8d5';
      ctx.font = '600 13px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.fillText(reg.name, mx, my - 14);
    });

    const [px, py] = toC(playerPos.x, playerPos.z);
    ctx.fillStyle = '#6ce0ff';
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();

    const grid = document.createElement('div');
    grid.className = 'fast-travel-grid';
    [
      { label: 'Village Road', x: 0, z: 82 },
      { label: 'Thousand Pillar Temple', x: 0, z: 42 },
      { label: 'Warangal Fort Toranas', x: 92, z: -22 },
      { label: 'Ramappa Temple', x: -92, z: -42 },
      { label: 'Bhadrakali Temple', x: -76, z: 38 },
      { label: 'Pakhal Lake Bund', x: 90, z: 56 }
    ].forEach((dest) => {
      const b = document.createElement('button');
      b.className = 'btn-secondary';
      b.textContent = `Travel: ${dest.label}`;
      b.addEventListener('click', () => {
        this.cb.onFastTravel(dest.x, dest.z);
        this.closeModal();
      });
      grid.appendChild(b);
    });
    wrap.appendChild(grid);

    this._openModal('TELANGANA · KAKATIYA DOMAIN', 'World Map & Fast Travel', wrap);
  }

  openJournal(quests) {
    const wrap = document.createElement('div');
    quests.forEach((q) => {
      const card = document.createElement('div');
      card.className = `quest-card ${q.done ? 'done' : q.active ? 'active' : ''}`;
      card.innerHTML = `<h3 style="font-size:0.96rem;color:${q.done ? '#97c99f' : '#f2c97d'};margin-bottom:4px;">${q.done ? '✓ ' : ''}${q.title}</h3><p style="font-size:0.86rem;color:#d6c7b0;">${q.desc}</p>`;
      wrap.appendChild(card);
    });
    this._openModal('CHRONICLES', 'Quest Log', wrap);
  }

  openInventory(activeWeapon) {
    const wrap = document.createElement('div');
    const items = [
      { id: 'sword', name: 'Deccan Khanda Sword', stats: 'Balanced · Fast combos · Pair with hide shield' },
      { id: 'spear', name: 'Kakatiya War Spear (Bhalla)', stats: 'Long reach · Piercing heavy thrust' },
      { id: 'bow', name: 'Composite Horn Bow', stats: 'Ranged · Hold Right Click to aim & Left Click to fire' }
    ];
    items.forEach((it) => {
      const card = document.createElement('div');
      card.className = 'gear-card';
      card.style.display = 'flex';
      card.style.justifyContent = 'space-between';
      card.style.alignItems = 'center';
      card.style.gap = '12px';
      card.innerHTML = `<div><h3 style="font-size:0.95rem;color:#f2c97d;">${it.name}</h3><p style="font-size:0.82rem;color:#baa88d;margin-top:3px;">${it.stats}</p></div>`;
      const btn = document.createElement('button');
      btn.textContent = activeWeapon === it.id ? 'Equipped' : 'Equip';
      btn.disabled = activeWeapon === it.id;
      btn.addEventListener('click', () => {
        this.cb.onSelectWeapon(it.id);
        this.openInventory(it.id);
      });
      card.appendChild(btn);
      wrap.appendChild(card);
    });
    this._openModal('ARMORY', 'Warrior Equipment', wrap);
  }

  openShortcuts() {
    const rows = [
      ['WASD / Arrows', 'Move warrior (or fly in Fly mode)'],
      ['Mouse / Drag', 'Rotate camera (no pointer lock required)'],
      ['Z / X  or  [ / ]', 'Turn camera left/right (trackpad friendly)'],
      ['Scroll Wheel', 'Zoom smoothly between POV and Follow'],
      ['V', 'Cycle Camera Mode: Follow / POV / Free Fly'],
      ['H', 'Summon / Mount / Dismount Warhorse (Shift = Gallop)'],
      ['Shift', 'Sprint (or boost speed in Fly mode)'],
      ['Left Click', 'Light attack / Fire bow arrow'],
      ['Shift + Left Click', 'Heavy attack'],
      ['Right Click (Hold)', 'Block / 280 ms Perfect Parry / Aim Bow'],
      ['C', 'Dodge roll (down in Fly mode)'],
      ['Space', 'Jump (up in Fly mode)'],
      ['1 / 2 / 3  or  Q', 'Switch weapon (Sword / Spear / Bow)'],
      ['Tab', 'Toggle Enemy Target Lock-On'],
      ['E', 'Interact (NPCs, shrines, bell, Perini drum, war drum, repair)'],
      ['P', 'Pause / Play Music independently'],
      ['N', 'Next soundtrack track (12-song jukebox)'],
      ['K', 'Mute / Unmute all audio'],
      ['M / J / I', 'World Map & Fast Travel / Quest Log / Gear'],
      ['?  or  F1', 'Open this Controls & Shortcuts guide'],
      ['Esc', 'Pause menu / Close modal or dialogue']
    ];
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;gap:6px;';
    rows.forEach(([k, d]) => {
      const r = document.createElement('div');
      r.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 10px;background:rgba(14,10,8,0.62);border:1px solid rgba(196,151,86,0.16);border-radius:2px;font-size:0.84rem;';
      r.innerHTML = `<kbd style="background:#d8a657;color:#160e07;font-family:Cinzel,serif;font-weight:700;padding:3px 8px;border-radius:2px;font-size:0.74rem;white-space:nowrap;">${k}</kbd><span style="color:#dfd1bb;text-align:right;">${d}</span>`;
      grid.appendChild(r);
    });
    const mob = document.createElement('div');
    mob.className = 'note-block';
    mob.innerHTML = '<strong>Mobile Touch Buttons:</strong> Left joystick move · Right area drag to look · <code>ATK</code> <code>HVY</code> <code>BLK</code> <code>JMP</code> <code>USE</code> <code>RUN</code> <code>WPN</code> <code>LCK</code> <code>CAM</code> (Follow/POV/Fly) <code>HRS</code> (Horse).';
    grid.appendChild(mob);
    this._openModal('QUICK REFERENCE', 'Controls & Shortcuts', grid);
  }

  openHistoricalNotes() {
    this._openModal('HISTORICAL GROUNDING', 'Kakatiya Kingdom & Sources', `
      <div class="note-block">
        <strong>Thousand Pillar Temple (Hanamkonda, c. 1163 CE)</strong><br>
        Constructed under Kakatiya king Rudradeva as a <em>Trikuta</em> (triple-shrine) dedicated to Shiva, Vishnu, and Surya. Built on a raised stone <em>adhishthana</em> platform with lathe-turned black basalt/dolerite pillars, open Ranga Mandapam sightlines, and a detached monolithic Nandi pavilion.
      </div>
      <div class="note-block">
        <strong>Warangal Fort (Orugallu)</strong><br>
        Famous for its four cardinal <em>Kakatiya Kala Toranas</em> featuring split granite pillars, upturned <em>hansa</em> (swan-tail foliage) beam ends, lotus bud pendants, and defensive earthen and granite bastions expanded under Ganapatideva and Rani Rudrama Devi.
      </div>
      <div class="note-block">
        <strong>Ramappa Temple (Palampet, c. 1213 CE)</strong><br>
        Known for porous lightweight bricks capable of floating on water (~0.9 g/cm³), reducing structural load on the sanctum, and slender black dolerite <em>madanika</em> bracket figures that inspired the revival of Perini dance.
      </div>
      <div class="note-block">
        <strong>Distinguishing Fiction from History</strong><br>
        The protagonist Rudra, village NPCs, raider skirmishes, and stylized Telugu glyphs on the temple stele are fictional/illustrative elements created for gameplay and atmosphere, distinct from documented archaeological records.
      </div>
    `);
  }
}
