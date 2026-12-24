import { Game } from './Game.js';

function supportsWebGL2() {
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch {
    return false;
  }
}

async function boot() {
  const canvas = document.getElementById('game-canvas');
  const errorEl = document.getElementById('loading-error');

  if (!supportsWebGL2()) {
    if (errorEl) {
      errorEl.hidden = false;
      errorEl.textContent = 'WebGL 2 is required to play ORUGALLU: The Last Empire. Please open this page in a modern browser (Chrome, Edge, Firefox, or Safari) with hardware acceleration enabled.';
    }
    return;
  }

  try {
    const game = new Game(canvas);
    await game.init();
  } catch (err) {
    console.error('[ORUGALLU] Boot error:', err);
    if (errorEl) {
      errorEl.hidden = false;
      errorEl.textContent = `Unable to initialize the 3D world: ${err.message || err}`;
    }
  }
}

boot();
