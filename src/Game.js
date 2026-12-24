import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SSAOPass } from 'three/examples/jsm/postprocessing/SSAOPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { PerformanceManager } from './PerformanceManager.js';
import { TextureLibrary } from './Textures.js';
import { AudioManager } from './AudioManager.js';
import { World } from './World.js';
import { Player } from './Player.js';
import { Horse } from './Horse.js';
import { CameraController } from './CameraController.js';
import { InputManager } from './InputManager.js';
import { MobileControls } from './MobileControls.js';
import { CombatSystem } from './CombatSystem.js';
import { EnemyManager } from './EnemyAI.js';
import { NPCSystem } from './NPCSystem.js';
import { MissionManager } from './MissionManager.js';
import { UIManager } from './UIManager.js';
import { AssetPipeline } from './AssetPipeline.js';
import { PeriniGame } from './PeriniGame.js';
import { SiegeManager } from './SiegeManager.js';

const SAVE_KEY = 'orugallu_last_empire_save_v1';

/** Subtle cinematic warm-Deccan color grade + film vignette pass. */
const DeccanGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uContrast: { value: 1.11 },
    uSaturation: { value: 1.06 },
    uVignette: { value: 0.32 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uContrast;
    uniform float uSaturation;
    uniform float uVignette;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, uSaturation);
      col = (col - 0.5) * uContrast + 0.5;
      // Richer filmic cool-shadow / warm-highlight split tone (authentic cinema look)
      col += vec3(-0.012, 0.0, 0.018) * (1.0 - luma);
      col += vec3(0.014, 0.007, -0.006) * luma;
      // Very subtle micro film grain prevents plastic/flat digital gradients
      col += (hash(vUv * 900.0) - 0.5) * 0.014;
      float dist = distance(vUv, vec2(0.5));
      col *= 1.0 - smoothstep(0.40, 0.92, dist) * uVignette;
      gl_FragColor = vec4(max(col, 0.0), tex.a);
    }
  `
};

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.state = 'loading'; // loading | menu | cinematic | play | paused | dead
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.nearestInteractable = null;
    this._hudTick = 0;
    this._saveTick = 0;

    this.perf = new PerformanceManager();
    this.audio = new AudioManager();

    this.ui = new UIManager({
      onNewGame: () => this.startNewGame(),
      onFreeExplore: () => this.startFreeExplore(),
      onContinue: () => this.continueGame(),
      onSkipCutscene: () => this.endCinematic(),
      onCycleCamera: () => this.cycleCameraMode(),
      onOpenMap: () => this.ui.openMap(this.player.position),
      onOpenJournal: () => this.ui.openJournal(this.missions.getQuestList()),
      onOpenInventory: () => this.ui.openInventory(this.player.weapon),
      onOpenPause: () => this.togglePause(),
      onSelectWeapon: (w) => {
        this.player.setWeapon(w);
        this.ui.setActiveWeapon(w);
      },
      onSetQuality: (id) => {
        this.perf.setProfile(id);
        this._applyQualityProfile();
      },
      getSettings: () => ({
        quality: this.perf.profileId,
        timePreset: this.world ? this.world.timePresetId : 'golden',
        sensitivity: this.cameraCtrl ? this.cameraCtrl.sensitivity : 1.0,
        volume: this.audio.volume,
        muted: this.audio.muted,
        voice: this.audio.voiceEnabled,
        musicMode: this.audio.musicMode,
        musicPaused: this.audio.musicPaused,
        nowPlaying: this.audio.currentTrack
      }),
      onSelectMusic: (modeId) => {
        this.audio.unlock();
        const tr = this.audio.setMusicMode(modeId);
        this.ui.setMusicPaused(this.audio.musicPaused);
        if (modeId === 'off') {
          this.ui.toast('MUSIC OFF', 'Ambient soundscape active', 1600);
        } else if (tr) {
          this.ui.toast('NOW PLAYING', `${tr.title} · ${tr.te}`, 2200);
        }
      },
      onToggleMusicPause: () => {
        this.audio.unlock();
        const res = this.audio.toggleMusicPause();
        this.ui.setMusicPaused(res.paused);
        this.ui.toast(res.paused ? 'MUSIC PAUSED' : 'MUSIC PLAYING', res.track ? `${res.track.title}` : 'Press P to resume', 1500);
      },
      onNextTrack: () => {
        this.audio.unlock();
        const tr = this.audio.playNextTrack();
        this.ui.setMusicPaused(false);
        if (tr) this.ui.toast('NEXT TRACK', `${tr.title} · ${tr.te}`, 2200);
      },
      onSetTime: (id) => this.world.applyTimePreset(id),
      onSetSensitivity: (v) => { this.cameraCtrl.sensitivity = v; },
      onSetVolume: (v) => this.audio.setVolume(v),
      onToggleVoice: () => {
        this.audio.voiceEnabled = !this.audio.voiceEnabled;
        if (!this.audio.voiceEnabled) this.audio.stopSpeech();
      },
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        this.ui.toast('AUDIO', muted ? 'Sound muted' : 'Sound restored', 1400);
      },
      onFastTravel: (x, z) => {
        const fy = this.world.getFloorHeight(x, z, 2.5);
        this.player.position.set(x, fy, z);
        this.player.velocity.set(0, 0, 0);
        this.combat.lockTarget = null;
        this.ui.toast('FAST TRAVEL', 'Arrived at destination');
        this.audio.playTempleBell();
      },
      onModalStateChange: (open) => {
        if (open) {
          this.input.enabled = false;
          this.input.unlockPointer();
        } else if (this.state === 'play' && !this.ui.isDialogueOpen) {
          this.input.enabled = true;
        }
      },
      onDialogueClosed: () => {
        this.audio.stopSpeech();
        if (this.state === 'play' && !this.ui.modalOpen) {
          this.input.enabled = true;
        }
      },
      onSave: () => this.saveProgress(),
      onRespawn: () => this.respawnPlayer(),
      onReturnMenu: () => this.returnToMenu(),
      onResumeExplore: () => {
        this.state = 'play';
        this.input.enabled = true;
        this.ui.showHUD();
      }
    });
  }

  async init() {
    this.ui.setLoadingProgress(12, 'Initializing WebGL2 rendering engine…');
    await this._nextFrame();

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = this.perf.profile.shadowsEnabled;
    this.renderer.shadowMap.type = this.perf.profile.softShadows ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.perf.profile.pixelRatioCap));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.2, this.perf.profile.farClip);
    this.cameraCtrl = new CameraController(this.camera);

    this.ui.setLoadingProgress(32, 'Forging granite, black dolerite & carved reliefs…');
    await this._nextFrame();
    this.texLib = new TextureLibrary(this.perf.profile.textureAnisotropy);

    this.ui.setLoadingProgress(56, 'Raising the Thousand Pillar Temple of Hanamkonda…');
    await this._nextFrame();
    this.world = new World(this.scene, this.renderer, this.texLib, this.perf);

    this.ui.setLoadingProgress(76, 'Preparing warrior, villagers & guardians…');
    await this._nextFrame();
    this.player = new Player(this.scene, this.texLib, this.audio);
    this.horse = new Horse(this.scene, this.texLib);
    this.enemies = new EnemyManager(this.scene, this.texLib);
    this.npcs = new NPCSystem(this.scene, this.texLib, (it) => this.world.interactables.push(it));
    this.combat = new CombatSystem(this.scene, this.texLib, this.audio, this.cameraCtrl);
    this.combat.onParry = () => this.ui.toast('PERFECT PARRY', 'Enemy staggered · +18 Stamina', 1400);
    this.player.slashArcTrigger = (pos, yaw, heavy, step) => this.combat.spawnSlashArc(pos, yaw, heavy, step);
    this.missions = new MissionManager();
    this.perini = new PeriniGame(this.audio, (res) => {
      this.input.enabled = true;
      if (res.completed) {
        this.ui.toast('PERINI COMPLETE', `Score: ${res.score} · Misses: ${res.misses}`, 3400);
        this.audio.playTempleBell();
      }
    });
    this.siege = new SiegeManager(this.scene, this.texLib, this.audio, this.ui);
    this.assetPipeline = new AssetPipeline(this.renderer);
    this.assetPipeline.loadOptionalManifest().catch(() => {});

    this.input = new InputManager(this.canvas, this.cameraCtrl);
    this.mobile = new MobileControls(this.input, this.cameraCtrl);
    this._bindInputCallbacks();

    // Expose instant boot progress and remove artificial frame stalls!
    this.ui.setLoadingProgress(90, 'Configuring cinematic lighting & post-processing…');
    await this._nextFrame();
    this._setupPostProcessing();
    window.addEventListener('pointerdown', () => this.audio.unlock(), { once: true });

    window.addEventListener('resize', () => this._handleResize());

    this.ui.setLoadingProgress(100, 'Entering Orugallu…');
    await this._nextFrame();

    // Start live animated 3D background menu framing the Thousand Pillar Temple!
    this.state = 'menu';
    this.ui.showMainMenu(this._hasSave());
    this.mobile.setVisible(false);
    this.clock.start();
    this._loop();

    // Expose read-only inspection helper for verification & debugging
    const self = this;
    window.__orugallu = {
      get state() { return self.state; },
      game: self,
      teleport: (x, z) => {
        this.player.position.set(x, 0, z);
        this.player.position.y = this.world.getFloorHeight(x, z, 2);
      },
      setTime: (id) => this.world.applyTimePreset(id),
      setQuality: (id) => { this.perf.setProfile(id); this._applyQualityProfile(); },
      startGame: () => this.startNewGame(),
      skipCinematic: () => this.endCinematic(),
      getStats: () => ({
        fps: this.perf.fps,
        pos: this.player.position.toArray().map((n) => Number(n.toFixed(2))),
        hp: this.player.health,
        weapon: this.player.weapon,
        inspected: this.missions.inspected.size,
        defeated: this.enemies.defeatedCount,
        drawCalls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles
      })
    };
  }

  _nextFrame() {
    // Yield cleanly via macro-task so backgrounded/throttled tabs never stall startup on rAF!
    return new Promise((resolve) => setTimeout(resolve, 0));
  }

  _setupPostProcessing() {
    if (this.composer) {
      if (this.composer.renderTarget1) this.composer.renderTarget1.dispose();
      if (this.composer.renderTarget2) this.composer.renderTarget2.dispose();
    }
    if (this.bloomPass && this.bloomPass.dispose) this.bloomPass.dispose();
    if (this.ssaoPass && this.ssaoPass.dispose) this.ssaoPass.dispose();
    this.bloomPass = null;
    this.ssaoPass = null;

    const p = this.perf.profile;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    if (p.ssao) {
      try {
        this.ssaoPass = new SSAOPass(this.scene, this.camera, Math.floor(w * 0.65), Math.floor(h * 0.65));
        this.ssaoPass.kernelRadius = 8;
        this.ssaoPass.minDistance = 0.002;
        this.ssaoPass.maxDistance = 0.09;
        this.composer.addPass(this.ssaoPass);
      } catch {
        // Fallback smoothly without SSAO on unsupported GPU combos
      }
    }

    if (p.bloom) {
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(w, h),
        p.bloomStrength,
        0.55,
        0.92 // High threshold so only oil flames & specular sun glint bloom!
      );
      this.composer.addPass(this.bloomPass);
    }

    this.gradePass = new ShaderPass(DeccanGradeShader);
    this.composer.addPass(this.gradePass);
    this.composer.addPass(new OutputPass());
  }

  _applyQualityProfile() {
    const p = this.perf.profile;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, p.pixelRatioCap));
    this.renderer.shadowMap.type = p.softShadows ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    this.texLib.setAnisotropy(p.textureAnisotropy);
    this.camera.far = p.farClip;
    this.camera.updateProjectionMatrix();
    this.world.updateShadowSettings();
    this._setupPostProcessing();
  }

  _handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) this.composer.setSize(w, h);
  }

  _bindInputCallbacks() {
    this.input.onAnyGesture = () => this.audio.unlock();

    this.input.onAttack = (heavy) => {
      if (this.state !== 'play' || this.ui.isDialogueOpen || this.ui.modalOpen) return;
      if (this.player.weapon === 'bow') {
        if (this.player.stamina < 8) return;
        this.player.stamina -= 8;
        // Aim from bow hand straight toward center-screen camera crosshair target point
        const origin = this.player.position.clone().add(new THREE.Vector3(0, 1.55, 0));
        const camDir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
        const aimPoint = this.camera.position.clone().addScaledVector(camDir, 28);
        if (this.combat.lockTarget && !this.combat.lockTarget.dead) {
          aimPoint.copy(this.combat.lockTarget.position).add(new THREE.Vector3(0, 1.3, 0));
        }
        const dir = aimPoint.sub(origin).normalize();
        this.combat.fireArrow(origin, dir, true, heavy ? 44 : 28);
      } else {
        this.player.triggerAttack(heavy);
      }
    };

    this.input.onDodge = () => {
      if (this.state !== 'play' || this.ui.isDialogueOpen || this.ui.modalOpen) return;
      const st = this.input.getState();
      const fwd = new THREE.Vector3(-Math.sin(this.cameraCtrl.yaw), 0, -Math.cos(this.cameraCtrl.yaw));
      const right = new THREE.Vector3(Math.cos(this.cameraCtrl.yaw), 0, -Math.sin(this.cameraCtrl.yaw));
      const dir = new THREE.Vector3().addScaledVector(fwd, st.moveY).addScaledVector(right, st.moveX);
      this.player.triggerDodge(dir);
    };

    this.input.onMute = () => {
      const muted = this.audio.toggleMute();
      this.ui.toast('AUDIO', muted ? 'Sound muted' : 'Sound restored', 1400);
    };
    this.input.onNextTrack = () => {
      this.audio.unlock();
      const tr = this.audio.playNextTrack();
      this.ui.setMusicPaused(false);
      if (tr) this.ui.toast('NEXT TRACK', `${tr.title} · ${tr.te}`, 2200);
    };
    this.input.onToggleMusicPause = () => {
      this.audio.unlock();
      const res = this.audio.toggleMusicPause();
      this.ui.setMusicPaused(res.paused);
      this.ui.toast(res.paused ? 'MUSIC PAUSED' : 'MUSIC PLAYING', res.track ? res.track.title : '', 1400);
    };
    this.input.onHelp = () => {
      if (this.ui.modalOpen) this.ui.closeModal();
      else this.ui.openShortcuts();
    };

    this.input.onJump = () => {
      if (this.state !== 'play' || this.ui.isDialogueOpen || this.ui.modalOpen) return;
      const st = this.input.getState();
      if (Math.hypot(st.moveX, st.moveY) > 0.2 && this.player.grounded && this.combat.lockTarget) {
        const fwd = new THREE.Vector3(-Math.sin(this.cameraCtrl.yaw), 0, -Math.cos(this.cameraCtrl.yaw));
        const right = new THREE.Vector3(Math.cos(this.cameraCtrl.yaw), 0, -Math.sin(this.cameraCtrl.yaw));
        const dir = new THREE.Vector3().addScaledVector(fwd, st.moveY).addScaledVector(right, st.moveX);
        this.player.triggerDodge(dir);
      } else {
        this.player.triggerJump();
      }
    };

    this.input.onInteract = () => {
      if (this.state !== 'play' || this.ui.modalOpen) return;
      if (this.ui.isDialogueOpen) {
        this.ui.closeDialogue();
        return;
      }
      if (this.nearestInteractable) {
        const it = this.nearestInteractable;
        if (it.id === 'play_perini') {
          this.input.enabled = false;
          this.input.unlockPointer();
          this.perini.start();
          return;
        }
        if (it.id === 'start_siege') {
          this.siege.start(this.enemies);
          return;
        }
        if (it.id === 'repair_gate') {
          if (!this.siege.repairGate()) {
            this.ui.toast('TORANA GATE', 'Sound the War Drum to begin siege defense', 2200);
          }
          return;
        }
        this.input.enabled = false;
        this.input.unlockPointer();
        this.ui.showDialogue(it);
        if (this.audio.voiceEnabled) {
          this.audio.speak(this.ui.showTelugu && it.te ? it.te : it.en, Boolean(this.ui.showTelugu && it.te));
        }
        const newlyInspected = this.missions.recordInspection(it.id);
        this.audio.playTempleBell();
        if (it.id === 'ring_bell') {
          this.world.bellRingEnergy = 1.0;
        }
        if (it.id === 'inspect_sanctum') {
          this.player.health = this.player.maxHealth;
          this.player.stamina = this.player.maxStamina;
          this.combat.spawnSparks(this.player.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 14, '#ffe89c');
          this.ui.toast('SANCTUM BLESSING', 'Vitality & Stamina restored', 2200);
        }
        if (newlyInspected) this.saveProgress();
      }
    };

    this.input.onWeaponSlot = (w) => {
      if (this.state !== 'play' || this.ui.isDialogueOpen || this.ui.modalOpen) return;
      this.player.setWeapon(w);
      this.ui.setActiveWeapon(w);
    };
    this.input.onCycleWeapon = () => {
      if (this.state !== 'play' || this.ui.isDialogueOpen || this.ui.modalOpen) return;
      const w = this.player.cycleWeapon();
      this.ui.setActiveWeapon(w);
    };
    this.input.onLockToggle = () => {
      if (this.state !== 'play' || this.ui.isDialogueOpen || this.ui.modalOpen) return;
      const locked = this.combat.toggleLockOn(this.player, this.enemies.enemies);
      if (locked) this.ui.toast('TARGET LOCK', locked.name, 1400);
    };
    this.input.onPause = () => this.togglePause();
    this.input.onMap = () => { if (this.state === 'play') this.ui.openMap(this.player.position); };
    this.input.onJournal = () => { if (this.state === 'play') this.ui.openJournal(this.missions.getQuestList()); };
    this.input.onInventory = () => { if (this.state === 'play') this.ui.openInventory(this.player.weapon); };
    this.input.onCycleCamera = () => { if (this.state === 'play') this.cycleCameraMode(); };
    this.input.onToggleHorse = () => { if (this.state === 'play') this.toggleHorse(); };
  }

  toggleHorse() {
    if (this.cameraCtrl.mode === 'explore') return;
    if (this.horse.mounted) {
      this.horse.mounted = false;
      this.player.mounted = false;
      this.player.position.x += Math.cos(this.player.yaw) * 1.15;
      this.player.position.z -= Math.sin(this.player.yaw) * 1.15;
      this.player.position.y = this.world.getFloorHeight(this.player.position.x, this.player.position.z, 2);
      this.ui.toast('DISMOUNTED', 'Press H anytime to summon your warhorse', 1800);
    } else {
      this.horse.summonNear(this.player.position, this.player.yaw);
      this.horse.mounted = true;
      this.player.mounted = true;
      this.audio.playDrum();
      this.ui.toast('MOUNTED WARHORSE', 'Hold Shift to gallop · Press H to dismount', 2200);
    }
  }

  cycleCameraMode() {
    const mode = this.cameraCtrl.cycleMode(this.player.position);
    this.ui.setCameraLabel(this.cameraCtrl.modeLabel);
    document.body.classList.toggle('flying', mode === 'explore');
    const msgs = {
      follow: 'Third-Person Follow · Scroll to zoom',
      pov: 'First-Person POV · Step inside the temple!',
      explore: 'Free Explore Fly · WASD + Space/C to soar'
    };
    this.ui.toast(this.cameraCtrl.modeLabel.toUpperCase(), msgs[mode] || '', 2400);
  }

  startFreeExplore() {
    this.audio.unlock();
    this.missions = new MissionManager();
    this.combat.clear();
    this.enemies.spawnAll();
    this.player.respawn(0, 42);
    this.player.position.y = this.world.getFloorHeight(0, 42, 2);
    this.cameraCtrl.yaw = Math.PI;
    this.cameraCtrl.pitch = 0.08;
    this.cameraCtrl.setMode('pov', this.player.position);
    this.ui.setCameraLabel(this.cameraCtrl.modeLabel);
    this.state = 'play';
    this.input.enabled = true;
    this.ui.showHUD();
    this.mobile.setVisible(true);
    this.ui.toast('EXPLORE & POV MODE', 'Press V to switch Follow / POV / Free Fly', 3800);
  }

  togglePause() {
    if (this.ui.isDialogueOpen) {
      this.ui.closeDialogue();
      return;
    }
    if (this.ui.modalOpen) {
      this.ui.closeModal();
      return;
    }
    if (this.state === 'play') this.ui.openPause();
  }

  startNewGame() {
    this.audio.unlock();
    this.audio.setAnthemMode(true);
    this.audio.playDrum();
    this.missions = new MissionManager();
    this.combat.clear();
    this.enemies.spawnAll();
    this.player.respawn(0, 82);
    this.player.setWeapon('sword');
    this.ui.setActiveWeapon('sword');
    this.cameraCtrl.yaw = Math.PI;
    this.cameraCtrl.pitch = 0.22;

    // Opening cinematic sweep from Thousand Pillar Temple down to the village warrior!
    this.state = 'cinematic';
    this.input.enabled = false;
    this.mobile.setVisible(false);
    this.ui.showCinematic('KAKATIYA KINGDOM · HANAMKONDA', 'THOUSAND PILLAR TEMPLE', 'వేయి స్తంభాల గుడి · ఓరుగల్లు');
    this.audio.playTempleBell();

    this.cameraCtrl.setCinematic(
      (t) => {
        const s = t * t * (3 - 2 * t);
        const pos = new THREE.Vector3(
          Math.sin(s * Math.PI) * 28,
          12.5 - s * 7.8,
          -4 + s * 93
        );
        const look = new THREE.Vector3(0, 3.2 - s * 1.4, -2 + s * 80);
        return { pos, look };
      },
      7.2,
      () => this.endCinematic()
    );
  }

  endCinematic() {
    this.cameraCtrl.stopCinematic();
    this.state = 'play';
    this.input.enabled = true;
    this.audio.setAnthemMode(false);
    this.ui.showHUD();
    this.mobile.setVisible(true);
    this.ui.toast('OBJECTIVE', 'Follow the road north to the Thousand Pillar Temple', 4200);
  }

  continueGame() {
    this.audio.unlock();
    const saved = this._loadSave();
    if (!saved) {
      this.startNewGame();
      return;
    }
    this.missions.deserialize(saved.missions);
    this.combat.clear();
    this.enemies.spawnAll(saved.defeatedEnemyIds || []);
    this.player.respawn(saved.pos[0], saved.pos[2]);
    this.player.position.y = this.world.getFloorHeight(saved.pos[0], saved.pos[2], 2.5);
    if (typeof saved.hp === 'number' && saved.hp > 0) this.player.health = Math.min(this.player.maxHealth, saved.hp);
    if (typeof saved.yaw === 'number') {
      this.player.yaw = saved.yaw;
      this.cameraCtrl.yaw = saved.yaw;
    }
    if (saved.weapon) {
      this.player.setWeapon(saved.weapon);
      this.ui.setActiveWeapon(saved.weapon);
    }
    if (saved.timePreset) this.world.applyTimePreset(saved.timePreset);
    this.state = 'play';
    this.input.enabled = true;
    this.ui.showHUD();
    this.mobile.setVisible(true);
    this.ui.toast('WELCOME BACK', 'Your journey in Orugallu resumes');
  }

  respawnPlayer() {
    this.combat.clear();
    this.player.respawn(0, 82);
    this.enemies.spawnAll();
    this.state = 'play';
    this.input.enabled = true;
    this.ui.showHUD();
    this.mobile.setVisible(true);
  }

  returnToMenu() {
    this.input.enabled = false;
    this.input.unlockPointer();
    this.mobile.setVisible(false);
    this.state = 'menu';
    this.audio.setAnthemMode(true);
    this.ui.showMainMenu(this._hasSave());
  }

  _hasSave() {
    try { return Boolean(localStorage.getItem(SAVE_KEY)); } catch { return false; }
  }

  _loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        pos: this.player.position.toArray(),
        hp: this.player.health,
        yaw: this.player.yaw,
        weapon: this.player.weapon,
        timePreset: this.world.timePresetId,
        defeatedEnemyIds: this.enemies.defeatedIds,
        missions: this.missions.serialize()
      }));
    } catch {
      // Ignore storage quota errors
    }
  }

  _loop() {
    requestAnimationFrame(() => this._loop());
    const rawDt = this.clock.getDelta();
    const dt = Math.min(0.05, rawDt);
    this.elapsed += dt;
    this.perf.tick(dt);

    // Hit-stop freeze frame for weighty melee impact
    if (this.combat.hitStopTimer > 0) {
      this.combat.hitStopTimer -= dt;
      this._render();
      return;
    }

    if (this.state === 'menu') {
      // Majestic slow orbit showcasing the Thousand Pillar Temple & Nandi Pavilion
      const ang = this.elapsed * 0.1 + 0.58;
      this.camera.position.set(
        Math.sin(ang) * 39,
        11.2 + Math.sin(this.elapsed * 0.22) * 1.2,
        15 + Math.cos(ang) * 34
      );
      this.camera.lookAt(0, 4.4, 2);
      this.world.update(dt, this.elapsed, new THREE.Vector3(0, 0, 10), this.camera.position);
      this.npcs.update(this.elapsed);
      this._render();
      return;
    }

    if (this.state === 'cinematic') {
      this.cameraCtrl.update(dt, this.player, this.world, null);
      this.world.update(dt, this.elapsed, this.camera.position, this.camera.position);
      this.npcs.update(this.elapsed);
      this._render();
      return;
    }

    if (this.state === 'play' && !this.ui.modalOpen) {
      const inputState = this.ui.isDialogueOpen
        ? { moveX: 0, moveY: 0, turnKey: 0, sprint: false, block: false, flyUp: false, flyDown: false }
        : this.input.getState();

      if (this.cameraCtrl.mode !== 'explore') {
        this.player.update(dt, inputState, this.cameraCtrl.yaw, this.world, this.combat.lockTarget);
        if (this.horse.mounted) {
          this.horse.position.set(this.player.position.x, this.player.position.y, this.player.position.z);
          this.horse.yaw = this.player.yaw;
          const speed = Math.hypot(inputState.moveX, inputState.moveY) * (inputState.sprint ? 16 : 9);
          this.horse.animate(dt, speed);
          this.player.position.y += 0.92; // Seat warrior cleanly atop saddle!
        } else {
          this.horse.animate(dt, 0);
        }
      }
      this.cameraCtrl.update(dt, this.player, this.world, this.combat.lockTarget, inputState);

      this.enemies.update(dt, this.player, this.world, this.combat, () => {
        this.cameraCtrl.addShake(0.24);
        if (this.player.dead) {
          this.state = 'dead';
          this.input.enabled = false;
          this.input.unlockPointer();
          this.mobile.setVisible(false);
          this.ui.showDeath();
        }
      });

      this.combat.update(
        dt,
        this.player,
        this.enemies.enemies,
        this.world,
        () => {
          this.cameraCtrl.addShake(0.22);
          if (this.player.dead) {
            this.state = 'dead';
            this.input.enabled = false;
            this.input.unlockPointer();
            this.mobile.setVisible(false);
            this.ui.showDeath();
          }
        },
        (enemy) => {
          this.ui.toast('ENEMY DEFEATED', enemy.name, 1600);
          this.saveProgress();
        }
      );

      this.npcs.update(this.elapsed);
      if (this.perini) this.perini.update(dt);
      if (this.siege) this.siege.update(dt, this.enemies);
      this.world.update(dt, this.elapsed, this.player.position, this.camera.position);

      // Dynamic Resolution Scaling: ease pixel ratio slightly if sustained FPS dips below 26
      if (this.elapsed > 6 && this.perf.fps < 26 && this.renderer.getPixelRatio() > 0.85) {
        this.renderer.setPixelRatio(Math.max(0.85, this.renderer.getPixelRatio() - 0.1));
        if (this.composer) this.composer.setPixelRatio(this.renderer.getPixelRatio());
      }

      // Temple ambience & context-adaptive soundtrack selection!
      const dTemple = Math.hypot(this.player.position.x, this.player.position.z - 6);
      const dRamappa = Math.hypot(this.player.position.x + 92, this.player.position.z + 68);
      const dBhadra = Math.hypot(this.player.position.x + 76, this.player.position.z - 26);
      const dFort = Math.hypot(this.player.position.x - 92, this.player.position.z + 48);
      const prox = Math.max(0, 1 - Math.min(dTemple, dRamappa, dBhadra) / 48);
      this.audio.setTempleProximity(prox);

      const tod = this.world.timePresetId; // morning | afternoon | golden | evening
      const hasBossAggro = this.enemies.enemies.some((e) => !e.dead && e.type === 'captain' && e.state === 'chase' && e.position.distanceTo(this.player.position) < 28);
      const hasAggro = this.enemies.enemies.some((e) => !e.dead && e.state === 'chase' && e.position.distanceTo(this.player.position) < 26);
      if (this.siege && this.siege.active) {
        this.audio.setMusicContext('siege');
      } else if (hasBossAggro) {
        this.audio.setMusicContext('boss');
      } else if (hasAggro) {
        this.audio.setMusicContext('combat');
      } else if (dFort < 42) {
        this.audio.setMusicContext('fort');
      } else if (dBhadra < 34) {
        this.audio.setMusicContext('bhadrakali');
      } else if (tod === 'evening') {
        this.audio.setMusicContext('evening');
      } else if (this.cameraCtrl.mode === 'explore') {
        this.audio.setMusicContext('fly');
      } else if (this.horse && this.horse.mounted) {
        this.audio.setMusicContext('riding');
      } else if (dRamappa < 42) {
        this.audio.setMusicContext('ramappa');
      } else if (dTemple < 52) {
        this.audio.setMusicContext(tod === 'golden' ? 'ramappa' : 'temple');
      } else {
        this.audio.setMusicContext('village');
      }

      // Check nearest interactable
      let closest = null;
      let bestDist = Infinity;
      for (const it of this.world.interactables) {
        const d = Math.hypot(this.player.position.x - it.x, this.player.position.z - it.z);
        if (d < it.radius && d < bestDist) {
          bestDist = d;
          closest = it;
        }
      }
      this.nearestInteractable = closest;
      this.ui.setPrompt(closest);
      this.mobile.setInteractVisible(Boolean(closest));

      // Update mission events
      const events = this.missions.update(this.player.position, this.enemies.defeatedCount);
      events.forEach((ev) => {
        if (ev.type === 'chapter_complete') {
          this.state = 'victory';
          this.input.enabled = false;
          this.input.unlockPointer();
          this.mobile.setVisible(false);
          this.audio.playTempleBell();
          this.audio.setMusicContext('victory');
          this.ui.showVictory('You uncovered the architectural heritage of the Thousand Pillar Temple, cleared the eastern road, and reached the Kakatiya Kala Toranas of Orugallu.');
        } else {
          this.ui.toast(ev.kicker, ev.text, 4000);
          this.audio.playTempleBell();
        }
      });

      this._hudTick += dt;
      if (this._hudTick >= 0.08) {
        this._hudTick = 0;
        this.ui.updateHUD({
          player: this.player,
          region: this.world.getRegionAt(this.player.position.x, this.player.position.z),
          objective: this.missions.getObjective(),
          timeLabel: this.world.currentPreset.label,
          lockTarget: this.combat.lockTarget,
          targetPos: this.missions.targetPos,
          cameraYaw: this.cameraCtrl.yaw,
          enemies: this.enemies.enemies,
          inspectedCount: this.missions.inspected.size,
          fps: this.perf.fps
        });
      }

      this._saveTick += dt;
      if (this._saveTick >= 12) {
        this._saveTick = 0;
        this.saveProgress();
      }
    }

    this._render();
  }

  _render() {
    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
