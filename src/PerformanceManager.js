/**
 * PerformanceManager — Detects device capability and manages LOW / MEDIUM / HIGH
 * graphics profiles for smooth laptop and mobile WebGL2 playback.
 */
export const PROFILES = {
  low: {
    id: 'low',
    label: 'Low (Mobile)',
    pixelRatioCap: 1.0,
    shadowMapSize: 1024,
    shadowsEnabled: true,
    softShadows: false,
    ssao: false,
    bloom: false,
    bloomStrength: 0.0,
    fogDensity: 0.0046,
    foliageDensity: 0.45,
    grassCount: 600,
    treeCount: 48,
    textureAnisotropy: 2,
    dustCount: 90,
    waterResolution: 24,
    farClip: 420
  },
  medium: {
    id: 'medium',
    label: 'Medium (Laptop)',
    pixelRatioCap: 1.5,
    shadowMapSize: 2048,
    shadowsEnabled: true,
    softShadows: true,
    ssao: false,
    bloom: true,
    bloomStrength: 0.22,
    fogDensity: 0.0036,
    foliageDensity: 0.8,
    grassCount: 1800,
    treeCount: 84,
    textureAnisotropy: 4,
    dustCount: 220,
    waterResolution: 40,
    farClip: 560
  },
  high: {
    id: 'high',
    label: 'High (Desktop)',
    pixelRatioCap: 2.0,
    shadowMapSize: 2048,
    shadowsEnabled: true,
    softShadows: true,
    ssao: false, // Disabled by default for instant load & smooth laptop FPS; bloom + ACES + IBL handle realism
    bloom: true,
    bloomStrength: 0.28,
    fogDensity: 0.003,
    foliageDensity: 1.0,
    grassCount: 3200,
    treeCount: 120,
    textureAnisotropy: 8,
    dustCount: 360,
    waterResolution: 56,
    farClip: 680
  }
};

export class PerformanceManager {
  constructor() {
    this.isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 960);
    this.profileId = this.detectDefaultProfile();
    this.fps = 60;
    this._frames = 0;
    this._elapsed = 0;
    this.listeners = new Set();
  }

  detectDefaultProfile() {
    try {
      const saved = localStorage.getItem('orugallu_quality');
      if (saved && PROFILES[saved]) return saved;
    } catch {
      // Ignore storage access errors
    }

    if (this.isMobile) return 'low';
    const cores = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 4;
    if (cores >= 8 && memory >= 8) return 'high';
    return 'medium';
  }

  get profile() {
    return PROFILES[this.profileId] || PROFILES.medium;
  }

  setProfile(id) {
    if (!PROFILES[id] || id === this.profileId) return;
    this.profileId = id;
    try {
      localStorage.setItem('orugallu_quality', id);
    } catch {
      // Ignore storage errors
    }
    this.listeners.forEach((cb) => cb(this.profile));
  }

  onChange(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  tick(dt) {
    this._frames += 1;
    this._elapsed += dt;
    if (this._elapsed >= 0.5) {
      this.fps = Math.round(this._frames / this._elapsed);
      this._frames = 0;
      this._elapsed = 0;
    }
  }
}
