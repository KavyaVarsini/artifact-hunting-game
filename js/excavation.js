/* ==========================================================================
   excavation.js — Digging Mechanic, Proximity Compass & Discovery Resolution
   ========================================================================== */
(function (AH) {
  'use strict';

  class ExcavationSystem {
    constructor() {
      this.activeDig = null; // { zone, elapsed, duration }
    }

    reset() {
      this.activeDig = null;
    }

    findNearestZone(player, levelState) {
      let best = null;
      let bestDist = 44;
      for (const zone of levelState.excavationZones) {
        if (zone.dug) continue;
        const center = AH.Collision.tileCenter(zone.col, zone.row);
        const d = AH.Collision.distance(player.x, player.y, center.x, center.y);
        if (d < bestDist) {
          bestDist = d;
          best = zone;
        }
      }
      return best;
    }

    getCompassReading(player, levelState, fragmentManager) {
      const trueZone = levelState.excavationZones.find((z) => z.isTrueArtifact && !z.dug);
      if (!trueZone) return { state: 'steady', label: 'STEADY' };

      const fragsCollected = fragmentManager.getCollectedCount();
      if (fragsCollected === 0) return { state: 'steady', label: 'SEARCHING' };

      const center = AH.Collision.tileCenter(trueZone.col, trueZone.row);
      const distTiles = AH.Collision.distance(player.x, player.y, center.x, center.y) / AH.Collision.TILE_SIZE;

      if (distTiles <= 2.3) {
        return { state: 'hot', label: 'STRONG SIGNAL' };
      }
      if (distTiles <= 5.2 && fragsCollected >= Math.ceil(fragmentManager.getTotalCount() * 0.5)) {
        return { state: 'warm', label: 'TREMOR' };
      }
      return { state: 'steady', label: 'STEADY' };
    }

    tryStartDig(player, levelState, fragmentManager, audio, onToast) {
      if (this.activeDig) return false;

      const zone = this.findNearestZone(player, levelState);
      if (!zone) {
        onToast('No disturbed soil here. Locate cracked earth or sand mounds matching your map.');
        return false;
      }

      if (levelState.durability <= 0) {
        onToast('Your spade is too dull! Open your Satchel [I] to use a Brass Whetstone.');
        return false;
      }

      const digEnergyCost = levelState.digEnergyCost || 10;
      if (levelState.energy < digEnergyCost) {
        onToast('Not enough energy to dig! Open your Satchel [I] for Field Rations.');
        return false;
      }

      if (zone.isTrueArtifact && !fragmentManager.areAllCollected()) {
        onToast('You feel a stone seal below, but you must recover all map fragments before breaking it.');
        return false;
      }

      this.activeDig = {
        zone,
        elapsed: 0,
        duration: 0.72
      };
      player.triggerAction('dig', 0.75);
      audio.playDig();
      return true;
    }

    update(dt, player, levelState, fragmentManager, inventory, audio, callbacks) {
      if (!this.activeDig) return;

      this.activeDig.elapsed += dt;
      if (Math.random() < 0.45) {
        const c = AH.Collision.tileCenter(this.activeDig.zone.col, this.activeDig.zone.row);
        callbacks.spawnParticle(
          c.x + (Math.random() - 0.5) * 14,
          c.y + 4,
          (Math.random() - 0.5) * 60,
          -35 - Math.random() * 40,
          0.45,
          '#8b683b',
          3.2
        );
      }

      if (this.activeDig.elapsed >= this.activeDig.duration) {
        const zone = this.activeDig.zone;
        this.activeDig = null;

        // Deduct tool durability and energy
        levelState.durability = Math.max(0, levelState.durability - 1);
        callbacks.consumeEnergy(levelState.digEnergyCost || 10);
        zone.dug = true;

        if (zone.isTrueArtifact) {
          audio.playArtifactDiscovery();
          player.triggerAction('discovery', 1.5);

          const c = AH.Collision.tileCenter(zone.col, zone.row);
          for (let i = 0; i < 28; i++) {
            const ang = (Math.PI * 2 * i) / 28;
            const spd = 40 + Math.random() * 75;
            callbacks.spawnParticle(
              c.x,
              c.y,
              Math.cos(ang) * spd,
              Math.sin(ang) * spd - 15,
              0.9,
              i % 2 === 0 ? '#dfb65d' : '#efe2c4',
              4
            );
          }

          inventory.addItem({
            id: `artifact_${levelState.id}`,
            name: levelState.artifact.name,
            icon: levelState.artifact.icon,
            qty: 1,
            usable: false,
            statusText: () => 'Discovered Main Artifact',
            description: levelState.artifact.description
          });

          callbacks.onArtifactFound();
        } else if (zone.bonusTreasure) {
          audio.playTreasure();
          levelState.bonusFound += 1;
          callbacks.addScore(200);
          inventory.addQty(zone.bonusTreasure.id, 1, {
            id: zone.bonusTreasure.id,
            name: zone.bonusTreasure.name,
            icon: 'treasure',
            usable: false,
            statusText: () => 'Optional Archaeological Find',
            description: zone.bonusTreasure.description
          });
          callbacks.onToast(`Uncovered optional find: ${zone.bonusTreasure.name} (+200 pts)!`);
        } else {
          // Wrong spot penalty
          audio.playDigEmpty();
          levelState.wrongDigs += 1;
          levelState.timeLeft = Math.max(0, levelState.timeLeft - 10);
          callbacks.addScore(-50);
          callbacks.onToast('Empty clay and rubble (-10s, -50 pts). Re-check your map landmarks!');

          if (levelState.durability <= 0 && !inventory.hasItem('whetstone')) {
            callbacks.onGameOver('Your excavation spade broke before uncovering the artifact.');
          }
        }
      }
    }

    drawProgress(ctx, player) {
      if (!this.activeDig) return;
      const pct = Math.min(1, this.activeDig.elapsed / this.activeDig.duration);
      ctx.save();
      ctx.translate(player.x, player.y - 34);
      ctx.fillStyle = 'rgba(29, 25, 20, 0.85)';
      ctx.fillRect(-20, -4, 40, 8);
      ctx.fillStyle = '#dfb65d';
      ctx.fillRect(-18, -2, 36 * pct, 4);
      ctx.strokeStyle = '#493120';
      ctx.lineWidth = 1;
      ctx.strokeRect(-20, -4, 40, 8);
      ctx.restore();
    }
  }

  AH.ExcavationSystem = ExcavationSystem;
})(window.ArtifactHunting = window.ArtifactHunting || {});
