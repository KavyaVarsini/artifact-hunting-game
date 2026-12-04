/* ==========================================================================
   puzzles.js — Switches, Rotators, Sluice Levers, Blocks, Doors & Hazards
   ========================================================================== */
(function (AH) {
  'use strict';

  const DIRS = ['N', 'E', 'S', 'W'];

  class PuzzleSystem {
    constructor() {
      this.elapsed = 0;
    }

    reset() {
      this.elapsed = 0;
    }

    interactNearest(player, levelState, inventory, audio, callbacks) {
      const px = player.x;
      const py = player.y;
      const maxRange = 48;

      // 1. Map fragments
      for (const frag of callbacks.fragmentManager.getAll()) {
        if (frag.collected) continue;
        const c = AH.Collision.tileCenter(frag.col, frag.row);
        if (AH.Collision.distance(px, py, c.x, c.y) <= maxRange) {
          const collected = callbacks.fragmentManager.collectById(frag.id, inventory, audio);
          if (collected) {
            player.triggerAction('collect', 0.45);
            callbacks.addScore(120);
            callbacks.onFragmentCollected(collected);
          }
          return true;
        }
      }

      // 2. Pickups (keys, rations, whetstones, chests)
      if (levelState.pickups) {
        for (const item of levelState.pickups) {
          if (item.collected) continue;
          const c = AH.Collision.tileCenter(item.col, item.row);
          if (AH.Collision.distance(px, py, c.x, c.y) <= maxRange) {
            item.collected = true;
            player.triggerAction('collect', 0.4);
            this.grantPickup(item, levelState, inventory, audio, callbacks);
            return true;
          }
        }
      }

      // 3. Locked Doors (with Ancient Key)
      if (levelState.doors) {
        for (const door of levelState.doors) {
          if (door.open || !door.requiresKey) continue;
          const c = AH.Collision.tileCenter(door.col, door.row);
          if (AH.Collision.distance(px, py, c.x, c.y) <= maxRange + 6) {
            if (inventory.consumeOne('key')) {
              door.open = true;
              player.triggerAction('interact', 0.35);
              audio.playDoorOpen();
              callbacks.addScore(100);
              callbacks.onToast(`Unlocked ${door.label || 'Ancient Door'} with an Ancient Key!`);
            } else {
              callbacks.onToast('Locked ancient door. Requires an Ancient Key.');
            }
            return true;
          }
        }
      }

      // 4. Ordered / Toggle Switches
      if (levelState.switches) {
        for (const sw of levelState.switches) {
          const c = AH.Collision.tileCenter(sw.col, sw.row);
          if (AH.Collision.distance(px, py, c.x, c.y) <= maxRange) {
            player.triggerAction('interact', 0.32);
            this.activateSwitch(sw, levelState, audio, callbacks);
            return true;
          }
        }
      }

      // 5. Rotating Stone Symbol Pillars
      if (levelState.rotators) {
        for (const rot of levelState.rotators) {
          const c = AH.Collision.tileCenter(rot.col, rot.row);
          if (AH.Collision.distance(px, py, c.x, c.y) <= maxRange + 4) {
            player.triggerAction('interact', 0.3);
            const idx = DIRS.indexOf(rot.dir);
            rot.dir = DIRS[(idx + 1) % 4];
            audio.playSwitchActivate();
            this.checkRotatorGroup(rot.groupId, levelState, audio, callbacks);
            return true;
          }
        }
      }

      // 6. Water / Bridge Levers
      if (levelState.levers) {
        for (const lv of levelState.levers) {
          const c = AH.Collision.tileCenter(lv.col, lv.row);
          if (AH.Collision.distance(px, py, c.x, c.y) <= maxRange) {
            if (lv.pulled && lv.oneShot) {
              callbacks.onToast(`${lv.label} is already engaged.`);
              return true;
            }
            lv.pulled = !lv.pulled;
            player.triggerAction('interact', 0.38);
            audio.playDoorOpen();
            this.applyLeverEffect(lv, levelState, callbacks);
            return true;
          }
        }
      }

      // 7. Pushable Stone Blocks
      if (levelState.blocks) {
        for (const blk of levelState.blocks) {
          const c = AH.Collision.tileCenter(blk.col, blk.row);
          if (AH.Collision.distance(px, py, c.x, c.y) <= maxRange + 4) {
            const dx = blk.col - Math.floor(px / AH.Collision.TILE_SIZE);
            const dy = blk.row - Math.floor(py / AH.Collision.TILE_SIZE);
            let pushCol = 0;
            let pushRow = 0;
            if (Math.abs(dx) >= Math.abs(dy)) {
              pushCol = Math.sign(dx) || (player.facing === 'right' ? 1 : -1);
            } else {
              pushRow = Math.sign(dy) || (player.facing === 'down' ? 1 : -1);
            }
            const targetCol = blk.col + pushCol;
            const targetRow = blk.row + pushRow;
            if (AH.Collision.canBlockOccupy(targetCol, targetRow, levelState, blk.id)) {
              blk.col = targetCol;
              blk.row = targetRow;
              player.triggerAction('interact', 0.35);
              callbacks.consumeEnergy(4);
              audio.playSwitchActivate();
              this.checkBlockPlates(levelState, audio, callbacks);
            } else {
              callbacks.onToast('The heavy stone block cannot move in that direction.');
            }
            return true;
          }
        }
      }

      // 8. Readable Inscriptions & Landmarks
      if (levelState.landmarks) {
        for (const lm of levelState.landmarks) {
          if (!lm.inscription) continue;
          const c = AH.Collision.tileCenter(lm.col, lm.row);
          if (AH.Collision.distance(px, py, c.x, c.y) <= maxRange + 8) {
            player.triggerAction('interact', 0.3);
            audio.playUiClick();
            callbacks.onToast(lm.inscription, 6.0);
            return true;
          }
        }
      }

      return false;
    }

    grantPickup(item, levelState, inventory, audio, callbacks) {
      if (item.kind === 'ration') {
        audio.playMapCollect();
        inventory.addQty('ration', 1, {
          id: 'ration',
          name: 'Field Rations',
          icon: 'ration',
          usable: true,
          statusText: () => 'Consumable (+35 Energy)',
          description: 'Dried figs, spiced tea flask, and salted provisions. Use from your satchel to restore 35 Energy.'
        });
        callbacks.onToast('Collected Field Rations (+35 Energy when used from Satchel [I]).');
      } else if (item.kind === 'whetstone') {
        audio.playMapCollect();
        inventory.addQty('whetstone', 1, {
          id: 'whetstone',
          name: 'Brass Whetstone',
          icon: 'whetstone',
          usable: true,
          statusText: () => 'Consumable (+2 Spade Durability)',
          description: 'Fine honing stone that restores +2 Spade Durability.'
        });
        callbacks.onToast('Collected Brass Whetstone (use from Satchel [I] to repair spade).');
      } else if (item.kind === 'key') {
        audio.playTreasure();
        inventory.addQty('key', 1, {
          id: 'key',
          name: 'Ancient Key',
          icon: 'key',
          usable: false,
          statusText: () => 'Unlocks sealed chamber doors',
          description: 'A cast-bronze key forged for an ancient reliquary door. Press [E] beside a locked door.'
        });
        callbacks.addScore(80);
        callbacks.onToast('Found an Ancient Key! Use it on a locked door.');
      } else if (item.kind === 'treasure') {
        audio.playTreasure();
        levelState.bonusFound += 1;
        callbacks.addScore(220);
        inventory.addQty(item.id, 1, {
          id: item.id,
          name: item.name,
          icon: 'treasure',
          usable: false,
          statusText: () => 'Bonus Historical Treasure',
          description: item.description
        });
        if (item.bonusRation) {
          inventory.addQty('ration', 1, {
            id: 'ration',
            name: 'Field Rations',
            icon: 'ration',
            usable: true,
            statusText: () => 'Consumable (+35 Energy)',
            description: 'Provisions stored beside the cache. Use from Satchel [I] for +35 Energy.'
          });
        }
        callbacks.onToast(`Chest opened: ${item.name} (+220 pts)!`);
      }
    }

    activateSwitch(sw, levelState, audio, callbacks) {
      const group = levelState.switchGroups.find((g) => g.id === sw.groupId);
      if (!group || group.solved) {
        callbacks.onToast('This stone mechanism is already locked in position.');
        return;
      }

      if (group.ordered) {
        if (sw.active) {
          callbacks.onToast(`${sw.label} switch is already depressed.`);
          return;
        }
        const expectedOrder = group.sequence[group.progress];
        if (sw.id === expectedOrder) {
          sw.active = true;
          group.progress += 1;
          audio.playSwitchActivate();
          if (group.progress >= group.sequence.length) {
            group.solved = true;
            this.openTargetDoors(group.targetDoors, levelState, audio, callbacks, group.solveMessage);
          } else {
            callbacks.onToast(`${sw.label} switch locked (${group.progress}/${group.sequence.length}).`);
          }
        } else {
          // Wrong sequence — reset group cleanly
          for (const member of levelState.switches) {
            if (member.groupId === group.id) member.active = false;
          }
          group.progress = 0;
          audio.playSwitchReset();
          callbacks.onToast('Wrong symbol order! The stone plates reset. Read the wall inscription nearby.');
        }
      } else {
        sw.active = !sw.active;
        audio.playSwitchActivate();
        const allActive = levelState.switches
          .filter((s) => s.groupId === group.id)
          .every((s) => s.active);
        if (allActive) {
          group.solved = true;
          this.openTargetDoors(group.targetDoors, levelState, audio, callbacks, group.solveMessage);
        } else {
          callbacks.onToast(`${sw.label} plate engaged.`);
        }
      }
    }

    checkRotatorGroup(groupId, levelState, audio, callbacks) {
      const group = levelState.rotatorGroups.find((g) => g.id === groupId);
      if (!group || group.solved) return;

      const pillars = levelState.rotators.filter((r) => r.groupId === groupId);
      const solved = pillars.every((p) => p.dir === p.targetDir);
      if (solved) {
        group.solved = true;
        this.openTargetDoors(group.targetDoors, levelState, audio, callbacks, group.solveMessage);
      } else {
        const currentSummary = pillars.map((p) => `${p.short}:${p.dir}`).join('  ');
        callbacks.onToast(`Pillar alignment: ${currentSummary}`);
      }
    }

    applyLeverEffect(lv, levelState, callbacks) {
      if (lv.drainTiles) {
        for (const [col, row] of lv.drainTiles) {
          levelState.grid[row][col] = lv.pulled
            ? AH.Collision.TILES.DRAINED_BED
            : AH.Collision.TILES.WATER;
        }
      }
      if (lv.bridgeTiles) {
        for (const [col, row] of lv.bridgeTiles) {
          levelState.grid[row][col] = lv.pulled
            ? AH.Collision.TILES.BRIDGE
            : AH.Collision.TILES.CHASM;
        }
      }
      if (lv.targetDoors) {
        for (const doorId of lv.targetDoors) {
          const door = levelState.doors.find((d) => d.id === doorId);
          if (door) door.open = lv.pulled;
        }
      }
      if (!lv.scored && lv.pulled) {
        lv.scored = true;
        callbacks.addScore(150);
      }
      callbacks.onToast(lv.message || `${lv.label} activated!`);
    }

    checkBlockPlates(levelState, audio, callbacks) {
      if (!levelState.plates) return;
      for (const plate of levelState.plates) {
        const covered = levelState.blocks.some((b) => b.col === plate.col && b.row === plate.row);
        if (covered && !plate.triggered) {
          plate.triggered = true;
          audio.playDoorOpen();
          if (plate.bridgeTiles) {
            for (const [c, r] of plate.bridgeTiles) {
              levelState.grid[r][c] = AH.Collision.TILES.BRIDGE;
            }
          }
          if (plate.targetDoors) {
            this.openTargetDoors(plate.targetDoors, levelState, audio, callbacks, plate.message);
          } else {
            callbacks.addScore(150);
            callbacks.onToast(plate.message || 'Weighted plate depressed—a stone bridge extends!');
          }
        }
      }
    }

    openTargetDoors(doorIds, levelState, audio, callbacks, message) {
      if (doorIds && levelState.doors) {
        for (const id of doorIds) {
          const d = levelState.doors.find((door) => door.id === id);
          if (d) d.open = true;
        }
      }
      audio.playDoorOpen();
      callbacks.addScore(150);
      callbacks.onToast(message || 'An ancient stone passage rumbles open!');
    }

    update(dt, player, levelState, audio, callbacks) {
      this.elapsed += dt;

      // Update moving patrol hazards (rolling stone spheres)
      if (levelState.hazards) {
        for (const hz of levelState.hazards) {
          if (hz.kind === 'patrol') {
            const p1 = AH.Collision.tileCenter(hz.col1, hz.row1);
            const p2 = AH.Collision.tileCenter(hz.col2, hz.row2);
            const t = (Math.sin(this.elapsed * hz.speed + (hz.phase || 0)) + 1) * 0.5;
            hz.x = p1.x + (p2.x - p1.x) * t;
            hz.y = p1.y + (p2.y - p1.y) * t;

            if (
              player.invulnTimer <= 0 &&
              AH.Collision.distance(player.x, player.y, hz.x, hz.y) < player.radius + 13
            ) {
              this.applyTrapDamage(player, levelState, audio, callbacks, 'Struck by an ancient rolling stone sphere!');
            }
          } else if (hz.kind === 'spikes') {
            const cycle = (this.elapsed + (hz.phase || 0)) % hz.period;
            // Safe 0..2.2s, Warning 2.2..3.0s, Active 3.0..4.0s
            const warnAt = hz.period * 0.55;
            const activeAt = hz.period * 0.75;
            hz.state = cycle >= activeAt ? 'active' : cycle >= warnAt ? 'warn' : 'safe';

            if (hz.state === 'active' && player.invulnTimer <= 0) {
              const c = AH.Collision.tileCenter(hz.col, hz.row);
              if (AH.Collision.distance(player.x, player.y, c.x, c.y) < 17) {
                this.applyTrapDamage(player, levelState, audio, callbacks, 'Triggered a hidden floor spike trap!');
              }
            }
          }
        }
      }
    }

    applyTrapDamage(player, levelState, audio, callbacks, reasonText) {
      player.invulnTimer = 1.4;
      audio.playTrapHit();
      callbacks.addScore(-100);
      callbacks.consumeEnergy(18);
      callbacks.onToast(`${reasonText} (-18 Energy, -100 pts)`);
    }

    getNearestTarget(player, levelState, fragmentManager, excavation) {
      const px = player.x;
      const py = player.y;
      const range = 48;

      const digZone = excavation.findNearestZone(player, levelState);
      if (digZone) {
        const c = AH.Collision.tileCenter(digZone.col, digZone.row);
        return {
          kind: 'dig',
          badge: 'DIG [Space]',
          x: c.x,
          y: c.y,
          text: 'Disturbed earth — Press [Space] to excavate'
        };
      }

      for (const frag of fragmentManager.getAll()) {
        if (!frag.collected) {
          const c = AH.Collision.tileCenter(frag.col, frag.row);
          if (AH.Collision.distance(px, py, c.x, c.y) <= range) {
            return {
              kind: 'interact',
              badge: '[E] TAKE',
              x: c.x,
              y: c.y,
              text: `Press [E] to collect ${frag.title}`
            };
          }
        }
      }

      if (levelState.pickups) {
        for (const p of levelState.pickups) {
          if (!p.collected) {
            const c = AH.Collision.tileCenter(p.col, p.row);
            if (AH.Collision.distance(px, py, c.x, c.y) <= range) {
              return {
                kind: 'interact',
                badge: '[E] TAKE',
                x: c.x,
                y: c.y,
                text: `Press [E] to take ${p.name}`
              };
            }
          }
        }
      }

      if (levelState.doors) {
        for (const d of levelState.doors) {
          if (!d.open && d.requiresKey) {
            const c = AH.Collision.tileCenter(d.col, d.row);
            if (AH.Collision.distance(px, py, c.x, c.y) <= range + 6) {
              return {
                kind: 'interact',
                badge: '[E] UNLOCK',
                x: c.x,
                y: c.y,
                text: `Locked ${d.label || 'Door'} — Press [E] with Ancient Key`
              };
            }
          }
        }
      }

      if (levelState.switches) {
        for (const s of levelState.switches) {
          const c = AH.Collision.tileCenter(s.col, s.row);
          if (AH.Collision.distance(px, py, c.x, c.y) <= range) {
            return {
              kind: 'interact',
              badge: '[E] PRESS',
              x: c.x,
              y: c.y,
              text: `Press [E] to step on ${s.label} stone switch`
            };
          }
        }
      }

      if (levelState.rotators) {
        for (const r of levelState.rotators) {
          const c = AH.Collision.tileCenter(r.col, r.row);
          if (AH.Collision.distance(px, py, c.x, c.y) <= range + 4) {
            return {
              kind: 'interact',
              badge: `[E] TURN (${r.dir})`,
              x: c.x,
              y: c.y,
              text: `Press [E] to rotate ${r.label} (facing ${r.dir})`
            };
          }
        }
      }

      if (levelState.levers) {
        for (const l of levelState.levers) {
          const c = AH.Collision.tileCenter(l.col, l.row);
          if (AH.Collision.distance(px, py, c.x, c.y) <= range) {
            return {
              kind: 'interact',
              badge: '[E] PULL',
              x: c.x,
              y: c.y,
              text: `Press [E] to pull ${l.label}`
            };
          }
        }
      }

      if (levelState.blocks) {
        for (const b of levelState.blocks) {
          const c = AH.Collision.tileCenter(b.col, b.row);
          if (AH.Collision.distance(px, py, c.x, c.y) <= range + 4) {
            return {
              kind: 'interact',
              badge: '[E] PUSH',
              x: c.x,
              y: c.y,
              text: 'Press [E] to push stone block'
            };
          }
        }
      }

      if (levelState.landmarks) {
        for (const lm of levelState.landmarks) {
          if (!lm.inscription) continue;
          const c = AH.Collision.tileCenter(lm.col, lm.row);
          if (AH.Collision.distance(px, py, c.x, c.y) <= range + 8) {
            return {
              kind: 'interact',
              badge: '[E] READ',
              x: c.x,
              y: c.y,
              text: `Press [E] to read ${lm.label} inscription`
            };
          }
        }
      }

      return null;
    }

    getNearestPrompt(player, levelState, fragmentManager, excavation) {
      const target = this.getNearestTarget(player, levelState, fragmentManager, excavation);
      return target ? target.text : null;
    }
  }

  AH.PuzzleSystem = PuzzleSystem;
})(window.ArtifactHunting = window.ArtifactHunting || {});
