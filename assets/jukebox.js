(() => {
  'use strict';

  const TRACKS = [
    { id: 'keerthi', title: 'Orugallu Keerthi', te: 'ఓరుగల్లు కీర్తి', role: 'Main Theme · Title', file: './assets/audio/orugallu-keerthi.mp3' },
    { id: 'keerthi_alt', title: 'Orugallu Keerthi (Alt)', te: 'ఓరుగల్లు కీర్తి (2)', role: 'Victory · Finale', file: './assets/audio/orugallu-keerthi-alt.mp3' },
    { id: 'dawn', title: 'Temple Dawn', te: 'ఆలయ ఉదయం', role: 'Thousand Pillar Temple', file: './assets/audio/temple-dawn.mp3' },
    { id: 'dawn_alt', title: 'Temple Dawn (Alt)', te: 'ఆలయ ఉదయం (2)', role: 'Shrines · Sacred Light', file: './assets/audio/temple-dawn-alt.mp3' },
    { id: 'jogulamba', title: "Jogulamba's Realm", te: 'జోగులాంబ క్షేత్రం', role: 'Inner Sanctum · Mystical', file: './assets/audio/jogulambas-realm.mp3' },
    { id: 'jogulamba_alt', title: "Jogulamba's Realm (Alt)", te: 'జోగులాంబ క్షేత్రం (2)', role: 'Evening · Darshan', file: './assets/audio/jogulambas-realm-alt.mp3' },
    { id: 'procession', title: 'Kakatiya Procession', te: 'కాకతీయ ఊరేగింపు', role: 'Courtyard · Exploration', file: './assets/audio/kakatiya-procession.mp3' },
    { id: 'procession_alt', title: 'Kakatiya Procession (Alt)', te: 'కాకతీయ ఊరేగింపు (2)', role: 'Free Fly · Journey', file: './assets/audio/kakatiya-procession-alt.mp3' },
    { id: 'veeragatha', title: 'Orugallu Veeragatha', te: 'ఓరుగల్లు వీరగాథ', role: 'Combat · Raiders', file: './assets/audio/orugallu-veeragatha.mp3' },
    { id: 'warmarch', title: 'Deccan War March', te: 'దక్కన్ యుద్ధ ఘోష', role: 'Fort · Battle Approach', file: './assets/audio/deccan-war-march.mp3' },
    { id: 'conch', title: 'Conch of the Warrior King', te: 'శంఖ నాదం', role: 'Siege · Climax', file: './assets/audio/conch-of-the-warrior-king.mp3' },
    { id: 'conch_alt', title: 'Conch of the Warrior King (Alt)', te: 'శంఖ నాదం (2)', role: 'Champion · Boss Fight', file: './assets/audio/conch-of-the-warrior-king-alt.mp3' }
  ];

  const CONTEXT_MAP = {
    menu: 'keerthi',
    cinema: 'keerthi',
    temple: 'dawn',
    sanctum: 'jogulamba',
    evening: 'jogulamba_alt',
    explore: 'procession',
    fly: 'procession_alt',
    combat: 'veeragatha',
    fort: 'warmarch',
    siege: 'conch',
    boss: 'conch_alt',
    win: 'keerthi_alt'
  };

  let mode = localStorage.getItem('orugallu_music_mode') || 'auto';
  let paused = false;
  let muted = false;
  let volume = parseFloat(localStorage.getItem('orugallu_music_vol') || '0.58');
  if (Number.isNaN(volume)) volume = 0.58;
  let currentId = null;
  let unlocked = false;
  let context = 'menu';

  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'metadata'; // Never block initial 3D load!
  audio.volume = 0;

  // When a song finishes in Auto mode (even if loop=false later), advance cleanly
  audio.addEventListener('error', () => {
    // Fail gracefully if track missing
  });

  function getTrack(id) {
    return TRACKS.find((t) => t.id === id) || null;
  }

  function effectiveVolume() {
    if (muted || paused || mode === 'off') return 0;
    const duck = context === 'menu' || context === 'cinema' || context === 'win'
      ? 0.85
      : context === 'combat' || context === 'boss' || context === 'siege'
        ? 0.72
        : 0.52;
    return Math.max(0, Math.min(1, volume * duck));
  }

  function playTrack(id, force = false) {
    const tr = getTrack(id);
    if (!tr) return null;
    if (currentId !== tr.id) {
      currentId = tr.id;
      audio.src = tr.file;
      audio.currentTime = 0;
    }
    audio.volume = effectiveVolume();
    if ((unlocked || force) && !paused && !muted && mode !== 'off') {
      audio.play().catch(() => {});
    }
    updateUI();
    return tr;
  }

  function setMode(nextMode) {
    mode = nextMode;
    paused = false;
    try { localStorage.setItem('orugallu_music_mode', mode); } catch {}
    if (mode === 'off') {
      audio.pause();
      showToast('Music Off', 'In-game sound effects active');
    } else if (mode === 'auto') {
      const tr = playTrack(CONTEXT_MAP[context] || 'keerthi', true);
      if (tr) showToast('Auto Soundtrack', `${tr.title} · ${tr.te}`);
    } else {
      const tr = playTrack(mode, true);
      if (tr) showToast('Now Playing', `${tr.title} · ${tr.te}`);
    }
    updateUI();
  }

  function togglePause() {
    if (mode === 'off') return;
    paused = !paused;
    if (paused) {
      audio.pause();
      showToast('Music Paused', 'Press B or ▶ to resume');
    } else {
      unlocked = true;
      if (!currentId) playTrack(CONTEXT_MAP[context] || 'keerthi', true);
      else {
        audio.volume = effectiveVolume();
        audio.play().catch(() => {});
      }
      const tr = getTrack(currentId);
      showToast('Music Playing', tr ? `${tr.title} · ${tr.te}` : '');
    }
    updateUI();
  }

  function nextTrack() {
    unlocked = true;
    paused = false;
    const idx = TRACKS.findIndex((t) => t.id === currentId);
    const next = TRACKS[(idx + 1) % TRACKS.length];
    mode = next.id;
    try { localStorage.setItem('orugallu_music_mode', mode); } catch {}
    playTrack(next.id, true);
    showToast('Next Track', `${next.title} · ${next.te}`);
  }

  function toggleMute() {
    muted = !muted;
    audio.volume = effectiveVolume();
    if (muted) audio.pause();
    else if (!paused && mode !== 'off' && unlocked) audio.play().catch(() => {});
    showToast(muted ? 'Soundtrack Muted' : 'Soundtrack Unmuted', 'Press O anytime');
    updateUI();
  }

  // Inject matching Kakatiya stone-and-bronze CSS
  const style = document.createElement('style');
  style.textContent = `
    #oj-pill{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:25;display:flex;align-items:center;gap:4px;background:rgba(20,17,14,.84);border:1px solid #7a5a2c;padding:4px 6px;box-shadow:0 6px 20px rgba(0,0,0,.55);font-family:"Tiro Telugu","Noto Serif Telugu",Georgia,serif;pointer-events:auto}
    #oj-pill button{min-width:32px;min-height:32px;padding:2px 8px;background:#26231e;color:#efe4cd;border:1px solid rgba(122,90,44,.65);font-size:14px;cursor:pointer;line-height:1;font-family:inherit}
    #oj-pill button:hover{background:#c9974a;color:#211407}
    #oj-now{max-width:140px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px;color:#f1cd88;padding:0 6px;letter-spacing:.03em}
    @media(max-width:720px){#oj-now{display:none}#oj-pill{bottom:auto;top:max(10px,env(safe-area-inset-top));right:max(122px,calc(env(safe-area-inset-right) + 122px))}}
    #oj-toast{position:fixed;left:50%;top:max(48px,calc(env(safe-area-inset-top) + 38px));transform:translateX(-50%);z-index:40;background:#1b1916f2;border-top:3px solid #c9974a;border-left:1px solid #7a5a2c;border-right:1px solid #7a5a2c;border-bottom:1px solid #7a5a2c;padding:8px 18px;text-align:center;color:#efe4cd;pointer-events:none;box-shadow:0 12px 30px rgba(0,0,0,.6);font-family:"Tiro Telugu","Noto Serif Telugu",Georgia,serif;opacity:0;transition:opacity .25s}
    #oj-toast.on{opacity:1}
    #oj-toast b{display:block;font-weight:400;color:#f1cd88;font-size:17px}
    #oj-toast span{font-size:13px;color:#b9ab90}
    #oj-modal{position:fixed;inset:0;z-index:60;background:rgba(10,7,4,.76);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:18px;pointer-events:auto;font-family:"Tiro Telugu","Noto Serif Telugu",Georgia,serif}
    #oj-modal.open{display:flex}
    #oj-card{width:min(760px,100%);max-height:86vh;overflow:auto;background:linear-gradient(180deg,#2a2620,#1b1916);border:1px solid #7a5a2c;box-shadow:0 0 0 4px #14110e,0 0 0 5px #7a5a2c,0 0 60px rgba(0,0,0,.8);padding:18px 22px 22px;color:#efe4cd}
    #oj-card header{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #7a5a2c;padding-bottom:10px;margin-bottom:12px}
    #oj-card h2{margin:0;color:#f1cd88;font-size:26px;font-weight:400}
    #oj-card .x{background:#26231e;color:#efe4cd;border:1px solid #7a5a2c;min-width:36px;min-height:36px;cursor:pointer;font-size:16px}
    #oj-card .x:hover{background:#c9974a;color:#211407}
    .oj-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:7px;margin-top:10px}
    .oj-tr{text-align:left;background:#14110e99;color:#efe4cd;border:1px solid rgba(122,90,44,.55);padding:9px 12px;cursor:pointer;font-family:inherit}
    .oj-tr:hover,.oj-tr.act{background:linear-gradient(180deg,#d5a455,#a8752c);color:#211407;border-color:#f1cd88}
    .oj-tr b{display:block;font-size:14px;font-weight:600}
    .oj-tr small{font-size:12px;opacity:.82}
    .oj-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid rgba(122,90,44,.25);flex-wrap:wrap}
    .oj-kbd{display:inline-block;min-width:2em;padding:2px 7px;text-align:center;background:#efe4cd;color:#2a1c0e;border-radius:4px;box-shadow:0 2px #8a7650;font:600 12px/1.3 system-ui,sans-serif}
    .oj-keys{display:grid;gap:6px}
    .oj-keys div{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 10px;background:#14110e88;border:1px solid rgba(122,90,44,.22);font-size:14px}
  `;
  document.head.appendChild(style);

  // Floating Pill UI
  const pill = document.createElement('div');
  pill.id = 'oj-pill';
  pill.innerHTML = `
    <span id="oj-now">Orugallu Keerthi</span>
    <button id="oj-pp" title="Pause / Play Music (B)" aria-label="Pause or Play Music">⏸</button>
    <button id="oj-next" title="Next Track (N)" aria-label="Next Soundtrack Track">♪</button>
    <button id="oj-list" title="12-Track Soundtrack Jukebox (U)" aria-label="Open Soundtrack Jukebox">♫</button>
    <button id="oj-help" title="Controls & Shortcuts (?)" aria-label="Controls and Shortcuts">?</button>
  `;
  document.body.appendChild(pill);

  const toastEl = document.createElement('div');
  toastEl.id = 'oj-toast';
  toastEl.innerHTML = '<b></b><span></span>';
  document.body.appendChild(toastEl);

  const modal = document.createElement('div');
  modal.id = 'oj-modal';
  modal.innerHTML = '<div id="oj-card"><header><h2></h2><button class="x" aria-label="Close">✕</button></header><div id="oj-body"></div></div>';
  document.body.appendChild(modal);

  let toastTimer = null;
  function showToast(title, sub) {
    toastEl.querySelector('b').textContent = title;
    toastEl.querySelector('span').textContent = sub || '';
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2600);
  }

  function updateUI() {
    const tr = getTrack(currentId);
    const nowEl = document.getElementById('oj-now');
    const ppEl = document.getElementById('oj-pp');
    if (nowEl) nowEl.textContent = mode === 'off' ? 'Music Off' : paused ? `Paused · ${tr ? tr.title : ''}` : (tr ? tr.title : 'Music');
    if (ppEl) ppEl.textContent = paused || mode === 'off' ? '▶' : '⏸';
  }

  function closeModal() {
    modal.classList.remove('open');
  }

  function openJukebox() {
    modal.querySelector('h2').textContent = 'Kakatiya Soundtrack · 12 Tracks';
    const body = document.getElementById('oj-body');
    body.innerHTML = '';

    const ctrl = document.createElement('div');
    ctrl.className = 'oj-row';
    ctrl.innerHTML = `
      <div><strong>Music Volume</strong> · <span id="oj-vol-txt">${Math.round(volume * 100)}%</span></div>
      <div style="display:flex;gap:8px;align-items:center;">
        <input id="oj-vol" type="range" min="0" max="1" step="0.05" value="${volume}" style="accent-color:#c9974a;">
        <button id="oj-pp2" class="oj-tr" style="padding:6px 12px;">${paused ? '▶ Play' : '⏸ Pause'}</button>
        <button id="oj-mute" class="oj-tr" style="padding:6px 12px;">${muted ? 'Unmute' : 'Mute'}</button>
      </div>
    `;
    body.appendChild(ctrl);

    const grid = document.createElement('div');
    grid.className = 'oj-grid';
    const addBtn = (id, title, sub) => {
      const b = document.createElement('button');
      b.className = 'oj-tr' + (mode === id ? ' act' : '');
      b.innerHTML = `<b>${mode === id ? '♪ ' : ''}${title}</b><small>${sub}</small>`;
      b.addEventListener('click', () => {
        unlocked = true;
        setMode(id);
        openJukebox();
      });
      grid.appendChild(b);
    };
    addBtn('auto', 'Auto (By Area & Mode)', 'Matches temple, battle, fly & siege');
    addBtn('off', 'Music Off', 'In-game SFX & ambience only');
    TRACKS.forEach((t) => addBtn(t.id, t.title, `${t.te} · ${t.role}`));
    body.appendChild(grid);

    body.querySelector('#oj-vol').addEventListener('input', (e) => {
      volume = parseFloat(e.target.value);
      try { localStorage.setItem('orugallu_music_vol', String(volume)); } catch {}
      body.querySelector('#oj-vol-txt').textContent = `${Math.round(volume * 100)}%`;
      audio.volume = effectiveVolume();
    });
    body.querySelector('#oj-pp2').addEventListener('click', () => { togglePause(); openJukebox(); });
    body.querySelector('#oj-mute').addEventListener('click', () => { toggleMute(); openJukebox(); });

    modal.classList.add('open');
  }

  function openShortcuts() {
    modal.querySelector('h2').textContent = 'Controls & Shortcuts';
    const body = document.getElementById('oj-body');
    const items = [
      ['WASD / Arrows', 'Move character (or fly in Fly mode)'],
      ['Mouse / Drag', 'Rotate camera'],
      ['Left Click', 'Light Attack'],
      ['F', 'Heavy Attack'],
      ['Right Click', 'Block / Parry'],
      ['C', 'Dodge'],
      ['Space', 'Jump'],
      ['Shift', 'Sprint'],
      ['E', 'Interact / Inspect'],
      ['Q', 'Swap Weapon'],
      ['R', 'Lock Target'],
      ['H', 'Heal / Aid'],
      ['X', 'Sneak'],
      ['G', 'Throw'],
      ['V', 'First-Person POV Mode'],
      ['P', 'Free Fly Explore Mode'],
      ['M / J / I', 'Map / Quests / Inventory'],
      ['K', 'Skills'],
      ['B  (or ⏸/▶)', 'Pause / Play Soundtrack Music'],
      ['N  (or ♪)', 'Next Soundtrack Track (12 songs)'],
      ['U  (or ♫)', 'Open Soundtrack Jukebox & Volume'],
      ['O', 'Mute / Unmute Soundtrack'],
      ['?  or  F1', 'Open this Shortcuts Guide'],
      ['Esc', 'Pause Game / Close Menu']
    ];
    const wrap = document.createElement('div');
    wrap.className = 'oj-keys';
    items.forEach(([k, d]) => {
      const row = document.createElement('div');
      row.innerHTML = `<span class="oj-kbd">${k}</span><span>${d}</span>`;
      wrap.appendChild(row);
    });
    body.innerHTML = '';
    body.appendChild(wrap);
    modal.classList.add('open');
  }

  modal.querySelector('.x').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.getElementById('oj-pp').addEventListener('click', togglePause);
  document.getElementById('oj-next').addEventListener('click', nextTrack);
  document.getElementById('oj-list').addEventListener('click', openJukebox);
  document.getElementById('oj-help').addEventListener('click', openShortcuts);

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === '?' || e.code === 'F1') {
      e.preventDefault();
      if (modal.classList.contains('open')) closeModal();
      else openShortcuts();
    } else if (e.code === 'KeyB') {
      togglePause();
    } else if (e.code === 'KeyN') {
      nextTrack();
    } else if (e.code === 'KeyU') {
      if (modal.classList.contains('open')) closeModal();
      else openJukebox();
    } else if (e.code === 'KeyO') {
      toggleMute();
    } else if (e.code === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });

  // Unlock music cleanly on first gesture
  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    if (mode !== 'off' && !paused && !muted) {
      playTrack(mode === 'auto' ? (CONTEXT_MAP[context] || 'keerthi') : mode, true);
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });

  // Live context watcher reading globalThis.G exposed by the game engine
  setInterval(() => {
    const G = globalThis.G;
    let nextCtx = 'menu';
    if (!G || G.mode === 'title' || G.mode === 'menu') {
      nextCtx = 'menu';
    } else if (G.inScene) {
      nextCtx = 'cinema';
    } else if (G.flying || document.body.classList.contains('flying')) {
      nextCtx = 'fly';
    } else if (document.body.classList.contains('darshan')) {
      nextCtx = 'sanctum';
    } else if (G.foes && Array.isArray(G.foes) && G.foes.some((f) => f && !f.dead && f.alert > 0.4)) {
      const hasBoss = G.foes.some((f) => f && !f.dead && f.boss && f.alert > 0.2);
      nextCtx = hasBoss ? 'boss' : 'combat';
    } else if (G.mode === 'play') {
      nextCtx = G.region === 'fort' ? 'fort' : G.region === 'temple' ? 'temple' : 'explore';
    }
    if (nextCtx !== context) {
      context = nextCtx;
      if (mode === 'auto' && !paused && !muted && unlocked) {
        playTrack(CONTEXT_MAP[context] || 'dawn', false);
      } else {
        audio.volume = effectiveVolume();
      }
    }
  }, 850);

  updateUI();
})();
