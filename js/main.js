/* ==========================================================================
   main.js — Application Bootstrap, Keyboard/Touch Input & Event Bindings
   ========================================================================== */
(function (AH) {
  'use strict';

  window.addEventListener('DOMContentLoaded', () => {
    const storage = new AH.StorageManager();
    const audio = new AH.AudioEngine(storage);
    const ui = new AH.UIController(storage, audio);

    const gameCanvas = document.getElementById('game-canvas');
    const mapCanvas = document.getElementById('map-canvas');
    const game = new AH.GameEngine(gameCanvas, mapCanvas, storage, audio, ui);

    // ---- Main Menu Navigation ----
    document.getElementById('btn-start-adventure').addEventListener('click', () => {
      audio.playUiClick();
      const targetLevel = Math.min(4, storage.data.unlockedLevel || 1);
      if (!storage.hasSeenDemo()) {
        game.demoAutoStart = true;
        game.demoTime = 0;
        game.setState('DEMO');
      } else {
        game.prepareLevel(targetLevel);
      }
    });

    document.getElementById('btn-level-select').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('LEVELS');
    });

    document.getElementById('btn-how-to-play').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('HOWTO');
    });

    document.getElementById('btn-watch-demo').addEventListener('click', () => {
      audio.playUiClick();
      game.demoAutoStart = false;
      game.demoTime = 0;
      game.setState('DEMO');
    });

    document.getElementById('btn-howto-demo').addEventListener('click', () => {
      audio.playUiClick();
      game.demoAutoStart = false;
      game.demoTime = 0;
      game.setState('DEMO');
    });

    document.getElementById('btn-demo-close').addEventListener('click', () => {
      audio.playUiClick();
      storage.markDemoSeen();
      if (game.demoAutoStart) {
        game.demoAutoStart = false;
        game.prepareLevel(Math.min(4, storage.data.unlockedLevel || 1));
      } else {
        game.setState('MENU');
      }
    });

    document.getElementById('btn-demo-replay').addEventListener('click', () => {
      audio.playUiClick();
      game.demoTime = 0;
    });

    document.getElementById('btn-demo-start').addEventListener('click', () => {
      audio.playUiClick();
      storage.markDemoSeen();
      game.demoAutoStart = false;
      game.prepareLevel(Math.min(4, storage.data.unlockedLevel || 1));
    });

    document.querySelectorAll('.demo-step-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playUiClick();
        const step = Number(btn.getAttribute('data-demo-step')) || 0;
        game.demoTime = step * 4.5 + 0.05;
      });
    });

    document.getElementById('btn-settings').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('SETTINGS');
    });

    document.getElementById('btn-menu-sound').addEventListener('click', () => {
      audio.toggleMute();
      ui.refreshSoundLabels();
    });

    // ---- Modal Close / Back Buttons ----
    document.getElementById('btn-howto-back').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('MENU');
    });
    document.getElementById('btn-levels-back').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('MENU');
    });
    document.getElementById('btn-settings-back').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('MENU');
    });

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playUiClick();
        game.setState('MENU');
      });
    });

    // ---- Settings Controls ----
    document.getElementById('setting-sound-toggle').addEventListener('click', () => {
      audio.toggleMute();
      ui.refreshSoundLabels();
    });

    document.getElementById('setting-volume').addEventListener('input', (e) => {
      audio.setVolume(Number(e.target.value) / 100);
      ui.refreshSoundLabels();
    });

    document.getElementById('setting-touch-toggle').addEventListener('click', () => {
      audio.playUiClick();
      const order = ['auto', 'on', 'off'];
      const cur = storage.getSettings().touchMode;
      const next = order[(order.indexOf(cur) + 1) % order.length];
      storage.updateSettings({ touchMode: next });
      ui.refreshSoundLabels();
    });

    document.getElementById('btn-reset-save').addEventListener('click', () => {
      audio.playUiClick();
      storage.resetAll();
      ui.refreshSoundLabels();
      ui.showToast('Saved expedition progress has been reset.');
    });

    // ---- Level Intro ----
    document.getElementById('btn-intro-menu').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('LEVELS');
    });
    document.getElementById('btn-begin-level').addEventListener('click', () => {
      audio.playUiClick();
      game.beginPreparedLevel();
    });

    // ---- HUD & In-Game Modals ----
    document.getElementById('btn-hud-sound').addEventListener('click', () => {
      audio.toggleMute();
      ui.refreshSoundLabels();
    });
    document.getElementById('btn-hud-pause').addEventListener('click', () => {
      audio.playUiClick();
      if (game.state === 'PLAYING') game.setState('PAUSED');
    });
    document.getElementById('btn-open-map').addEventListener('click', () => {
      audio.playUiClick();
      if (game.state === 'PLAYING') game.setState('MAP');
    });
    document.getElementById('btn-open-inv').addEventListener('click', () => {
      audio.playUiClick();
      if (game.state === 'PLAYING') game.setState('INVENTORY');
    });
    document.getElementById('btn-restart-quick').addEventListener('click', () => {
      audio.playUiClick();
      if (game.state === 'PLAYING') game.restartCurrentLevel();
    });

    document.getElementById('btn-close-map').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('PLAYING');
    });
    document.getElementById('btn-map-return').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('PLAYING');
    });
    document.getElementById('btn-close-inv').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('PLAYING');
    });
    document.getElementById('btn-inv-return').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('PLAYING');
    });

    // ---- Pause Menu ----
    document.getElementById('btn-pause-resume').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('PLAYING');
    });
    document.getElementById('btn-pause-restart').addEventListener('click', () => {
      audio.playUiClick();
      game.restartCurrentLevel();
    });
    document.getElementById('btn-pause-sound').addEventListener('click', () => {
      audio.toggleMute();
      ui.refreshSoundLabels();
    });
    document.getElementById('btn-pause-menu').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('MENU');
    });

    // ---- Level Complete / Game Over / Final Victory ----
    document.getElementById('btn-complete-replay').addEventListener('click', () => {
      audio.playUiClick();
      game.restartCurrentLevel();
    });
    document.getElementById('btn-complete-menu').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('MENU');
    });
    document.getElementById('btn-complete-next').addEventListener('click', () => {
      audio.playUiClick();
      if (game.currentLevelId < 4) {
        game.prepareLevel(game.currentLevelId + 1);
      } else {
        game.setState('VICTORY');
      }
    });

    document.getElementById('btn-gameover-retry').addEventListener('click', () => {
      audio.playUiClick();
      game.restartCurrentLevel();
    });
    document.getElementById('btn-gameover-menu').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('MENU');
    });

    document.getElementById('btn-victory-again').addEventListener('click', () => {
      audio.playUiClick();
      game.prepareLevel(1);
    });
    document.getElementById('btn-victory-menu').addEventListener('click', () => {
      audio.playUiClick();
      game.setState('MENU');
    });

    // ---- Keyboard Input ----
    window.addEventListener('keydown', (e) => {
      const code = e.code;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }

      if (code === 'ArrowLeft' || code === 'KeyA') game.input.left = true;
      if (code === 'ArrowRight' || code === 'KeyD') game.input.right = true;
      if (code === 'ArrowUp' || code === 'KeyW') game.input.up = true;
      if (code === 'ArrowDown' || code === 'KeyS') game.input.down = true;
      if (code === 'ShiftLeft' || code === 'ShiftRight') game.input.run = true;

      if (e.repeat) return;

      if (game.state === 'INTRO' && (code === 'Enter' || code === 'Space')) {
        audio.playUiClick();
        game.beginPreparedLevel();
        return;
      }

      if (game.state === 'DEMO' && (code === 'Escape' || code === 'Enter' || code === 'Space')) {
        audio.playUiClick();
        document.getElementById('btn-demo-start').click();
        return;
      }

      if (code === 'KeyE') {
        game.handleInteract();
      } else if (code === 'Space') {
        game.handleDig();
      } else if (code === 'KeyM') {
        if (game.state === 'PLAYING') game.setState('MAP');
        else if (game.state === 'MAP') game.setState('PLAYING');
      } else if (code === 'KeyI') {
        if (game.state === 'PLAYING') game.setState('INVENTORY');
        else if (game.state === 'INVENTORY') game.setState('PLAYING');
      } else if (code === 'KeyP' || code === 'Escape') {
        if (game.state === 'PLAYING') game.setState('PAUSED');
        else if (game.state === 'PAUSED' || game.state === 'MAP' || game.state === 'INVENTORY') {
          game.setState('PLAYING');
        }
      } else if (code === 'KeyR') {
        if (game.state === 'PLAYING' || game.state === 'PAUSED') {
          game.restartCurrentLevel();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      const code = e.code;
      if (code === 'ArrowLeft' || code === 'KeyA') game.input.left = false;
      if (code === 'ArrowRight' || code === 'KeyD') game.input.right = false;
      if (code === 'ArrowUp' || code === 'KeyW') game.input.up = false;
      if (code === 'ArrowDown' || code === 'KeyS') game.input.down = false;
      if (code === 'ShiftLeft' || code === 'ShiftRight') game.input.run = false;
    });

    window.addEventListener('blur', () => game.clearMovementInput());
    window.addEventListener('resize', () => ui.updateTouchVisibility(game.state === 'PLAYING'));

    // ---- Mobile Touch Controls ----
    document.querySelectorAll('.dpad-btn[data-dir]').forEach((btn) => {
      const dir = btn.getAttribute('data-dir');
      const start = (ev) => {
        ev.preventDefault();
        game.input[dir] = true;
        btn.classList.add('active');
      };
      const end = (ev) => {
        ev.preventDefault();
        game.input[dir] = false;
        btn.classList.remove('active');
      };
      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('touchend', end, { passive: false });
      btn.addEventListener('touchcancel', end, { passive: false });
      btn.addEventListener('mousedown', start);
      btn.addEventListener('mouseup', end);
      btn.addEventListener('mouseleave', end);
    });

    const runBtn = document.querySelector('.dpad-btn[data-action="run"]');
    if (runBtn) {
      runBtn.addEventListener('click', () => {
        game.input.run = !game.input.run;
        runBtn.classList.toggle('active', game.input.run);
      });
    }

    document.querySelectorAll('.touch-btn[data-action]').forEach((btn) => {
      const act = btn.getAttribute('data-action');
      btn.addEventListener('click', () => {
        if (act === 'interact') game.handleInteract();
        else if (act === 'dig') game.handleDig();
        else if (act === 'map') {
          if (game.state === 'PLAYING') game.setState('MAP');
          else if (game.state === 'MAP') game.setState('PLAYING');
        } else if (act === 'inventory') {
          if (game.state === 'PLAYING') game.setState('INVENTORY');
          else if (game.state === 'INVENTORY') game.setState('PLAYING');
        }
      });
    });

    game.startLoop();
  });
})(window.ArtifactHunting = window.ArtifactHunting || {});
