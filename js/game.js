/* ==========================================================================
   game.js — Main Game Loop, World Renderer, Menu Scene & State Machine
   ========================================================================== */
(function (AH) {
  'use strict';

  const THEMES = {
    forest: {
      grass: '#354b2c',
      grassAlt: '#2f4427',
      path: '#9e8458',
      stone: '#b89f72',
      secret: '#9f875e',
      wallTop: '#7a6345',
      wallFace: '#4d3b26',
      treeCrown: '#263a28',
      treeHighlight: '#4b633d',
      sand: '#c9aa73'
    },
    desert: {
      grass: '#c4a26c',
      grassAlt: '#b8955e',
      path: '#a88450',
      stone: '#cfb17e',
      secret: '#8d714a',
      wallTop: '#8e6b44',
      wallFace: '#573f26',
      treeCrown: '#5e6e48',
      treeHighlight: '#7a8a5e',
      sand: '#d8bc88'
    },
    coastal: {
      grass: '#485b4c',
      grassAlt: '#3f5143',
      path: '#8f8872',
      stone: '#a8a391',
      secret: '#76827c',
      wallTop: '#6b7068',
      wallFace: '#444842',
      treeCrown: '#2e4736',
      treeHighlight: '#4e6b54',
      sand: '#b5aa89'
    },
    citadel: {
      grass: '#2d2823',
      grassAlt: '#27231e',
      path: '#5c4b39',
      stone: '#484038',
      secret: '#594833',
      wallTop: '#635341',
      wallFace: '#312820',
      treeCrown: '#263a28',
      treeHighlight: '#435032',
      sand: '#8d7350'
    }
  };

  class GameEngine {
    constructor(canvas, mapCanvas, storage, audio, ui) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.storage = storage;
      this.audio = audio;
      this.ui = ui;

      this.mapRenderer = new AH.MapRenderer(mapCanvas);
      this.inventory = new AH.Inventory();
      this.fragmentManager = new AH.FragmentManager();
      this.excavation = new AH.ExcavationSystem();
      this.puzzles = new AH.PuzzleSystem();

      this.state = 'MENU';
      this.currentLevelId = 1;
      this.levelState = null;
      this.player = new AH.Player(640, 560);
      this.score = 0;
      this.pendingVictoryTimer = 0;

      this.input = { left: false, right: false, up: false, down: false, run: false };
      this.particles = [];
      this.ambientMotes = Array.from({ length: 34 }, () => ({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        r: 1.2 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 14,
        vy: -6 - Math.random() * 12,
        a: 0.25 + Math.random() * 0.45
      }));

      this.lastTimestamp = 0;
      this.globalTime = 0;
      this.demoTime = 0;
      this.demoCanvas = document.getElementById('demo-canvas');
      this.demoAutoStart = false;
    }

    startLoop() {
      this.setState('MENU');
      const tick = (ts) => {
        if (!this.lastTimestamp) this.lastTimestamp = ts;
        const dt = Math.min(0.05, (ts - this.lastTimestamp) / 1000);
        this.lastTimestamp = ts;
        this.update(dt);
        this.render();
        window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    }

    setState(nextState) {
      this.state = nextState;
      this.ui.setStateScreen(nextState);
      if (nextState === 'LEVELS') {
        this.ui.renderLevelCards((lvlId) => this.prepareLevel(lvlId));
      } else if (nextState === 'MAP' && this.levelState) {
        this.audio.playMapOpen();
        this.ui.populateMapClues(this.fragmentManager);
        this.mapRenderer.render(this.levelState, this.fragmentManager, this.player);
      } else if (nextState === 'INVENTORY' && this.levelState) {
        this.ui.populateInventory(this.inventory, (itemId) => this.useInventoryItem(itemId));
      } else if (nextState === 'VICTORY') {
        this.ui.populateVictory();
      }
    }

    prepareLevel(levelId) {
      this.currentLevelId = levelId;
      this.levelState = AH.Levels.createLevelInstance(levelId);
      this.ui.populateIntro(this.levelState);
      this.setState('INTRO');
    }

    beginPreparedLevel() {
      const lvl = this.levelState;
      const spawnPos = AH.Collision.tileCenter(lvl.spawn.col, lvl.spawn.row);
      this.player.reset(spawnPos.x, spawnPos.y);
      this.inventory.initForLevel(lvl, lvl);
      this.fragmentManager.init(lvl.fragmentDefs);
      this.excavation.reset();
      this.puzzles.reset();
      this.particles = [];
      this.score = 0;
      this.pendingVictoryTimer = 0;
      this.clearMovementInput();
      this.setState('PLAYING');

      if (lvl.id === 1) {
        this.ui.showToast('Move with WASD/Arrows (Shift to run). Search the temple for 2 torn map fragments!', 5.0);
      } else {
        this.ui.showToast(`Site entered: ${lvl.name}. Recover all fragments and solve the ruins.`, 4.2);
      }
    }

    restartCurrentLevel() {
      this.levelState = AH.Levels.createLevelInstance(this.currentLevelId);
      this.beginPreparedLevel();
    }

    clearMovementInput() {
      this.input.left = false;
      this.input.right = false;
      this.input.up = false;
      this.input.down = false;
      this.input.run = false;
    }

    useInventoryItem(itemId) {
      if (!this.levelState) return;
      if (itemId === 'ration') {
        if (this.levelState.energy >= this.levelState.maxEnergy) {
          this.ui.showToast('Your energy is already full.');
          return;
        }
        if (this.inventory.consumeOne('ration')) {
          this.levelState.energy = Math.min(this.levelState.maxEnergy, this.levelState.energy + 35);
          this.audio.playMapCollect();
          this.ui.showToast('Used Field Rations (+35 Energy).');
        }
      } else if (itemId === 'whetstone') {
        if (this.levelState.durability >= this.levelState.maxDurability) {
          this.ui.showToast('Your excavation spade is already in top condition.');
          return;
        }
        if (this.inventory.consumeOne('whetstone')) {
          this.levelState.durability = Math.min(this.levelState.maxDurability, this.levelState.durability + 2);
          this.audio.playSwitchActivate();
          this.ui.showToast('Honed Excavation Spade (+2 Durability).');
        }
      }
    }

    addScore(delta) {
      this.score = Math.max(0, this.score + delta);
    }

    consumeEnergy(amount) {
      if (!this.levelState) return;
      this.levelState.energy = Math.max(0, this.levelState.energy - amount);
      if (this.levelState.energy <= 0) {
        if (this.inventory.hasItem('ration')) {
          // Gently warn rather than unfair instant death if rations remain
          this.ui.showToast('Energy depleted! Open Satchel [I] to consume Field Rations!', 4.0);
        } else {
          this.triggerGameOver('Exhausted all expedition energy before recovering the relic.');
        }
      }
    }

    spawnParticle(x, y, vx, vy, life, color, size) {
      this.particles.push({ x, y, vx, vy, life, maxLife: life, color, size });
    }

    handleInteract() {
      if (this.state !== 'PLAYING' || this.pendingVictoryTimer > 0) return;
      const acted = this.puzzles.interactNearest(this.player, this.levelState, this.inventory, this.audio, {
        fragmentManager: this.fragmentManager,
        addScore: (d) => this.addScore(d),
        consumeEnergy: (a) => this.consumeEnergy(a),
        onToast: (msg, dur) => this.ui.showToast(msg, dur),
        onFragmentCollected: (frag) => {
          const got = this.fragmentManager.getCollectedCount();
          const total = this.fragmentManager.getTotalCount();
          if (got === total) {
            this.addScore(100);
            this.ui.showToast(`All ${total} fragments collected! Press [M] to interpret the completed map.`, 5.2);
          } else {
            this.ui.showToast(`${frag.title} collected (${got}/${total}). Press [M] to inspect.`, 4.2);
          }
        }
      });

      if (!acted) {
        this.ui.showToast('Nothing to interact with right here.');
      }
    }

    handleDig() {
      if (this.state !== 'PLAYING' || this.pendingVictoryTimer > 0) return;
      this.excavation.tryStartDig(
        this.player,
        this.levelState,
        this.fragmentManager,
        this.audio,
        (msg) => this.ui.showToast(msg)
      );
    }

    triggerLevelComplete() {
      const lvl = this.levelState;
      const elapsedSec = Math.max(1, Math.round(lvl.timeLimit - lvl.timeLeft));
      const timeBonus = Math.round(lvl.timeLeft * 3);
      const resourceBonus = lvl.durability * 40 + Math.round(lvl.energy * 2);
      this.addScore(500 + timeBonus + resourceBonus);

      let stars = 1;
      if (lvl.wrongDigs <= 1 && lvl.timeLeft >= lvl.timeLimit * 0.25) {
        stars = 2;
      }
      if (lvl.wrongDigs === 0 && lvl.bonusFound >= 1 && lvl.timeLeft >= lvl.timeLimit * 0.35) {
        stars = 3;
      }

      const bestRec = this.storage.recordLevelCompletion(lvl.id, this.score, stars, elapsedSec, lvl.bonusFound);
      this.audio.playVictory();
      this.ui.populateLevelComplete(lvl, this.score, stars, elapsedSec, bestRec);
      this.setState('COMPLETE');
    }

    triggerGameOver(reason) {
      if (this.state === 'GAMEOVER' || this.state === 'COMPLETE') return;
      this.audio.playGameOver();
      this.ui.populateGameOver(reason, this.score);
      this.setState('GAMEOVER');
    }

    update(dt) {
      this.globalTime += dt;
      this.ui.updateToast(dt);

      // Ambient floating dust motes
      for (const m of this.ambientMotes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -10) {
          m.y = 730;
          m.x = Math.random() * 1280;
        }
        if (m.x < -10) m.x = 1290;
        if (m.x > 1290) m.x = -10;
      }

      // Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      if (this.state === 'DEMO') {
        this.demoTime = (this.demoTime + dt) % 13.5;
        return;
      }

      if (this.state !== 'PLAYING' || !this.levelState) return;

      // Artifact discovery showcase delay before modal
      if (this.pendingVictoryTimer > 0) {
        this.player.update(dt, {}, this.levelState, this.audio, (x, y, vx, vy, l, c, s) =>
          this.spawnParticle(x, y, vx, vy, l, c, s)
        );
        this.pendingVictoryTimer -= dt;
        if (this.pendingVictoryTimer <= 0) {
          this.triggerLevelComplete();
        }
        return;
      }

      // Timer countdown
      this.levelState.timeLeft = Math.max(0, this.levelState.timeLeft - dt);
      if (this.levelState.timeLeft <= 0) {
        this.triggerGameOver('Time expired before the artifact could be recovered.');
        return;
      }

      // Passive exertion energy drain (Levels 2+)
      if (this.levelState.passiveDrain > 0) {
        this.levelState.energy = Math.max(0, this.levelState.energy - this.levelState.passiveDrain * dt);
        if (this.levelState.energy <= 0 && !this.inventory.hasItem('ration')) {
          this.triggerGameOver('Exhausted all expedition energy in the ruins.');
          return;
        }
      }

      this.player.update(
        dt,
        this.input,
        this.levelState,
        this.audio,
        (x, y, vx, vy, l, c, s) => this.spawnParticle(x, y, vx, vy, l, c, s),
        (cost) => this.consumeEnergy(cost)
      );

      this.excavation.update(dt, this.player, this.levelState, this.fragmentManager, this.inventory, this.audio, {
        spawnParticle: (x, y, vx, vy, l, c, s) => this.spawnParticle(x, y, vx, vy, l, c, s),
        consumeEnergy: (a) => this.consumeEnergy(a),
        addScore: (d) => this.addScore(d),
        onToast: (msg, dur) => this.ui.showToast(msg, dur),
        onGameOver: (reason) => this.triggerGameOver(reason),
        onArtifactFound: () => {
          this.pendingVictoryTimer = 1.45;
        }
      });

      this.puzzles.update(dt, this.player, this.levelState, this.audio, {
        addScore: (d) => this.addScore(d),
        consumeEnergy: (a) => this.consumeEnergy(a),
        onToast: (msg, dur) => this.ui.showToast(msg, dur)
      });

      const compassReading = this.excavation.getCompassReading(this.player, this.levelState, this.fragmentManager);
      const prompt = this.puzzles.getNearestPrompt(this.player, this.levelState, this.fragmentManager, this.excavation);
      this.ui.updateHUD(this.levelState, this.score, this.fragmentManager, compassReading, prompt);
    }

    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, 1280, 720);

      if (
        this.state === 'MENU' ||
        this.state === 'HOWTO' ||
        this.state === 'DEMO' ||
        this.state === 'LEVELS' ||
        this.state === 'SETTINGS' ||
        this.state === 'INTRO' ||
        this.state === 'VICTORY'
      ) {
        this.renderMainMenuScene(ctx);
      } else if (this.levelState) {
        this.renderWorld(ctx, this.levelState);
      }

      if (this.state === 'DEMO' && this.demoCanvas) {
        this.renderDemoScene(this.demoCanvas, this.demoTime);
      }

      // Draw floating dust motes & gameplay particles
      for (const m of this.ambientMotes) {
        ctx.fillStyle = `rgba(239, 226, 196, ${m.a})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    renderMainMenuScene(ctx) {
      const t = this.globalTime;

      // Sky & forest twilight gradient
      const sky = ctx.createLinearGradient(0, 0, 0, 720);
      sky.addColorStop(0, '#182419');
      sky.addColorStop(0.55, '#2b3d29');
      sky.addColorStop(1, '#1d1b18');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 1280, 720);

      // Subtle warm atmospheric sunbeams
      ctx.save();
      ctx.fillStyle = 'rgba(212, 184, 134, 0.055)';
      ctx.beginPath();
      ctx.moveTo(760, 0);
      ctx.lineTo(940, 0);
      ctx.lineTo(680, 720);
      ctx.lineTo(420, 720);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(980, 0);
      ctx.lineTo(1140, 0);
      ctx.lineTo(1060, 720);
      ctx.lineTo(800, 720);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Distant misty ridges & forest trees
      ctx.fillStyle = '#1e2e1f';
      for (let i = 0; i < 16; i++) {
        const tx = i * 95 + Math.sin(i * 1.7) * 20;
        const sway = Math.sin(t * 1.1 + i) * 3;
        ctx.beginPath();
        ctx.arc(tx + sway, 320 + (i % 3) * 18, 65, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stepped Ancient Temple Silhouette (Right-Center focal art)
      const templeX = 760;
      const templeY = 230;
      ctx.fillStyle = '#8b6f47';
      ctx.strokeStyle = '#3b2b18';
      ctx.lineWidth = 2;
      // Tier 3 (base)
      ctx.fillRect(templeX - 210, templeY + 210, 420, 90);
      ctx.strokeRect(templeX - 210, templeY + 210, 420, 90);
      // Tier 2
      ctx.fillStyle = '#9c7e52';
      ctx.fillRect(templeX - 155, templeY + 130, 310, 80);
      ctx.strokeRect(templeX - 155, templeY + 130, 310, 80);
      // Tier 1 (sanctuary)
      ctx.fillStyle = '#b49464';
      ctx.fillRect(templeX - 95, templeY + 48, 190, 82);
      ctx.strokeRect(templeX - 95, templeY + 48, 190, 82);
      // Roof cornice
      ctx.fillStyle = '#c8a875';
      ctx.fillRect(templeX - 108, templeY + 34, 216, 16);
      ctx.strokeRect(templeX - 108, templeY + 34, 216, 16);

      // Temple Sanctuary Doorway
      ctx.fillStyle = '#1c1814';
      ctx.fillRect(templeX - 26, templeY + 72, 52, 58);

      // Central stone stairway
      ctx.fillStyle = '#735a39';
      for (let step = 0; step < 9; step++) {
        const sy = templeY + 134 + step * 18;
        const sw = 88 + step * 10;
        ctx.fillRect(templeX - sw * 0.5, sy, sw, 14);
        ctx.strokeRect(templeX - sw * 0.5, sy, sw, 14);
      }

      // Braziers flanking doorway with gentle flame flicker
      for (const bx of [templeX - 62, templeX + 62]) {
        const by = templeY + 114;
        ctx.fillStyle = '#4f3a25';
        ctx.fillRect(bx - 8, by, 16, 16);
        const flicker = Math.sin(t * 9 + bx) * 2.5;
        ctx.fillStyle = '#d9843b';
        ctx.beginPath();
        ctx.ellipse(bx, by - 6, 7 + flicker * 0.3, 10 + flicker * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2c977';
        ctx.beginPath();
        ctx.arc(bx, by - 4, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Foreground courtyard & mossy stones
      ctx.fillStyle = '#2b3b25';
      ctx.fillRect(0, 520, 1280, 200);
      ctx.fillStyle = '#6f5a3e';
      ctx.fillRect(460, 520, 620, 200);
      ctx.strokeStyle = '#3b2d1d';
      ctx.strokeRect(460, 520, 620, 200);

      // Overgrown tree silhouettes on right & bottom edges
      ctx.fillStyle = '#172419';
      ctx.beginPath();
      ctx.arc(1210, 480, 110, 0, Math.PI * 2);
      ctx.arc(1140, 620, 95, 0, Math.PI * 2);
      ctx.fill();

      // Explorer character standing in foreground on menu screen
      ctx.save();
      ctx.translate(645, 588);
      ctx.scale(1.65, 1.65);
      const menuExplorer = new AH.Player(0, 0);
      menuExplorer.animTime = t;
      menuExplorer.facing = 'right';
      menuExplorer.state = 'idle';
      menuExplorer.draw(ctx);
      ctx.restore();
    }

    renderWorld(ctx, lvl) {
      const T = AH.Collision.TILES;
      const TS = AH.Collision.TILE_SIZE;
      const pal = THEMES[lvl.theme] || THEMES.forest;
      const t = this.globalTime;

      // 1. Tile Map Pass
      for (let r = 0; r < AH.Collision.GRID_ROWS; r++) {
        for (let c = 0; c < AH.Collision.GRID_COLS; c++) {
          const tile = lvl.grid[r][c];
          const x = c * TS;
          const y = r * TS;
          const checker = (r + c) % 2 === 0;

          if (tile === T.GRASS || tile === T.TREE || tile === T.BUSH) {
            ctx.fillStyle = checker ? pal.grass : pal.grassAlt;
            ctx.fillRect(x, y, TS, TS);
          } else if (tile === T.PATH) {
            ctx.fillStyle = pal.path;
            ctx.fillRect(x, y, TS, TS);
            ctx.fillStyle = 'rgba(36, 27, 19, 0.08)';
            ctx.fillRect(x + 4, y + 8, 8, 4);
            ctx.fillRect(x + 22, y + 26, 9, 4);
          } else if (tile === T.STONE_FLOOR || tile === T.PILLAR) {
            ctx.fillStyle = pal.stone;
            ctx.fillRect(x, y, TS, TS);
            ctx.strokeStyle = 'rgba(36, 27, 19, 0.16)';
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 0.5, y + 0.5, TS - 1, TS - 1);
          } else if (tile === T.SECRET_FLOOR) {
            ctx.fillStyle = pal.secret;
            ctx.fillRect(x, y, TS, TS);
            ctx.strokeStyle = 'rgba(200, 157, 71, 0.22)';
            ctx.strokeRect(x + 2, y + 2, TS - 4, TS - 4);
          } else if (tile === T.SAND) {
            ctx.fillStyle = pal.sand;
            ctx.fillRect(x, y, TS, TS);
            ctx.fillStyle = 'rgba(109, 76, 51, 0.12)';
            ctx.fillRect(x + 8, y + 12, 12, 2);
            ctx.fillRect(x + 18, y + 28, 10, 2);
          } else if (tile === T.WATER) {
            ctx.fillStyle = '#255466';
            ctx.fillRect(x, y, TS, TS);
            const wave = Math.sin(t * 2.5 + c * 0.7 + r) * 3;
            ctx.strokeStyle = 'rgba(166, 214, 228, 0.35)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x + 6, y + 14 + wave * 0.4);
            ctx.quadraticCurveTo(x + 20, y + 10 + wave, x + 34, y + 14 + wave * 0.4);
            ctx.moveTo(x + 8, y + 28 - wave * 0.4);
            ctx.quadraticCurveTo(x + 22, y + 31 - wave, x + 32, y + 28 - wave * 0.4);
            ctx.stroke();
          } else if (tile === T.DRAINED_BED) {
            ctx.fillStyle = '#65695b';
            ctx.fillRect(x, y, TS, TS);
            ctx.strokeStyle = 'rgba(36, 27, 19, 0.22)';
            ctx.strokeRect(x + 1, y + 1, TS - 2, TS - 2);
          } else if (tile === T.CHASM) {
            ctx.fillStyle = '#12100e';
            ctx.fillRect(x, y, TS, TS);
            ctx.fillStyle = '#26211c';
            ctx.fillRect(x, y, TS, 5);
          } else if (tile === T.BRIDGE) {
            ctx.fillStyle = '#1d1915';
            ctx.fillRect(x, y, TS, TS);
            ctx.fillStyle = '#855c37';
            ctx.fillRect(x, y + 2, TS, TS - 4);
            ctx.strokeStyle = '#3c2614';
            ctx.lineWidth = 1.4;
            for (let p = 0; p < 4; p++) {
              ctx.strokeRect(x + p * 10, y + 2, 10, TS - 4);
            }
          } else if (tile === T.WALL) {
            ctx.fillStyle = pal.wallFace;
            ctx.fillRect(x, y, TS, TS);
            ctx.fillStyle = pal.wallTop;
            ctx.fillRect(x + 1, y + 1, TS - 2, TS - 8);
            ctx.strokeStyle = 'rgba(24, 18, 12, 0.45)';
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 0.5, y + 0.5, TS - 1, TS - 1);
          }

          // Props on top of tiles
          if (tile === T.TREE) {
            const sway = Math.sin(t * 1.4 + c * 0.6 + r) * 1.4;
            ctx.fillStyle = 'rgba(15, 13, 10, 0.32)';
            ctx.beginPath();
            ctx.ellipse(x + 20, y + 31, 14, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#533923';
            ctx.fillRect(x + 16, y + 20, 8, 12);
            ctx.fillStyle = pal.treeCrown;
            ctx.beginPath();
            ctx.arc(x + 20 + sway, y + 16, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = pal.treeHighlight;
            ctx.beginPath();
            ctx.arc(x + 17 + sway, y + 13, 9, 0, Math.PI * 2);
            ctx.fill();
          } else if (tile === T.BUSH) {
            ctx.fillStyle = '#384c2c';
            ctx.beginPath();
            ctx.arc(x + 14, y + 22, 9, 0, Math.PI * 2);
            ctx.arc(x + 25, y + 22, 9, 0, Math.PI * 2);
            ctx.arc(x + 20, y + 16, 10, 0, Math.PI * 2);
            ctx.fill();
          } else if (tile === T.PILLAR) {
            ctx.fillStyle = 'rgba(15, 13, 10, 0.35)';
            ctx.beginPath();
            ctx.ellipse(x + 20, y + 32, 12, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#8d7552';
            ctx.strokeStyle = '#3c2a1b';
            ctx.lineWidth = 1.4;
            ctx.fillRect(x + 11, y + 8, 18, 24);
            ctx.strokeRect(x + 11, y + 8, 18, 24);
            ctx.fillStyle = '#c4a97d';
            ctx.fillRect(x + 9, y + 5, 22, 6);
            ctx.strokeRect(x + 9, y + 5, 22, 6);
          }
        }
      }

      // 2. Floor Plates & Switches
      if (lvl.plates) {
        for (const p of lvl.plates) {
          const c = AH.Collision.tileCenter(p.col, p.row);
          ctx.fillStyle = p.triggered ? '#5e6e48' : '#7b6a53';
          ctx.strokeStyle = '#241b13';
          ctx.lineWidth = 1.5;
          ctx.fillRect(c.x - 14, c.y - 14, 28, 28);
          ctx.strokeRect(c.x - 14, c.y - 14, 28, 28);
        }
      }

      if (lvl.switches) {
        for (const sw of lvl.switches) {
          const c = AH.Collision.tileCenter(sw.col, sw.row);
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.fillStyle = sw.active ? '#c89d47' : '#806d54';
          ctx.strokeStyle = '#2c2015';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(-14, -14, 28, 28, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = sw.active ? '#241b13' : '#efe2c4';
          ctx.font = 'bold 9px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(sw.symbol, 0, 3);
          ctx.restore();
        }
      }

      // 3. Timed Spike Traps (Level 4)
      if (lvl.hazards) {
        for (const hz of lvl.hazards) {
          if (hz.kind !== 'spikes') continue;
          const c = AH.Collision.tileCenter(hz.col, hz.row);
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.fillStyle = hz.state === 'warn' ? '#7a4b25' : '#2c2621';
          ctx.strokeStyle = '#181410';
          ctx.fillRect(-14, -14, 28, 28);
          ctx.strokeRect(-14, -14, 28, 28);

          for (const sx of [-7, 0, 7]) {
            for (const sy of [-7, 0, 7]) {
              if (hz.state === 'active') {
                ctx.fillStyle = '#c8c3b8';
                ctx.beginPath();
                ctx.moveTo(sx, sy - 6);
                ctx.lineTo(sx + 3.5, sy + 4);
                ctx.lineTo(sx - 3.5, sy + 4);
                ctx.closePath();
                ctx.fill();
              } else {
                ctx.fillStyle = hz.state === 'warn' ? '#dfb65d' : '#15120f';
                ctx.beginPath();
                ctx.arc(sx, sy, 2, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
          ctx.restore();
        }
      }

      // 4. Excavation Zones
      for (const ez of lvl.excavationZones) {
        const c = AH.Collision.tileCenter(ez.col, ez.row);
        ctx.save();
        ctx.translate(c.x, c.y);
        if (ez.dug) {
          ctx.fillStyle = '#3b2b1a';
          ctx.beginPath();
          ctx.ellipse(0, 2, 14, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#6d4c33';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(109, 76, 51, 0.55)';
          ctx.beginPath();
          ctx.ellipse(0, 2, 13, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#5a3d24';
          ctx.setLineDash([3, 3]);
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.setLineDash([]);
          // Small pebbles indicating disturbed earth
          ctx.fillStyle = '#d4b886';
          ctx.fillRect(-6, -1, 3, 2);
          ctx.fillRect(3, 3, 3, 2);
          ctx.fillRect(-1, -4, 2, 2);
        }
        ctx.restore();
      }

      // 5. Doors
      if (lvl.doors) {
        for (const d of lvl.doors) {
          if (d.open) continue;
          const x = d.col * TS;
          const y = d.row * TS;
          ctx.fillStyle = d.requiresKey ? '#6d4c33' : '#6c6356';
          ctx.strokeStyle = '#241b13';
          ctx.lineWidth = 2;
          ctx.fillRect(x + 2, y + 2, TS - 4, TS - 4);
          ctx.strokeRect(x + 2, y + 2, TS - 4, TS - 4);
          ctx.fillStyle = d.requiresKey ? '#dfb65d' : '#c4b49a';
          ctx.beginPath();
          ctx.arc(x + TS * 0.5, y + TS * 0.5, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 6. Landmarks
      for (const lm of lvl.landmarks) {
        const c = AH.Collision.tileCenter(lm.col, lm.row);
        this.drawLandmarkSprite(ctx, c.x, c.y, lm, t);
      }

      // 7. Rotating Pillars & Levers & Pushable Blocks
      if (lvl.rotators) {
        for (const rot of lvl.rotators) {
          const c = AH.Collision.tileCenter(rot.col, rot.row);
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.fillStyle = '#8b8372';
          ctx.strokeStyle = '#241b13';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          const angleMap = { N: -Math.PI / 2, E: 0, S: Math.PI / 2, W: Math.PI };
          ctx.rotate(angleMap[rot.dir] || 0);
          ctx.fillStyle = '#dfb65d';
          ctx.beginPath();
          ctx.moveTo(10, 0);
          ctx.lineTo(-4, -5);
          ctx.lineTo(-4, 5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      if (lvl.levers) {
        for (const lv of lvl.levers) {
          const c = AH.Collision.tileCenter(lv.col, lv.row);
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.fillStyle = '#5a4d41';
          ctx.fillRect(-10, 4, 20, 8);
          ctx.strokeStyle = '#241b13';
          ctx.strokeRect(-10, 4, 20, 8);
          ctx.strokeStyle = lv.pulled ? '#c89d47' : '#a8a095';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(0, 6);
          ctx.lineTo(lv.pulled ? 9 : -9, -9);
          ctx.stroke();
          ctx.fillStyle = '#8f3427';
          ctx.beginPath();
          ctx.arc(lv.pulled ? 9 : -9, -9, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (lvl.blocks) {
        for (const blk of lvl.blocks) {
          const x = blk.col * TS;
          const y = blk.row * TS;
          ctx.fillStyle = '#70685e';
          ctx.strokeStyle = '#241b13';
          ctx.lineWidth = 2;
          ctx.fillRect(x + 4, y + 4, TS - 8, TS - 8);
          ctx.strokeRect(x + 4, y + 4, TS - 8, TS - 8);
          ctx.strokeStyle = '#9c9284';
          ctx.strokeRect(x + 9, y + 9, TS - 18, TS - 18);
        }
      }

      // 8. Map Fragments & Pickups
      for (const frag of this.fragmentManager.getAll()) {
        if (frag.collected) continue;
        const c = AH.Collision.tileCenter(frag.col, frag.row);
        const bob = Math.sin(t * 3 + frag.col) * 2.5;
        ctx.save();
        ctx.translate(c.x, c.y + bob);
        ctx.fillStyle = 'rgba(200, 157, 71, 0.25)';
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#efe2c4';
        ctx.strokeStyle = '#5a3b14';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-9, -11, 18, 22);
        ctx.strokeRect(-9, -11, 18, 22);
        ctx.strokeStyle = '#8f3427';
        ctx.beginPath();
        ctx.moveTo(-4, -5);
        ctx.lineTo(5, 2);
        ctx.lineTo(-2, 6);
        ctx.stroke();
        ctx.restore();
      }

      if (lvl.pickups) {
        for (const p of lvl.pickups) {
          if (p.collected) continue;
          const c = AH.Collision.tileCenter(p.col, p.row);
          const bob = Math.sin(t * 2.6 + p.col) * 1.8;
          ctx.save();
          ctx.translate(c.x, c.y + bob);
          if (p.kind === 'treasure') {
            ctx.fillStyle = '#8b5a2b';
            ctx.strokeStyle = '#241b13';
            ctx.lineWidth = 1.6;
            ctx.fillRect(-12, -8, 24, 17);
            ctx.strokeRect(-12, -8, 24, 17);
            ctx.fillStyle = '#dfb65d';
            ctx.fillRect(-3, -2, 6, 6);
          } else if (p.kind === 'key') {
            ctx.strokeStyle = '#dfb65d';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.arc(-5, 0, 5, 0, Math.PI * 2);
            ctx.moveTo(0, 0);
            ctx.lineTo(10, 0);
            ctx.lineTo(10, 5);
            ctx.stroke();
          } else if (p.kind === 'ration') {
            ctx.fillStyle = '#5e6e48';
            ctx.strokeStyle = '#263a28';
            ctx.lineWidth = 1.5;
            ctx.fillRect(-7, -8, 14, 16);
            ctx.strokeRect(-7, -8, 14, 16);
            ctx.fillStyle = '#c89d47';
            ctx.fillRect(-4, -11, 8, 4);
          } else if (p.kind === 'whetstone') {
            ctx.fillStyle = '#9aa0a6';
            ctx.strokeStyle = '#241b13';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-9, 3);
            ctx.lineTo(0, -7);
            ctx.lineTo(10, -3);
            ctx.lineTo(1, 7);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // 9. Rolling Stone Spheres (Level 4)
      if (lvl.hazards) {
        for (const hz of lvl.hazards) {
          if (hz.kind !== 'patrol' || hz.x === undefined) continue;
          ctx.save();
          ctx.translate(hz.x, hz.y);
          ctx.fillStyle = 'rgba(10, 8, 6, 0.45)';
          ctx.beginPath();
          ctx.ellipse(0, 10, 14, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.rotate(t * 4);
          ctx.fillStyle = '#6c6358';
          ctx.strokeStyle = '#241b13';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = '#3b332b';
          ctx.beginPath();
          ctx.moveTo(-10, 0);
          ctx.lineTo(10, 0);
          ctx.moveTo(0, -10);
          ctx.lineTo(0, 10);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 10. Explorer Player + Digging Progress + Floating Action Prompt
      this.player.draw(ctx, lvl.artifact.color);
      this.excavation.drawProgress(ctx, this.player);
      if (this.state === 'PLAYING' && this.pendingVictoryTimer <= 0 && !this.excavation.activeDig) {
        this.drawFloatingPrompt(ctx, lvl);
      }
    }

    drawFloatingPrompt(ctx, lvl) {
      const target = this.puzzles.getNearestTarget(this.player, lvl, this.fragmentManager, this.excavation);
      if (!target) return;

      const bob = Math.sin(this.globalTime * 5) * 2.5;
      const px = Math.max(58, Math.min(1222, target.x));
      const py = Math.max(28, target.y - 28 + bob);
      const isDig = target.kind === 'dig';

      ctx.save();
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      const textW = ctx.measureText(target.badge).width;
      const boxW = textW + 16;
      const boxH = 22;

      ctx.fillStyle = isDig ? 'rgba(142, 103, 34, 0.95)' : 'rgba(29, 25, 20, 0.92)';
      ctx.strokeStyle = isDig ? '#f2d080' : '#c89d47';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(px - boxW * 0.5, py - boxH, boxW, boxH, 4);
      ctx.fill();
      ctx.stroke();

      // Pointer triangle
      ctx.fillStyle = isDig ? '#f2d080' : '#c89d47';
      ctx.beginPath();
      ctx.moveTo(px - 4, py);
      ctx.lineTo(px + 4, py);
      ctx.lineTo(px, py + 5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = isDig ? '#19120a' : '#efe2c4';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(target.badge, px, py - boxH * 0.5 + 0.5);
      ctx.restore();
    }

    renderDemoScene(canvas, timeSec) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const scene = Math.min(2, Math.floor(timeSec / 4.5));
      const localT = timeSec - scene * 4.5; // 0..4.5s

      this.ui.updateDemoUI(scene);
      ctx.clearRect(0, 0, w, h);

      if (scene === 0 || scene === 2) {
        // Draw temple courtyard tiles
        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 19; c++) {
            const x = c * 40;
            const y = r * 40;
            const isBorder = r === 0 || r === 8 || c === 0 || c === 18;
            ctx.fillStyle = isBorder ? '#2d4128' : (r + c) % 2 === 0 ? '#b89f72' : '#ae9568';
            ctx.fillRect(x, y, 40, 40);
            if (!isBorder) {
              ctx.strokeStyle = 'rgba(36, 27, 19, 0.14)';
              ctx.strokeRect(x, y, 40, 40);
            }
          }
        }
      }

      const demoExplorer = new AH.Player(0, 0);

      if (scene === 0) {
        // Scene 1: Walk to scroll & press [E]
        const scrollX = 480;
        const scrollY = 185;
        const walkPct = Math.min(1, localT / 1.6);
        const ex = 210 + (scrollX - 55 - 210) * walkPct;
        const ey = 215 + (scrollY - 215) * walkPct;
        const collected = localT >= 2.9;

        // Scroll
        if (!collected) {
          const bob = Math.sin(localT * 4) * 3;
          ctx.save();
          ctx.translate(scrollX, scrollY + bob);
          ctx.fillStyle = 'rgba(200, 157, 71, 0.35)';
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#efe2c4';
          ctx.strokeStyle = '#5a3b14';
          ctx.lineWidth = 2;
          ctx.fillRect(-12, -14, 24, 28);
          ctx.strokeRect(-12, -14, 24, 28);
          ctx.strokeStyle = '#8f3427';
          ctx.beginPath();
          ctx.moveTo(-6, -6);
          ctx.lineTo(6, 2);
          ctx.lineTo(-2, 8);
          ctx.stroke();
          ctx.restore();
        }

        // Explorer
        ctx.save();
        ctx.translate(ex, ey);
        ctx.scale(1.4, 1.4);
        demoExplorer.animTime = localT * 1.4;
        demoExplorer.facing = 'right';
        demoExplorer.isMoving = walkPct < 1;
        demoExplorer.state = localT >= 2.6 && localT < 3.2 ? 'collect' : walkPct < 1 ? 'walk' : 'idle';
        demoExplorer.draw(ctx);
        ctx.restore();

        // Floating [E] badge
        if (walkPct >= 0.9 && !collected) {
          const pulse = localT >= 2.5 ? 1.12 : 1;
          ctx.save();
          ctx.translate(scrollX, scrollY - 40);
          ctx.scale(pulse, pulse);
          ctx.fillStyle = '#1d1b18';
          ctx.strokeStyle = '#dfb65d';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-42, -14, 84, 26, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#efe2c4';
          ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('[E] TAKE', 0, 4);
          ctx.restore();
        }

        // HUD Fragment Counter Banner
        ctx.fillStyle = 'rgba(29, 25, 20, 0.9)';
        ctx.strokeStyle = '#c89d47';
        ctx.fillRect(20, 18, 205, 38);
        ctx.strokeRect(20, 18, 205, 38);
        ctx.fillStyle = '#efe2c4';
        ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(collected ? 'Fragments: 2 / 2  (Open Map [M])' : 'Fragments: 1 / 2', 32, 41);
      } else if (scene === 1) {
        // Scene 2: Parchment map crossing lines
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 30, w * 0.5, h * 0.5, w * 0.65);
        grad.addColorStop(0, '#f4e8cb');
        grad.addColorStop(1, '#d6bf8f');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#5c4028';
        ctx.lineWidth = 3;
        ctx.strokeRect(14, 14, w - 28, h - 28);

        // Landmarks
        const statueX = 180;
        const statueY = 135;
        const banyanX = 480;
        const banyanY = 255;
        const crossX = banyanX;
        const crossY = statueY;

        // Sun Statue Icon
        ctx.fillStyle = '#8e6722';
        ctx.beginPath();
        ctx.arc(statueX, statueY, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#241b13';
        ctx.font = 'bold 13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('Sun Statue', statueX, statueY + 30);

        // Banyan Icon
        ctx.fillStyle = '#4a5838';
        ctx.beginPath();
        ctx.arc(banyanX, banyanY, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#241b13';
        ctx.fillText('Sacred Banyan', banyanX, banyanY + 30);

        // Animated dashed bearing 1 (Due East)
        const p1 = Math.min(1, Math.max(0, (localT - 0.3) / 1.3));
        ctx.strokeStyle = '#8f3427';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(statueX + 18, statueY);
        ctx.lineTo(statueX + 18 + (crossX - statueX - 18) * p1, crossY);
        ctx.stroke();

        // Animated dashed bearing 2 (3 paces North)
        const p2 = Math.min(1, Math.max(0, (localT - 1.5) / 1.2));
        ctx.beginPath();
        ctx.moveTo(banyanX, banyanY - 18);
        ctx.lineTo(crossX, banyanY - 18 - (banyanY - 18 - crossY) * p2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#493120';
        ctx.font = 'italic 13px Georgia, serif';
        if (p1 > 0.4) ctx.fillText('Due East', (statueX + crossX) * 0.5, statueY - 10);
        if (p2 > 0.4) ctx.fillText('3 paces N', banyanX + 46, (banyanY + crossY) * 0.5);

        // Intersection Callout
        if (localT >= 2.7) {
          const ring = 18 + Math.sin(localT * 8) * 3;
          ctx.strokeStyle = '#8f3427';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(crossX, crossY, ring, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#1d1b18';
          ctx.beginPath();
          ctx.roundRect(crossX + 24, crossY - 18, 175, 32, 5);
          ctx.fill();
          ctx.fillStyle = '#dfb65d';
          ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('Lines cross -> Dig here!', crossX + 34, crossY + 2);
        }
      } else {
        // Scene 3: Walk to dirt mound, dig, uncover relic
        const moundX = 450;
        const moundY = 185;
        const walkPct = Math.min(1, localT / 1.1);
        const ex = 230 + (moundX - 42 - 230) * walkPct;
        const ey = 185;
        const digging = localT >= 1.7 && localT < 3.1;
        const found = localT >= 3.1;

        // Dirt mound / dug pit
        ctx.save();
        ctx.translate(moundX, moundY);
        ctx.fillStyle = found || digging ? '#4a3520' : 'rgba(109, 76, 51, 0.7)';
        ctx.beginPath();
        ctx.ellipse(0, 4, 22, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3b2816';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Explorer
        ctx.save();
        ctx.translate(ex, ey);
        ctx.scale(1.45, 1.45);
        demoExplorer.animTime = localT * 1.4;
        demoExplorer.facing = 'right';
        demoExplorer.isMoving = walkPct < 1;
        demoExplorer.state = found ? 'discovery' : digging ? 'dig' : walkPct < 1 ? 'walk' : 'idle';
        demoExplorer.draw(ctx, '#dfb65d');
        ctx.restore();

        if (walkPct >= 0.95 && localT < 1.85) {
          ctx.save();
          ctx.translate(moundX, moundY - 38);
          ctx.fillStyle = '#8e6722';
          ctx.strokeStyle = '#f2d080';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-52, -14, 104, 26, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#19120a';
          ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('DIG [Space]', 0, 4);
          ctx.restore();
        }

        if (digging) {
          const pct = (localT - 1.7) / 1.4;
          ctx.fillStyle = 'rgba(29, 25, 20, 0.9)';
          ctx.fillRect(ex - 36, ey - 62, 72, 12);
          ctx.fillStyle = '#dfb65d';
          ctx.fillRect(ex - 33, ey - 59, 66 * pct, 6);
        }

        if (found) {
          ctx.fillStyle = 'rgba(29, 25, 20, 0.9)';
          ctx.strokeStyle = '#dfb65d';
          ctx.fillRect(w * 0.5 - 165, 22, 330, 38);
          ctx.strokeRect(w * 0.5 - 165, 22, 330, 38);
          ctx.fillStyle = '#dfb65d';
          ctx.font = 'bold 14px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('Relic Uncovered! Level Complete!', w * 0.5, 46);
        }
      }
    }

    drawLandmarkSprite(ctx, x, y, lm, t) {
      ctx.save();
      ctx.translate(x, y);
      if (lm.symbol === 'statue') {
        ctx.fillStyle = 'rgba(15, 13, 10, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 12, 14, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#b49664';
        ctx.strokeStyle = '#3b2b18';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-10, -4, 20, 16);
        ctx.strokeRect(-10, -4, 20, 16);
        ctx.fillStyle = '#d4b886';
        ctx.beginPath();
        ctx.arc(0, -10, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (lm.symbol === 'tree') {
        ctx.fillStyle = 'rgba(15, 13, 10, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 13, 16, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#533923';
        ctx.fillRect(-5, 0, 10, 13);
        ctx.fillStyle = '#3b5832';
        ctx.beginPath();
        ctx.arc(0, -8, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#607a49';
        ctx.beginPath();
        ctx.arc(-4, -11, 9, 0, Math.PI * 2);
        ctx.fill();
      } else if (lm.symbol === 'brazier') {
        ctx.fillStyle = '#493120';
        ctx.beginPath();
        ctx.arc(0, 3, 11, 0, Math.PI * 2);
        ctx.fill();
        const fl = Math.sin(t * 10 + x) * 1.8;
        ctx.fillStyle = '#d9843b';
        ctx.beginPath();
        ctx.arc(0, -2, 6 + fl * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2c977';
        ctx.beginPath();
        ctx.arc(0, -2, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (lm.symbol === 'well') {
        ctx.fillStyle = '#8b7a62';
        ctx.strokeStyle = '#241b13';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#181410';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
      } else if (lm.symbol === 'rotunda') {
        ctx.strokeStyle = '#c89d47';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.stroke();
      } else if (lm.symbol === 'altar') {
        ctx.fillStyle = '#a68b5e';
        ctx.strokeStyle = '#3b2b18';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-13, -10, 26, 20);
        ctx.strokeRect(-13, -10, 26, 20);
        ctx.fillStyle = '#dfb65d';
        ctx.fillRect(-6, -4, 12, 8);
      }
      ctx.restore();
    }
  }

  AH.GameEngine = GameEngine;
})(window.ArtifactHunting = window.ArtifactHunting || {});
