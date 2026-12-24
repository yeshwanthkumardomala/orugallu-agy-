import { Enemy } from './EnemyAI.js';

/**
 * Multi-Wave Warangal Fort Siege Defense Chapter.
 * Triggered by sounding the War Drum inside the Kala Toranas courtyard.
 * Spawns 3 escalating waves of raiders, shieldmen, archers & a Fort Captain,
 * with a repairable gate breach wall between waves!
 */
export class SiegeManager {
  constructor(scene, texLib, audio, ui) {
    this.scene = scene;
    this.texLib = texLib;
    this.audio = audio;
    this.ui = ui;
    this.active = false;
    this.wave = 0;
    this.maxWaves = 3;
    this.gateHp = 100;
    this.waveEnemies = [];
    this.betweenWaveTimer = 0;
  }

  start(enemyManager) {
    if (this.active) return;
    this.active = true;
    this.wave = 0;
    this.gateHp = 100;
    this.betweenWaveTimer = 0;
    this.audio.playDrum();
    this.ui.toast('SIEGE DEFENSE', 'Wave 1 approaching the Kala Toranas!', 3000);
    this._spawnNextWave(enemyManager);
  }

  repairGate() {
    if (!this.active) return false;
    if (this.gateHp >= 100) return false;
    this.gateHp = Math.min(100, this.gateHp + 35);
    this.audio.playClick();
    this.ui.toast('GATE REINFORCED', `Torana integrity: ${this.gateHp}%`, 1800);
    return true;
  }

  _spawnNextWave(enemyManager) {
    this.wave += 1;
    const waveDefs = [
      [['raider', 76, -18], ['raider', 106, -18], ['archer', 92, -12]],
      [['raider', 72, -18], ['shieldman', 92, -12], ['archer', 108, -20], ['shieldman', 86, -18]],
      [['shieldman', 80, -18], ['shieldman', 104, -18], ['archer', 74, -14], ['captain', 92, -14]]
    ];
    const specs = waveDefs[this.wave - 1] || [];
    this.waveEnemies = [];
    specs.forEach(([type, x, z], i) => {
      const e = new Enemy(this.scene, this.texLib, type, `siege_w${this.wave}_${i}`, x, z);
      e.state = 'chase';
      enemyManager.enemies.push(e);
      this.waveEnemies.push(e);
    });
    this.audio.playDrum();
    this.ui.toast(`WAVE ${this.wave} / ${this.maxWaves}`, `Defend the Kala Toranas! Gate: ${this.gateHp}%`, 2600);
  }

  update(dt, enemyManager) {
    if (!this.active) return;

    const alive = this.waveEnemies.filter((e) => !e.dead);
    if (alive.length === 0) {
      if (this.wave >= this.maxWaves) {
        this.active = false;
        this.audio.playTempleBell();
        this.ui.toast('ORUGALLU DEFENDED!', 'All three siege waves repelled!', 4200);
        return;
      }
      if (this.betweenWaveTimer <= 0) {
        this.betweenWaveTimer = 4.2;
        this.ui.toast('WAVE CLEARED', 'Next wave in 4s · Repair breach with E!', 3000);
      } else {
        this.betweenWaveTimer -= dt;
        if (this.betweenWaveTimer <= 0) {
          this._spawnNextWave(enemyManager);
        }
      }
    }
  }
}
