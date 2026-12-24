/**
 * AudioManager — Procedural Web Audio soundscape for Orugallu.
 * Synthesizes Deccan breeze, subtle tanpura drone near shrines, temple bells,
 * footsteps, sword/spear/bow combat foley, hit impacts, and UI stone clicks.
 */
/**
 * Full 7-track Kakatiya original soundtrack catalog.
 * Clean URL-safe filenames in ./assets/audio/ work on both HTTP servers AND
 * local file:// playback alongside ORUGALLU-The-Last-Empire.html!
 */
export const SOUNDTRACKS = [
  { id: 'keerthi', title: 'Orugallu Keerthi', te: 'ఓరుగల్లు కీర్తి', role: 'Main Theme · Title', file: './assets/audio/orugallu-keerthi.mp3' },
  { id: 'keerthi_alt', title: 'Orugallu Keerthi (Alt)', te: 'ఓరుగల్లు కీర్తి (2)', role: 'Victory · Finale', file: './assets/audio/orugallu-keerthi-alt.mp3' },
  { id: 'dawn', title: 'Temple Dawn', te: 'ఆలయ ఉదయం', role: 'Thousand Pillar Temple', file: './assets/audio/temple-dawn.mp3' },
  { id: 'dawn_alt', title: 'Temple Dawn (Alt)', te: 'ఆలయ ఉదయం (2)', role: 'Ramappa Temple', file: './assets/audio/temple-dawn-alt.mp3' },
  { id: 'jogulamba', title: "Jogulamba's Realm", te: 'జోగులాంబ క్షేత్రం', role: 'Bhadrakali Shrine', file: './assets/audio/jogulambas-realm.mp3' },
  { id: 'jogulamba_alt', title: "Jogulamba's Realm (Alt)", te: 'జోగులాంబ క్షేత్రం (2)', role: 'Evening · Sacred Mystery', file: './assets/audio/jogulambas-realm-alt.mp3' },
  { id: 'procession', title: 'Kakatiya Procession', te: 'కాకతీయ ఊరేగింపు', role: 'Village · Pakhal Lake', file: './assets/audio/kakatiya-procession.mp3' },
  { id: 'procession_alt', title: 'Kakatiya Procession (Alt)', te: 'కాకతీయ ఊరేగింపు (2)', role: 'Horseback · Free Fly', file: './assets/audio/kakatiya-procession-alt.mp3' },
  { id: 'veeragatha', title: 'Orugallu Veeragatha', te: 'ఓరుగల్లు వీరగాథ', role: 'Combat · Raiders', file: './assets/audio/orugallu-veeragatha.mp3' },
  { id: 'warmarch', title: 'Deccan War March', te: 'దక్కన్ యుద్ధ ఘోష', role: 'Warangal Fort · Approach', file: './assets/audio/deccan-war-march.mp3' },
  { id: 'conch', title: 'Conch of the Warrior King', te: 'శంఖ నాదం', role: '3-Wave Siege Defense', file: './assets/audio/conch-of-the-warrior-king.mp3' },
  { id: 'conch_alt', title: 'Conch of the Warrior King (Alt)', te: 'శంఖ నాదం (2)', role: 'Fort Captain · Boss', file: './assets/audio/conch-of-the-warrior-king-alt.mp3' }
];

const CONTEXT_TRACK_MAP = {
  menu: 'keerthi',
  cinematic: 'keerthi',
  temple: 'dawn',
  ramappa: 'dawn_alt',
  bhadrakali: 'jogulamba',
  evening: 'jogulamba_alt',
  village: 'procession',
  explore: 'procession',
  riding: 'procession_alt',
  fly: 'procession_alt',
  combat: 'veeragatha',
  fort: 'warmarch',
  siege: 'conch',
  boss: 'conch_alt',
  victory: 'keerthi_alt'
};

