/**
 * Perini Drum (Mridangam) Rhythm Mini-Game.
 * Press D / F / J / K (or tap each lane!) as Kakatiya ceremonial beats fall
 * across the strike line. Inspired by the Perini Shiva Tandavam temple dance
 * tradition linked with Kakatiya sculptures at Ramappa & Hanamkonda.
 */
export class PeriniGame {
  constructor(audio, onFinish) {
    this.audio = audio;
    this.onFinish = onFinish;
    this.active = false;
    this.score = 0;
    this.combo = 0;
    this.misses = 0;
    this.notes = [];
    this.time = 0;
    this.duration = 22;
    this.spawnTimer = 0;
    this.overlay = null;
    this.canvas = null;
    this.ctx = null;
    this._keyHandler = (e) => this._onKey(e);
  }

  start() {
    if (this.active) return;
    this.active = true;
    this.score = 0;
    this.combo = 0;
    this.misses = 0;
    this.notes = [];
    this.time = 0;
    this.spawnTimer = 0.4;
    this._mountUI();
    window.addEventListener('keydown', this._keyHandler);
  }

  stop(completed = false) {
    if (!this.active) return;
    this.active = false;
    window.removeEventListener('keydown', this._keyHandler);
    if (this.overlay && this.overlay.parentNode) {
      this.overlay.parentNode.removeChild(this.overlay);
    }
    this.overlay = null;
    if (this.onFinish) {
      this.onFinish({ score: this.score, misses: this.misses, completed });
    }
  }

  _mountUI() {
    const wrap = document.createElement('div');
    wrap.id = 'perini-overlay';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:45;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(12,9,6,0.78);backdrop-filter:blur(4px);padding:16px;';

    const title = document.createElement('div');
    title.style.cssText = 'text-align:center;margin-bottom:10px;';
    title.innerHTML = `<div style="font-size:0.72rem;letter-spacing:0.26em;color:#c9974a;">KAKATIYA TEMPLE RHYTHM</div><h2 style="font-family:Ramaraja,Tiro Telugu,serif;color:#f1cd88;margin:4px 0;font-size:2rem;">PERINI MRIDANGAM</h2><div id="perini-stats" style="font-size:0.9rem;color:#b9ab90;">Score: 0 · Combo: 0</div>`;
    wrap.appendChild(title);

    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 290;
    canvas.style.cssText = 'border:1px solid rgba(216,166,87,0.5);background:#17110d;max-width:92vw;border-radius:3px;';
    wrap.appendChild(canvas);
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    const padRow = document.createElement('div');
    padRow.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:min(360px,92vw);margin-top:10px;';
    ['D', 'F', 'J', 'K'].forEach((lbl, lane) => {
      const b = document.createElement('button');
      b.textContent = lbl;
      b.style.cssText = 'min-height:48px;font-size:1rem;font-weight:700;';
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.hitLane(lane);
      });
      padRow.appendChild(b);
    });
    wrap.appendChild(padRow);

    const exit = document.createElement('button');
    exit.className = 'btn-ghost';
    exit.textContent = 'Exit Drum';
    exit.style.marginTop = '12px';
    exit.addEventListener('click', () => this.stop(false));
    wrap.appendChild(exit);

    document.body.appendChild(wrap);
    this.overlay = wrap;
  }

  _onKey(e) {
    if (!this.active || e.repeat) return;
    if (e.code === 'Escape') { this.stop(false); return; }
    const map = { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3 };
    if (map[e.code] !== undefined) {
      this.hitLane(map[e.code]);
    }
  }

  hitLane(lane) {
    const targetY = 250;
    const hitIdx = this.notes.findIndex((n) => !n.hit && n.lane === lane && Math.abs(n.y - targetY) < 42);
    if (hitIdx >= 0) {
      const note = this.notes[hitIdx];
      note.hit = true;
      const perfect = Math.abs(note.y - targetY) < 18;
      this.combo += 1;
      this.score += (perfect ? 120 : 75) + Math.min(80, this.combo * 5);
      this.audio.playDrum();
      if (perfect) this.audio.playClick();
    } else {
      this.combo = 0;
    }
  }

  update(dt) {
    if (!this.active) return;
    this.time += dt;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.time < this.duration - 2) {
      const lane = Math.floor(Math.random() * 4);
      this.notes.push({ lane, y: -12, hit: false });
      this.spawnTimer = 0.54 + Math.random() * 0.25;
    }

    for (let i = this.notes.length - 1; i >= 0; i--) {
      const n = this.notes[i];
      n.y += 170 * dt;
      if (n.y > 296) {
        if (!n.hit) {
          this.misses += 1;
          this.combo = 0;
        }
        this.notes.splice(i, 1);
      }
    }

    this._draw();
    if (this.time >= this.duration && this.notes.length === 0) {
      this.stop(true);
    }
  }

  _draw() {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, 360, 290);
    // Lanes
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.06)';
      ctx.fillRect(i * 90, 0, 88, 290);
    }
    // Strike bar
    ctx.fillStyle = 'rgba(216,166,87,0.35)';
    ctx.fillRect(0, 238, 360, 24);
    ctx.strokeStyle = '#f2c97d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.lineTo(360, 250);
    ctx.stroke();

    // Falling golden drum beats
    this.notes.forEach((n) => {
      if (n.hit) return;
      ctx.fillStyle = '#f2c97d';
      ctx.beginPath();
      ctx.roundRect(n.lane * 90 + 14, n.y - 11, 60, 22, 5);
      ctx.fill();
    });

    const stats = document.getElementById('perini-stats');
    if (stats) {
      const rem = Math.max(0, Math.ceil(this.duration - this.time));
      stats.textContent = `Score: ${this.score} · Combo: ${this.combo} · ${rem}s`;
    }
  }
}
