/* ==========================================================================
   player.js — Archaeological Explorer Character, Animations & Rendering
   ========================================================================== */
(function (AH) {
  'use strict';

  class Player {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.radius = 12;
      this.walkSpeed = 148;
      this.runSpeed = 232;
      this.facing = 'down';
      this.state = 'idle'; // idle | walk | run | dig | collect | interact | discovery
      this.animTime = 0;
      this.actionTimer = 0;
      this.invulnTimer = 0;
      this.isMoving = false;
      this.isRunning = false;
      this.stepDustTimer = 0;
    }

    reset(x, y) {
      this.x = x;
      this.y = y;
      this.facing = 'down';
      this.state = 'idle';
      this.animTime = 0;
      this.actionTimer = 0;
      this.invulnTimer = 0;
      this.isMoving = false;
      this.isRunning = false;
    }

    triggerAction(stateName, duration) {
      this.state = stateName;
      this.actionTimer = duration;
    }

    update(dt, input, levelState, audio, spawnParticle, onEnergyUse) {
      this.animTime += dt;
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

      if (this.actionTimer > 0) {
        this.actionTimer = Math.max(0, this.actionTimer - dt);
        if (this.actionTimer === 0 && this.state !== 'discovery') {
          this.state = 'idle';
        }
        this.isMoving = false;
        this.isRunning = false;
        return;
      }

      if (this.state === 'discovery') return;

      let mx = 0;
      let my = 0;
      if (input.left) mx -= 1;
      if (input.right) mx += 1;
      if (input.up) my -= 1;
      if (input.down) my += 1;

      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        mx /= len;
        my /= len;

        if (Math.abs(mx) > Math.abs(my)) {
          this.facing = mx < 0 ? 'left' : 'right';
        } else {
          this.facing = my < 0 ? 'up' : 'down';
        }

        const canRun = input.run && levelState.energy > 5;
        this.isRunning = canRun;
        this.isMoving = true;
        this.state = canRun ? 'run' : 'walk';

        const speed = canRun ? this.runSpeed : this.walkSpeed;
        const nextPos = AH.Collision.moveWithCollision(
          this.x,
          this.y,
          mx * speed * dt,
          my * speed * dt,
          this.radius,
          levelState
        );

        const movedDist = Math.hypot(nextPos.x - this.x, nextPos.y - this.y);
        this.x = nextPos.x;
        this.y = nextPos.y;

        if (movedDist > 0.25) {
          audio.playFootstep(canRun);
          if (canRun && onEnergyUse) {
            onEnergyUse(levelState.sprintDrain * dt);
          }
          this.stepDustTimer += dt;
          if (this.stepDustTimer >= (canRun ? 0.14 : 0.28)) {
            this.stepDustTimer = 0;
            spawnParticle(
              this.x + (Math.random() - 0.5) * 8,
              this.y + 10,
              (Math.random() - 0.5) * 14,
              -10 - Math.random() * 10,
              0.38,
              '#c9b282',
              canRun ? 3.5 : 2.3
            );
          }
        }
      } else {
        this.isMoving = false;
        this.isRunning = false;
        this.state = 'idle';
      }
    }

    draw(ctx, discoveredArtifactColor = '#e2b857') {
      ctx.save();
      ctx.translate(this.x, this.y);

      if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 16) % 2 === 0) {
        ctx.globalAlpha = 0.5;
      }

      // Ground shadow
      ctx.fillStyle = 'rgba(15, 13, 10, 0.36)';
      ctx.beginPath();
      ctx.ellipse(0, 12, 12, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const stride = this.isMoving
        ? Math.sin(this.animTime * (this.isRunning ? 15 : 10))
        : 0;
      const bob = this.isMoving
        ? Math.abs(Math.sin(this.animTime * (this.isRunning ? 15 : 10))) * 2.2
        : Math.sin(this.animTime * 2.6) * 0.9;

      const digSquat = this.state === 'dig' ? Math.sin(this.animTime * 18) * 2.5 + 2 : 0;

      ctx.translate(0, -bob + digSquat);

      // Boots / legs
      ctx.fillStyle = '#3b281a';
      ctx.fillRect(-6, 5 + stride * 3.2, 5, 7);
      ctx.fillRect(1, 5 - stride * 3.2, 5, 7);

      // Khaki trousers
      ctx.fillStyle = '#8b7350';
      ctx.fillRect(-6.5, 0, 13, 6.5);

      // Explorer field tunic
      ctx.fillStyle = '#b99b6b';
      ctx.strokeStyle = '#3c2a1b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-8, -11, 16, 13, 3);
      ctx.fill();
      ctx.stroke();

      // Leather satchel strap
      ctx.strokeStyle = '#5a3a22';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-6, -10);
      ctx.lineTo(6, 1);
      ctx.stroke();

      // Arms
      const armSwing = this.state === 'dig'
        ? Math.sin(this.animTime * 18) * 5
        : this.state === 'discovery'
        ? -12
        : stride * 4;

      ctx.fillStyle = '#b99b6b';
      ctx.strokeStyle = '#3c2a1b';
      ctx.lineWidth = 1.2;
      // Left arm
      ctx.fillRect(-11, -9 + (this.state === 'discovery' ? -5 : armSwing * 0.6), 3.6, 8);
      ctx.strokeRect(-11, -9 + (this.state === 'discovery' ? -5 : armSwing * 0.6), 3.6, 8);
      // Right arm
      const rightArmY = this.state === 'interact' ? -12 : -9 - (this.state === 'discovery' ? 5 : armSwing * 0.6);
      ctx.fillRect(7.4, rightArmY, 3.6, 8);
      ctx.strokeRect(7.4, rightArmY, 3.6, 8);

      // Tool / Discovery prop
      if (this.state === 'dig') {
        ctx.save();
        ctx.translate(9, -2 + Math.sin(this.animTime * 18) * 3);
        ctx.rotate(0.45);
        ctx.strokeStyle = '#6d4c33';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(0, 9);
        ctx.stroke();
        ctx.fillStyle = '#9aa0a6';
        ctx.beginPath();
        ctx.moveTo(-3.5, 9);
        ctx.lineTo(3.5, 9);
        ctx.lineTo(0, 15);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (this.state === 'discovery') {
        ctx.fillStyle = discoveredArtifactColor;
        ctx.strokeStyle = '#493120';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, -30, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (this.state === 'collect') {
        ctx.fillStyle = '#efe2c4';
        ctx.strokeStyle = '#6d4c33';
        ctx.fillRect(7, -14, 7, 9);
        ctx.strokeRect(7, -14, 7, 9);
      }

      // Head
      ctx.fillStyle = '#e5be96';
      ctx.strokeStyle = '#3c2a1b';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, -16, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Eyes (subtle directional cue)
      if (this.facing !== 'up') {
        const eyeOffsetX = this.facing === 'left' ? -2 : this.facing === 'right' ? 2 : 0;
        ctx.fillStyle = '#241b13';
        ctx.fillRect(-2.5 + eyeOffsetX, -16.5, 1.5, 1.8);
        ctx.fillRect(1 + eyeOffsetX, -16.5, 1.5, 1.8);
      }

      // Wide-brim expedition hat
      ctx.fillStyle = '#6d4c33';
      ctx.strokeStyle = '#332013';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(0, -20.5, 10.5, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#7e583b';
      ctx.beginPath();
      ctx.roundRect(-6, -25.5, 12, 5.5, 2);
      ctx.fill();
      ctx.stroke();

      // Hat band
      ctx.fillStyle = '#c89d47';
      ctx.fillRect(-6, -21.8, 12, 1.8);

      ctx.restore();
    }
  }

  AH.Player = Player;
})(window.ArtifactHunting = window.ArtifactHunting || {});