/**
 * AudioManager — Procedural Web Audio soundscape + full context-adaptive
 * 7-track Kakatiya MP3 jukebox with smooth crossfading, manual selection,
 * mute/volume sync, and optional Web Speech narration.
 */
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.voiceEnabled = false;
    this.volume = 0.65;
    this.musicMode = 'auto'; // 'auto' | 'off' | track.id
    this.musicPaused = false;
    this.musicContext = 'menu';
    this.currentTrackId = null;
    this._musicEl = null;
    this._targetMusicVol = 0.55;
    this._droneGain = null;
    this._windGain = null;
    this._initialized = false;
  }

  get currentTrack() {
    return SOUNDTRACKS.find((t) => t.id === this.currentTrackId) || null;
  }

  _ensureMusicElement() {
    if (!this._musicEl) {
      this._musicEl = new Audio();
      this._musicEl.loop = true;
      this._musicEl.preload = 'metadata';
      this._musicEl.volume = 0;
    }
    return this._musicEl;
  }

  _applyTrackById(id, forcePlay = false) {
    if (!id || id === 'off' || this.muted || this.musicPaused) {
      if (this._musicEl) this._musicEl.pause();
      if (id === 'off') this.currentTrackId = null;
      else if (id && !this.currentTrackId) this.currentTrackId = id;
      return SOUNDTRACKS.find((t) => t.id === id) || null;
    }
    const track = SOUNDTRACKS.find((t) => t.id === id);
    if (!track) return null;
    const el = this._ensureMusicElement();
    if (this.currentTrackId !== track.id) {
      this.currentTrackId = track.id;
      el.src = track.file;
      el.currentTime = 0;
      el.volume = Math.min(0.75, this.volume * (this.musicContext === 'menu' ? 0.72 : 0.42));
      if (this._initialized || forcePlay) {
        el.play().catch(() => {});
      }
    } else if (el.paused && (this._initialized || forcePlay)) {
      el.play().catch(() => {});
    }
    this._updateMusicVolume();
    return track;
  }

  _updateMusicVolume() {
    if (!this._musicEl) return;
    if (this.muted || this.musicMode === 'off') {
      this._musicEl.volume = 0;
      return;
    }
    const duck = this.musicContext === 'menu' || this.musicContext === 'cinematic' || this.musicContext === 'victory'
      ? 0.72
      : this.musicContext === 'siege' || this.musicContext === 'combat'
        ? 0.56
        : 0.42;
    this._musicEl.volume = Math.max(0, Math.min(0.85, this.volume * duck));
  }

  setMusicContext(ctx) {
    if (ctx === this.musicContext) return;
    this.musicContext = ctx;
    if (this.musicMode === 'auto') {
      const targetId = CONTEXT_TRACK_MAP[ctx] || 'dawn';
      this._applyTrackById(targetId, false);
    } else {
      this._updateMusicVolume();
    }
  }

  setMusicMode(mode) {
    this.musicMode = mode;
    this.musicPaused = false;
    if (mode === 'off') {
      if (this._musicEl) this._musicEl.pause();
      return null;
    }
    if (mode === 'auto') {
      const targetId = CONTEXT_TRACK_MAP[this.musicContext] || 'keerthi';
      return this._applyTrackById(targetId, true);
    }
    return this._applyTrackById(mode, true);
  }

  playNextTrack() {
    const idx = SOUNDTRACKS.findIndex((t) => t.id === this.currentTrackId);
    const next = SOUNDTRACKS[(idx + 1) % SOUNDTRACKS.length];
    this.musicMode = next.id;
    this.musicPaused = false;
    return this._applyTrackById(next.id, true);
  }

  toggleMusicPause() {
    if (this.musicMode === 'off') return { paused: true, track: null };
    this.musicPaused = !this.musicPaused;
    const el = this._ensureMusicElement();
    if (this.musicPaused) {
      el.pause();
    } else if (!this.muted) {
      if (!this.currentTrackId) {
        this._applyTrackById(CONTEXT_TRACK_MAP[this.musicContext] || 'keerthi', true);
      } else {
        this._updateMusicVolume();
        el.play().catch(() => {});
      }
    }
    return { paused: this.musicPaused, track: this.currentTrack };
  }

  setAnthemMode(active) {
    this.setMusicContext(active ? 'menu' : 'explore');
  }

  speak(text, isTelugu = false) {
    if (!this.voiceEnabled || this.muted || !window.speechSynthesis || !text) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = isTelugu ? 'te-IN' : 'en-IN';
      u.rate = 0.94;
      u.volume = this.volume;
      window.speechSynthesis.speak(u);
    } catch {
      // Speech synthesis unavailable
    }
  }

  stopSpeech() {
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  unlock() {
    if (this._initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.musicMode !== 'off' && this._musicEl && this._musicEl.paused && !this.muted) {
        this._musicEl.play().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);
      this._setupAmbience();
      this._initialized = true;
      if (this.musicMode === 'auto') {
        this._applyTrackById(CONTEXT_TRACK_MAP[this.musicContext] || 'keerthi', true);
      } else if (this.musicMode !== 'off') {
        this._applyTrackById(this.musicMode, true);
      }
    } catch {
      // Audio unavailable
    }
  }

  _setupAmbience() {
    // Filtered pink-ish breeze noise
    const bufLen = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.0;
    }
    const wind = this.ctx.createBufferSource();
    wind.buffer = buffer;
    wind.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.7;

    this._windGain = this.ctx.createGain();
    this._windGain.gain.value = 0.045;
    wind.connect(filter);
    filter.connect(this._windGain);
    this._windGain.connect(this.master);
    wind.start();

    // Subtle sacred tanpura drone (Sa + Pa) fades in near temples
    this._droneGain = this.ctx.createGain();
    this._droneGain.gain.value = 0.0;
    const dFilter = this.ctx.createBiquadFilter();
    dFilter.type = 'lowpass';
    dFilter.frequency.value = 460;
    [110, 165, 220].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx === 2 ? 'triangle' : 'sawtooth';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.value = idx === 0 ? 0.032 : 0.014;
      osc.connect(g);
      g.connect(dFilter);
      osc.start();
    });
    dFilter.connect(this._droneGain);
    this._droneGain.connect(this.master);
  }

  setTempleProximity(factor) {
    if (!this._droneGain || !this.ctx) return;
    const target = Math.max(0, Math.min(1, factor)) * 0.55;
    this._droneGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.35);
    if (this._windGain) {
      this._windGain.gain.setTargetAtTime(0.05 - factor * 0.025, this.ctx.currentTime, 0.35);
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }
    this._updateMusicVolume();
  }

  toggleMute() {
    this.muted = !this.muted;
    this.setVolume(this.volume);
    if (this.muted && this._musicEl) {
      this._musicEl.pause();
    } else if (!this.muted && this.musicMode !== 'off' && this._musicEl) {
      this._musicEl.play().catch(() => {});
    }
    return this.muted;
  }

  _noiseBurst(duration, freq, q, gainLevel) {
    if (!this._initialized || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, t);
    filter.Q.value = q;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainLevel, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  playFootstep(onStone = false) {
    const pitch = onStone ? 920 + Math.random() * 260 : 280 + Math.random() * 90;
    this._noiseBurst(0.06, pitch, onStone ? 2.4 : 1.0, onStone ? 0.08 : 0.055);
  }

  playSwing(heavy = false) {
    if (!this._initialized || this.muted || !this.ctx) return;
    this._noiseBurst(heavy ? 0.22 : 0.14, heavy ? 420 : 680, 1.4, heavy ? 0.2 : 0.13);
  }

  playHit(heavy = false) {
    if (!this._initialized || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(heavy ? 150 : 210, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(heavy ? 0.34 : 0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.17);
    this._noiseBurst(0.08, 1200, 1.2, 0.18);
  }

  playBlock() {
    if (!this._initialized || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    [520, 1180, 1840].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = i === 0 ? 'square' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.85, t + 0.18);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(i === 0 ? 0.09 : 0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  playBowRelease() {
    if (!this._initialized || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(75, t + 0.12);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.15);
    this._noiseBurst(0.1, 1400, 2.0, 0.09);
  }

  playTempleBell() {
    if (!this._initialized || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    [330, 660, 987, 1340].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      const level = 0.11 / (i + 1);
      g.gain.setValueAtTime(level, t);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 2.8 - i * 0.45);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 2.9);
    });
  }

  playDrum() {
    if (!this._initialized || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.35);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.42);
  }

  playClick() {
    this._noiseBurst(0.04, 1000, 2.5, 0.06);
  }
}
