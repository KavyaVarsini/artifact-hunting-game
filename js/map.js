/* ==========================================================================
   map.js — Parchment Map Interpretation Renderer
   ========================================================================== */
(function (AH) {
  'use strict';

  class MapRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
    }

    getSectorRect(sector, w, h) {
      // Sectors map cleanly to normalized rectangles on the parchment
      switch (sector) {
        case 'left':
          return { x: 24, y: 24, w: (w - 48) * 0.5, h: h - 48 };
        case 'right':
          return { x: 24 + (w - 48) * 0.5, y: 24, w: (w - 48) * 0.5, h: h - 48 };
        case 'west-third':
          return { x: 24, y: 24, w: (w - 48) / 3, h: h - 48 };
        case 'mid-third':
          return { x: 24 + (w - 48) / 3, y: 24, w: (w - 48) / 3, h: h - 48 };
        case 'east-third':
          return { x: 24 + ((w - 48) * 2) / 3, y: 24, w: (w - 48) / 3, h: h - 48 };
        case 'nw':
          return { x: 24, y: 24, w: (w - 48) * 0.5, h: (h - 48) * 0.5 };
        case 'ne':
          return { x: 24 + (w - 48) * 0.5, y: 24, w: (w - 48) * 0.5, h: (h - 48) * 0.5 };
        case 'sw':
          return { x: 24, y: 24 + (h - 48) * 0.5, w: (w - 48) * 0.5, h: (h - 48) * 0.5 };
        case 'se':
          return { x: 24 + (w - 48) * 0.5, y: 24 + (h - 48) * 0.5, w: (w - 48) * 0.5, h: (h - 48) * 0.5 };
        case 'center-seal':
          return {
            x: w * 0.5 - 115,
            y: h * 0.5 - 82,
            w: 230,
            h: 164
          };
        default:
          return { x: 24, y: 24, w: w - 48, h: h - 48 };
      }
    }

    worldToMap(col, row, w, h) {
      const padX = 24;
      const padY = 24;
      const innerW = w - padX * 2;
      const innerH = h - padY * 2;
      return {
        x: padX + ((col + 0.5) / AH.Collision.GRID_COLS) * innerW,
        y: padY + ((row + 0.5) / AH.Collision.GRID_ROWS) * innerH
      };
    }

    render(levelState, fragmentManager, player) {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;

      // Parchment base
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.7);
      grad.addColorStop(0, '#f3e7ca');
      grad.addColorStop(1, '#d8c294');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle parchment grain
      ctx.fillStyle = 'rgba(109, 76, 51, 0.045)';
      for (let i = 0; i < 160; i++) {
        const px = ((i * 97) % w);
        const py = ((i * 53) % h);
        ctx.fillRect(px, py, 2, 2);
      }

      // Outer cartographic frame
      ctx.strokeStyle = '#5c4028';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.strokeStyle = 'rgba(92, 64, 40, 0.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(20, 20, w - 40, h - 40);

      const fragments = fragmentManager.getAll();

      // First draw uncollected placeholders
      for (const frag of fragments) {
        if (!frag.collected) {
          const rect = this.getSectorRect(frag.sector, w, h);
          ctx.save();
          ctx.fillStyle = 'rgba(166, 138, 94, 0.34)';
          ctx.fillRect(rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4);
          ctx.strokeStyle = 'rgba(92, 64, 40, 0.55)';
          ctx.setLineDash([6, 5]);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(rect.x + 4, rect.y + 4, rect.w - 8, rect.h - 8);
          ctx.setLineDash([]);

          ctx.fillStyle = '#6d543c';
          ctx.font = 'italic 13px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Missing Fragment ${frag.roman || frag.index + 1}`, rect.x + rect.w * 0.5, rect.y + rect.h * 0.5 - 6);
          ctx.font = '11px "Trebuchet MS", sans-serif';
          ctx.fillText('Search the ruins to restore this chart', rect.x + rect.w * 0.5, rect.y + rect.h * 0.5 + 14);
          ctx.restore();
        }
      }

      // Draw collected fragments clipped cleanly to their sectors
      for (const frag of fragments) {
        if (!frag.collected) continue;
        const rect = this.getSectorRect(frag.sector, w, h);

        ctx.save();
        ctx.beginPath();
        ctx.rect(rect.x, rect.y, rect.w, rect.h);
        ctx.clip();

        // Restored parchment tint
        ctx.fillStyle = 'rgba(246, 236, 210, 0.65)';
        ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

        // Survey grid (every 2 tiles = 2 paces)
        ctx.strokeStyle = 'rgba(109, 76, 51, 0.14)';
        ctx.lineWidth = 1;
        const cellW = (w - 48) / (AH.Collision.GRID_COLS / 2);
        const cellH = (h - 48) / (AH.Collision.GRID_ROWS / 2);
        for (let gx = 24; gx <= w - 24; gx += cellW) {
          ctx.beginPath();
          ctx.moveTo(gx, 24);
          ctx.lineTo(gx, h - 24);
          ctx.stroke();
        }
        for (let gy = 24; gy <= h - 24; gy += cellH) {
          ctx.beginPath();
          ctx.moveTo(24, gy);
          ctx.lineTo(w - 24, gy);
          ctx.stroke();
        }

        // Draw structural terrain contours matching the real level grid inside this sector
        this.drawTerrainSketch(ctx, levelState, w, h);

        // Draw fragment landmarks
        if (frag.landmarks) {
          for (const lm of frag.landmarks) {
            const p = this.worldToMap(lm.col, lm.row, w, h);
            this.drawLandmarkIcon(ctx, p.x, p.y, lm.symbol, lm.label);
          }
        }

        // Draw survey bearing clues (dotted arrow & pace annotation)
        if (frag.bearings) {
          for (const b of frag.bearings) {
            const from = this.worldToMap(b.fromCol, b.fromRow, w, h);
            const to = this.worldToMap(b.toCol, b.toRow, w, h);
            this.drawBearingLine(ctx, from.x, from.y, to.x, to.y, b.note);
          }
        }

        ctx.restore();

        // Torn seam border around restored fragment
        ctx.save();
        ctx.strokeStyle = '#7b5836';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2);
        ctx.restore();
      }

      // Compass Rose (bottom-left inside border)
      this.drawCompassRose(ctx, 64, h - 62);

      // Scale Bar (bottom-right)
      this.drawScaleBar(ctx, w - 154, h - 42, ((w - 48) / AH.Collision.GRID_COLS) * 2);

      // Explorer current location pin (always visible on chart for navigation)
      const pPos = this.worldToMap(
        player.x / AH.Collision.TILE_SIZE - 0.5,
        player.y / AH.Collision.TILE_SIZE - 0.5,
        w,
        h
      );
      ctx.save();
      ctx.fillStyle = 'rgba(36, 27, 19, 0.3)';
      ctx.beginPath();
      ctx.arc(pPos.x + 1.5, pPos.y + 2.5, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#8f3427';
      ctx.strokeStyle = '#f6ecd3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pPos.x, pPos.y, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#241b13';
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('YOU', pPos.x, pPos.y - 10);
      ctx.restore();
    }

    drawTerrainSketch(ctx, levelState, w, h) {
      const T = AH.Collision.TILES;
      const cellW = (w - 48) / AH.Collision.GRID_COLS;
      const cellH = (h - 48) / AH.Collision.GRID_ROWS;

      for (let r = 0; r < AH.Collision.GRID_ROWS; r++) {
        for (let c = 0; c < AH.Collision.GRID_COLS; c++) {
          const tile = levelState.grid[r][c];
          const tx = 24 + c * cellW;
          const ty = 24 + r * cellH;

          if (tile === T.WALL || tile === T.PILLAR) {
            ctx.fillStyle = 'rgba(73, 49, 32, 0.35)';
            ctx.fillRect(tx, ty, cellW, cellH);
          } else if (tile === T.WATER) {
            ctx.fillStyle = 'rgba(54, 110, 128, 0.28)';
            ctx.fillRect(tx, ty, cellW, cellH);
          } else if (tile === T.CHASM) {
            ctx.fillStyle = 'rgba(35, 30, 26, 0.42)';
            ctx.fillRect(tx, ty, cellW, cellH);
          } else if (tile === T.BRIDGE) {
            ctx.fillStyle = 'rgba(154, 108, 61, 0.45)';
            ctx.fillRect(tx, ty, cellW, cellH);
          } else if (tile === T.PATH || tile === T.STONE_FLOOR || tile === T.SECRET_FLOOR) {
            ctx.fillStyle = 'rgba(201, 178, 130, 0.28)';
            ctx.fillRect(tx, ty, cellW, cellH);
          } else if (tile === T.TREE) {
            ctx.fillStyle = 'rgba(74, 88, 56, 0.28)';
            ctx.beginPath();
            ctx.arc(tx + cellW * 0.5, ty + cellH * 0.5, cellW * 0.36, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    drawLandmarkIcon(ctx, x, y, symbol, label) {
      ctx.save();
      ctx.translate(x, y);

      // Emblem circle
      ctx.fillStyle = '#efe2c4';
      ctx.strokeStyle = '#3c2a1b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#5e6e48';
      if (symbol === 'statue' || symbol === 'altar') {
        ctx.fillStyle = '#8e6722';
        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.lineTo(5, 4);
        ctx.lineTo(-5, 4);
        ctx.closePath();
        ctx.fill();
      } else if (symbol === 'tree') {
        ctx.beginPath();
        ctx.arc(0, -1, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (symbol === 'well' || symbol === 'rotunda') {
        ctx.strokeStyle = '#3c2a1b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
        ctx.stroke();
      } else if (symbol === 'brazier' || symbol === 'sun') {
        ctx.fillStyle = '#8f3427';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-3.5, -3.5, 7, 7);
      }

      if (label) {
        ctx.font = 'bold 10px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#241b13';
        ctx.fillText(label, 0, 19);
      }
      ctx.restore();
    }

    drawBearingLine(ctx, x1, y1, x2, y2, note) {
      ctx.save();
      ctx.strokeStyle = '#8f3427';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Arrowhead near target end
      const angle = Math.atan2(y2 - y1, x2 - x1);
      ctx.fillStyle = '#8f3427';
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 8 * Math.cos(angle - 0.45), y2 - 8 * Math.sin(angle - 0.45));
      ctx.lineTo(x2 - 8 * Math.cos(angle + 0.45), y2 - 8 * Math.sin(angle + 0.45));
      ctx.closePath();
      ctx.fill();

      if (note) {
        const mx = (x1 + x2) * 0.5;
        const my = (y1 + y2) * 0.5 - 6;
        ctx.font = 'italic 10px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#493120';
        ctx.fillText(note, mx, my);
      }
      ctx.restore();
    }

    drawCompassRose(ctx, cx, cy) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = 'rgba(239, 226, 196, 0.88)';
      ctx.strokeStyle = '#493120';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // North spike
      ctx.fillStyle = '#8f3427';
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(4.5, 0);
      ctx.lineTo(-4.5, 0);
      ctx.closePath();
      ctx.fill();

      // South spike
      ctx.fillStyle = '#493120';
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.lineTo(4.5, 0);
      ctx.lineTo(-4.5, 0);
      ctx.closePath();
      ctx.fill();

      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#241b13';
      ctx.fillText('N', 0, -27);
      ctx.fillText('S', 0, 34);
      ctx.fillText('W', -31, 3);
      ctx.fillText('E', 31, 3);
      ctx.restore();
    }

    drawScaleBar(ctx, x, y, twoPacePixels) {
      ctx.save();
      ctx.fillStyle = 'rgba(239, 226, 196, 0.85)';
      ctx.strokeStyle = '#493120';
      ctx.lineWidth = 1.2;
      ctx.fillRect(x - 10, y - 18, 126, 30);
      ctx.strokeRect(x - 10, y - 18, 126, 30);

      ctx.strokeStyle = '#241b13';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + twoPacePixels, y);
      ctx.moveTo(x, y - 4);
      ctx.lineTo(x, y + 4);
      ctx.moveTo(x + twoPacePixels, y - 4);
      ctx.lineTo(x + twoPacePixels, y + 4);
      ctx.stroke();

      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#241b13';
      ctx.textAlign = 'left';
      ctx.fillText('2 paces (2 tiles)', x, y - 7);
      ctx.restore();
    }
  }

  AH.MapRenderer = MapRenderer;
})(window.ArtifactHunting = window.ArtifactHunting || {});
