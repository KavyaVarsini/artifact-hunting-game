/* ==========================================================================
   ui.js — HUD Updates, Overlays, Level Previews, Inventory & Mobile Controls
   ========================================================================== */
(function (AH) {
  'use strict';

  function formatTime(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  class UIController {
    constructor(storage, audio) {
      this.storage = storage;
      this.audio = audio;
      this.toastTimer = 0;

      this.els = {
        hudTop: document.getElementById('hud-top'),
        hudSide: document.getElementById('hud-side'),
        hudBottom: document.getElementById('hud-bottom'),
        mobileControls: document.getElementById('mobile-controls'),
        toast: document.getElementById('game-toast'),

        hudLevelNum: document.getElementById('hud-level-num'),
        hudLevelName: document.getElementById('hud-level-name'),
        hudTimer: document.getElementById('hud-timer'),
        hudScore: document.getElementById('hud-score'),
        hudCompassDot: document.getElementById('hud-compass-dot'),
        hudCompassText: document.getElementById('hud-compass-text'),
        hudSoundLabel: document.getElementById('hud-sound-label'),
        hudObjective: document.getElementById('hud-objective'),
        hudFragments: document.getElementById('hud-fragments'),
        hudFragmentPips: document.getElementById('hud-fragment-pips'),
        hudEnergyText: document.getElementById('hud-energy-text'),
        hudEnergyBar: document.getElementById('hud-energy-bar'),
        hudDurabilityText: document.getElementById('hud-durability-text'),
        hudDurabilityBar: document.getElementById('hud-durability-bar'),
        hudHintText: document.getElementById('hud-hint-text'),

        screens: {
          MENU: document.getElementById('screen-menu'),
          HOWTO: document.getElementById('screen-howto'),
          DEMO: document.getElementById('screen-demo'),
          LEVELS: document.getElementById('screen-levels'),
          SETTINGS: document.getElementById('screen-settings'),
          INTRO: document.getElementById('screen-intro'),
          MAP: document.getElementById('screen-map'),
          INVENTORY: document.getElementById('screen-inventory'),
          PAUSED: document.getElementById('screen-pause'),
          COMPLETE: document.getElementById('screen-complete'),
          GAMEOVER: document.getElementById('screen-gameover'),
          VICTORY: document.getElementById('screen-victory')
        },

        menuBestScore: document.getElementById('menu-best-score'),
        btnMenuSound: document.getElementById('btn-menu-sound'),
        btnPauseSound: document.getElementById('btn-pause-sound'),
        settingSoundToggle: document.getElementById('setting-sound-toggle'),
        settingVolume: document.getElementById('setting-volume'),
        settingVolumeVal: document.getElementById('setting-volume-val'),
        settingTouchToggle: document.getElementById('setting-touch-toggle'),

        levelCardsGrid: document.getElementById('level-cards-grid'),
        introKicker: document.getElementById('intro-kicker'),
        introTitle: document.getElementById('intro-title'),
        introLore: document.getElementById('intro-lore'),
        introArtifact: document.getElementById('intro-artifact'),
        introFragments: document.getElementById('intro-fragments'),
        introTime: document.getElementById('intro-time'),

        mapCluesList: document.getElementById('map-clues-list'),
        inventoryGrid: document.getElementById('inventory-grid'),
        invInspectIcon: document.getElementById('inv-inspect-icon'),
        invInspectName: document.getElementById('inv-inspect-name'),
        invInspectStatus: document.getElementById('inv-inspect-status'),
        invInspectDesc: document.getElementById('inv-inspect-desc'),
        btnInvUse: document.getElementById('btn-inv-use'),

        completeArtifactArt: document.getElementById('complete-artifact-art'),
        completeArtifactName: document.getElementById('complete-artifact-name'),
        completeArtifactDesc: document.getElementById('complete-artifact-desc'),
        completeStars: document.getElementById('complete-stars'),
        completeScore: document.getElementById('complete-score'),
        completeTotalScore: document.getElementById('complete-total-score'),
        completeBestScore: document.getElementById('complete-best-score'),
        completeTime: document.getElementById('complete-time'),
        completeStarNote: document.getElementById('complete-star-note'),
        btnCompleteNext: document.getElementById('btn-complete-next'),

        gameoverReason: document.getElementById('gameover-reason'),
        gameoverScore: document.getElementById('gameover-score'),
        gameoverBest: document.getElementById('gameover-best'),

        victoryArtifactsRow: document.getElementById('victory-artifacts-row'),
        victoryTotalScore: document.getElementById('victory-total-score'),
        victoryTotalStars: document.getElementById('victory-total-stars'),
        victoryBonusCount: document.getElementById('victory-bonus-count'),
        victoryBestTime: document.getElementById('victory-best-time'),

        demoCaption: document.getElementById('demo-caption'),
        demoStepPills: Array.from(document.querySelectorAll('.demo-step-pill'))
      };
    }

    updateDemoUI(stepIndex) {
      const captions = [
        'Step 1: Walk up to a glowing scroll and press [E] (or Interact) to collect map fragments.',
        'Step 2: Open your Parchment Map [M]. Trace the dashed lines from landmarks to see where they cross.',
        'Step 3: Walk to that crossing dirt mound and press [Space] (or Dig) to uncover the ancient relic!'
      ];
      const idx = Math.max(0, Math.min(2, stepIndex));
      this.els.demoCaption.textContent = captions[idx];
      this.els.demoStepPills.forEach((pill, i) => {
        pill.classList.toggle('active', i === idx);
      });
    }

    setStateScreen(state) {
      for (const el of Object.values(this.els.screens)) {
        el.classList.add('hidden');
      }
      if (this.els.screens[state]) {
        this.els.screens[state].classList.remove('hidden');
      }

      const inGameplay = ['PLAYING', 'MAP', 'INVENTORY', 'PAUSED'].includes(state);
      this.els.hudTop.classList.toggle('hidden', !inGameplay);
      this.els.hudSide.classList.toggle('hidden', !inGameplay);
      this.els.hudBottom.classList.toggle('hidden', !inGameplay);
      this.updateTouchVisibility(state === 'PLAYING');
      this.refreshSoundLabels();
    }

    updateTouchVisibility(isActivelyPlaying) {
      if (!isActivelyPlaying) {
        this.els.mobileControls.classList.add('hidden');
        return;
      }
      const mode = this.storage.getSettings().touchMode;
      const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 920;
      const show = mode === 'on' || (mode === 'auto' && isTouchDevice);
      this.els.mobileControls.classList.toggle('hidden', !show);
    }

    refreshSoundLabels() {
      const enabled = this.audio.isEnabled();
      const volPct = Math.round(this.audio.getVolume() * 100);
      this.els.menuBestScore.textContent = this.storage.getTotalBestScore().toLocaleString();
      this.els.btnMenuSound.textContent = `Sound: ${enabled ? 'ON' : 'OFF'}`;
      this.els.btnPauseSound.textContent = `Sound: ${enabled ? 'ON' : 'OFF'}`;
      this.els.hudSoundLabel.textContent = `SFX: ${enabled ? 'ON' : 'OFF'}`;
      this.els.settingSoundToggle.textContent = enabled ? 'ON' : 'OFF';
      this.els.settingVolume.value = volPct;
      this.els.settingVolumeVal.textContent = `${volPct}%`;

      const touchMode = this.storage.getSettings().touchMode.toUpperCase();
      this.els.settingTouchToggle.textContent = touchMode;
    }

    showToast(text, duration = 3.8) {
      this.els.toast.textContent = text;
      this.els.toast.classList.remove('hidden');
      this.toastTimer = duration;
    }

    updateToast(dt) {
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.els.toast.classList.add('hidden');
        }
      }
    }

    updateHUD(levelState, score, fragmentManager, compassReading, promptText) {
      this.els.hudLevelNum.textContent = `${levelState.roman} • ${levelState.difficulty.toUpperCase()}`;
      this.els.hudLevelName.textContent = levelState.name;
      this.els.hudTimer.textContent = formatTime(levelState.timeLeft);
      this.els.hudTimer.classList.toggle('timer-low', levelState.timeLeft <= 35);
      this.els.hudScore.textContent = score.toLocaleString();
      this.els.hudObjective.textContent = levelState.objective;

      // Compass
      this.els.hudCompassDot.className = 'compass-dot';
      if (compassReading.state === 'warm') this.els.hudCompassDot.classList.add('warm');
      if (compassReading.state === 'hot') this.els.hudCompassDot.classList.add('hot');
      this.els.hudCompassText.textContent = compassReading.label;

      // Fragments
      const collected = fragmentManager.getCollectedCount();
      const total = fragmentManager.getTotalCount();
      this.els.hudFragments.textContent = `${collected} / ${total}`;
      if (this.els.hudFragmentPips.childElementCount !== total) {
        this.els.hudFragmentPips.innerHTML = '';
        for (let i = 0; i < total; i++) {
          const pip = document.createElement('span');
          pip.className = 'frag-pip';
          this.els.hudFragmentPips.appendChild(pip);
        }
      }
      Array.from(this.els.hudFragmentPips.children).forEach((pip, idx) => {
        pip.classList.toggle('collected', idx < collected);
      });

      // Energy & Durability
      const eCur = Math.max(0, Math.ceil(levelState.energy));
      const ePct = Math.max(0, Math.min(100, (levelState.energy / levelState.maxEnergy) * 100));
      this.els.hudEnergyText.textContent = `${eCur} / ${levelState.maxEnergy}`;
      this.els.hudEnergyBar.style.width = `${ePct}%`;
      this.els.hudEnergyBar.classList.toggle('low', ePct <= 25);

      const dCur = levelState.durability;
      const dPct = Math.max(0, Math.min(100, (dCur / levelState.maxDurability) * 100));
      this.els.hudDurabilityText.textContent = `${dCur} / ${levelState.maxDurability}`;
      this.els.hudDurabilityBar.style.width = `${dPct}%`;

      this.els.hudHintText.textContent =
        promptText || 'Explore the ruins. Press [M] for Parchment Map or [I] for Field Satchel.';
    }

    renderLevelCards(onSelectLevel) {
      const metas = AH.Levels.getLevelMetaList();
      this.els.levelCardsGrid.innerHTML = '';

      for (const meta of metas) {
        const unlocked = this.storage.isLevelUnlocked(meta.id);
        const rec = this.storage.getLevelRecord(meta.id);

        const card = document.createElement('article');
        card.className = `level-card ${unlocked ? '' : 'locked'}`;

        const previewWrap = document.createElement('div');
        previewWrap.className = 'level-preview';
        const previewCanvas = document.createElement('canvas');
        previewCanvas.width = 320;
        previewCanvas.height = 92;
        this.drawLevelPreview(previewCanvas, meta.theme);
        previewWrap.appendChild(previewCanvas);

        const top = document.createElement('div');
        top.className = 'level-card-top';
        const diffClass = meta.difficulty === 'Hard' ? 'hard' : meta.difficulty.includes('Medium') ? 'medium' : '';
        top.innerHTML = `<h3>${meta.roman}: ${meta.name}</h3><span class="diff-tag ${diffClass}">${meta.difficulty}</span>`;

        const desc = document.createElement('p');
        desc.className = 'level-card-desc';
        desc.textContent = `${meta.fragmentCount} Map Fragments • Artifact: ${meta.artifact.name}`;

        const foot = document.createElement('div');
        foot.className = 'level-card-foot';

        const starsStr = [1, 2, 3].map((n) => (n <= rec.stars ? '\u2605' : '\u2606')).join('');
        const statsSpan = document.createElement('span');
        statsSpan.innerHTML = `<span class="level-stars">${starsStr}</span> <small>${rec.bestScore > 0 ? `Best: ${rec.bestScore}` : rec.completed ? 'Cleared' : ''}</small>`;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = unlocked ? 'btn-primary btn-sm' : 'btn-secondary btn-sm';
        btn.textContent = unlocked ? (rec.completed ? 'Replay' : 'Play') : 'Locked';
        btn.disabled = !unlocked;
        if (unlocked) {
          btn.addEventListener('click', () => {
            this.audio.playUiClick();
            onSelectLevel(meta.id);
          });
        }

        foot.appendChild(statsSpan);
        foot.appendChild(btn);

        card.appendChild(previewWrap);
        card.appendChild(top);
        card.appendChild(desc);
        card.appendChild(foot);
        this.els.levelCardsGrid.appendChild(card);
      }
    }

    drawLevelPreview(canvas, theme) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      if (theme === 'forest') {
        ctx.fillStyle = '#1f3321';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#4a5838';
        ctx.beginPath();
        ctx.arc(40, 70, 38, 0, Math.PI * 2);
        ctx.arc(285, 68, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c2a06b';
        ctx.fillRect(108, 28, 104, 52);
        ctx.fillStyle = '#9b7b4c';
        ctx.fillRect(122, 16, 76, 16);
        ctx.fillStyle = '#241b13';
        ctx.fillRect(150, 48, 20, 32);
      } else if (theme === 'desert') {
        ctx.fillStyle = '#b9935a';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#d4b886';
        ctx.beginPath();
        ctx.moveTo(0, 62);
        ctx.quadraticCurveTo(95, 42, 195, 64);
        ctx.lineTo(320, 56);
        ctx.lineTo(320, h);
        ctx.lineTo(0, h);
        ctx.fill();
        ctx.fillStyle = '#7d5a36';
        ctx.fillRect(58, 26, 26, 44);
        ctx.fillRect(190, 34, 72, 36);
        ctx.fillStyle = '#241b13';
        ctx.fillRect(218, 46, 16, 24);
      } else if (theme === 'coastal') {
        ctx.fillStyle = '#244b5a';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#336679';
        ctx.fillRect(0, 48, w, 44);
        ctx.fillStyle = '#a89f87';
        ctx.fillRect(36, 24, 74, 44);
        ctx.fillRect(196, 20, 88, 48);
        ctx.fillStyle = '#6d4c33';
        ctx.fillRect(110, 46, 86, 10);
      } else {
        ctx.fillStyle = '#1f1c19';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#493c2e';
        ctx.fillRect(92, 18, 136, 58);
        ctx.fillStyle = '#c89d47';
        ctx.fillRect(138, 10, 44, 10);
        ctx.fillStyle = '#8f3427';
        ctx.beginPath();
        ctx.arc(72, 46, 7, 0, Math.PI * 2);
        ctx.arc(248, 46, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    populateIntro(levelState) {
      this.els.introKicker.textContent = `${levelState.roman} • ${levelState.difficulty.toUpperCase()}`;
      this.els.introTitle.textContent = levelState.name;
      this.els.introLore.textContent = levelState.lore;
      this.els.introArtifact.textContent = levelState.artifact.name;
      this.els.introFragments.textContent = `${levelState.fragmentDefs.length} Fragments`;
      this.els.introTime.textContent = formatTime(levelState.timeLimit);
    }

    populateMapClues(fragmentManager) {
      this.els.mapCluesList.innerHTML = '';
      for (const frag of fragmentManager.getAll()) {
        const div = document.createElement('div');
        div.className = `clue-card ${frag.collected ? '' : 'missing'}`;
        if (frag.collected) {
          div.innerHTML = `<strong>Fragment ${frag.roman}: ${frag.clueTitle}</strong><span>${frag.clueText}</span>`;
        } else {
          div.innerHTML = `<strong>Fragment ${frag.roman}: Unrecovered</strong><span>Search the site to uncover this surveyor's note.</span>`;
        }
        this.els.mapCluesList.appendChild(div);
      }
    }

    populateInventory(inventory, onUseItem) {
      const items = inventory.getList();
      this.els.inventoryGrid.innerHTML = '';

      for (const item of items) {
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = `inv-slot ${inventory.selectedId === item.id ? 'selected' : ''}`;
        slot.innerHTML = `
          <div class="inv-icon-box">${AH.Inventory.getSvg(item.icon)}</div>
          <div class="inv-item-name">${item.name}</div>
          <div class="inv-item-qty">Qty: ${item.qty}</div>
        `;
        slot.addEventListener('click', () => {
          this.audio.playUiClick();
          inventory.selectedId = item.id;
          this.populateInventory(inventory, onUseItem);
        });
        this.els.inventoryGrid.appendChild(slot);
      }

      const selected = inventory.getSelected();
      if (selected) {
        this.els.invInspectIcon.innerHTML = AH.Inventory.getSvg(selected.icon);
        this.els.invInspectName.textContent = selected.name;
        this.els.invInspectStatus.textContent =
          typeof selected.statusText === 'function' ? selected.statusText() : selected.statusText || '';
        this.els.invInspectDesc.textContent = selected.description;

        if (selected.usable && selected.qty > 0) {
          this.els.btnInvUse.classList.remove('hidden');
          this.els.btnInvUse.textContent =
            selected.id === 'ration' ? 'Consume Field Rations (+35 Energy)' : 'Use Brass Whetstone (+2 Durability)';
          this.els.btnInvUse.onclick = () => {
            onUseItem(selected.id);
            this.populateInventory(inventory, onUseItem);
          };
        } else {
          this.els.btnInvUse.classList.add('hidden');
          this.els.btnInvUse.onclick = null;
        }
      }
    }

    populateLevelComplete(levelState, levelScore, stars, elapsedSec, bestRecord) {
      this.els.completeArtifactArt.innerHTML = AH.Inventory.getSvg(levelState.artifact.icon);
      this.els.completeArtifactName.textContent = levelState.artifact.name;
      this.els.completeArtifactDesc.textContent = levelState.artifact.description;
      this.els.completeStars.textContent = [1, 2, 3].map((n) => (n <= stars ? '\u2605' : '\u2606')).join('');
      this.els.completeScore.textContent = levelScore.toLocaleString();
      this.els.completeTotalScore.textContent = this.storage.getTotalBestScore().toLocaleString();
      this.els.completeBestScore.textContent = bestRecord.bestScore.toLocaleString();
      this.els.completeTime.textContent = formatTime(elapsedSec);
      this.els.completeStarNote.textContent =
        stars === 3
          ? 'Three-star mastery: swift navigation, clean digging, and bonus treasure recovered.'
          : stars === 2
          ? 'Two stars earned! Collect an optional treasure with zero wrong digs for 3 stars.'
          : 'Site cleared! Improve speed and excavation accuracy to earn more stars.';

      this.els.btnCompleteNext.textContent = levelState.id < 4 ? 'Next Level' : 'View Final Legend';
    }

    populateGameOver(reason, score) {
      this.els.gameoverReason.textContent = reason;
      this.els.gameoverScore.textContent = score.toLocaleString();
      this.els.gameoverBest.textContent = this.storage.getTotalBestScore().toLocaleString();
    }

    populateVictory() {
      const metas = AH.Levels.getLevelMetaList();
      this.els.victoryArtifactsRow.innerHTML = '';
      for (const m of metas) {
        const rec = this.storage.getLevelRecord(m.id);
        const card = document.createElement('div');
        card.className = 'victory-relic-card';
        card.innerHTML = `
          <div>${AH.Inventory.getSvg(m.artifact.icon)}</div>
          <strong>${m.artifact.name}</strong>
          <span>${m.roman} • ${[1, 2, 3].map((n) => (n <= rec.stars ? '\u2605' : '\u2606')).join('')}</span>
        `;
        this.els.victoryArtifactsRow.appendChild(card);
      }

      this.els.victoryTotalScore.textContent = this.storage.getTotalBestScore().toLocaleString();
      this.els.victoryTotalStars.textContent = `${this.storage.getTotalStars()} / 12`;
      this.els.victoryBonusCount.textContent = `${this.storage.getTotalBonusBest()} Found`;
      const bestCamp = this.storage.data.bestCampaignTime;
      this.els.victoryBestTime.textContent = bestCamp !== null ? formatTime(bestCamp) : '--:--';
    }
  }

  AH.UIController = UIController;
  AH.formatTime = formatTime;
})(window.ArtifactHunting = window.ArtifactHunting || {});
