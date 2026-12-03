/* ==========================================================================
   collision.js — Tile, Prop, Door, and Hazard Collision Detection
   ========================================================================== */
(function (AH) {
  'use strict';

  const TILE_SIZE = 40;
  const GRID_COLS = 32;
  const GRID_ROWS = 18;
  const WORLD_WIDTH = GRID_COLS * TILE_SIZE;   // 1280
  const WORLD_HEIGHT = GRID_ROWS * TILE_SIZE; // 720

  // Tile type constants
  const TILES = {
    GRASS: 0,
    PATH: 1,
    STONE_FLOOR: 2,
    WALL: 3,
    TREE: 4,
    PILLAR: 5,
    WATER: 6,
    SAND: 7,
    CHASM: 8,
    BRIDGE: 9,
    BUSH: 10,
    DRAINED_BED: 11,
    SECRET_FLOOR: 12
  };

  function isTileSolid(tileCode) {
    return (
      tileCode === TILES.WALL ||
      tileCode === TILES.TREE ||
      tileCode === TILES.PILLAR ||
      tileCode === TILES.WATER ||
      tileCode === TILES.CHASM ||
      tileCode === TILES.BUSH
    );
  }

  function circleIntersectsRect(cx, cy, r, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < r * r;
  }

  function distance(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.hypot(dx, dy);
  }

  function tileCenter(col, row) {
    return {
      x: col * TILE_SIZE + TILE_SIZE * 0.5,
      y: row * TILE_SIZE + TILE_SIZE * 0.5
    };
  }

  function pointToTile(x, y) {
    return {
      col: Math.max(0, Math.min(GRID_COLS - 1, Math.floor(x / TILE_SIZE))),
      row: Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(y / TILE_SIZE)))
    };
  }

  function collidesAt(cx, cy, radius, levelState) {
    // World boundary clamp
    if (
      cx - radius < 0 ||
      cx + radius > WORLD_WIDTH ||
      cy - radius < 0 ||
      cy + radius > WORLD_HEIGHT
    ) {
      return true;
    }

    const minCol = Math.max(0, Math.floor((cx - radius) / TILE_SIZE));
    const maxCol = Math.min(GRID_COLS - 1, Math.floor((cx + radius) / TILE_SIZE));
    const minRow = Math.max(0, Math.floor((cy - radius) / TILE_SIZE));
    const maxRow = Math.min(GRID_ROWS - 1, Math.floor((cy + radius) / TILE_SIZE));

    for (let r = minRow; r <= maxRow; r++) {
      for (let c = minCol; c <= maxCol; c++) {
        const tile = levelState.grid[r][c];
        if (isTileSolid(tile)) {
          const rx = c * TILE_SIZE;
          const ry = r * TILE_SIZE;
          if (circleIntersectsRect(cx, cy, radius, rx, ry, TILE_SIZE, TILE_SIZE)) {
            return true;
          }
        }
      }
    }

    // Closed doors
    if (levelState.doors) {
      for (const door of levelState.doors) {
        if (!door.open) {
          const rx = door.col * TILE_SIZE;
          const ry = door.row * TILE_SIZE;
          if (circleIntersectsRect(cx, cy, radius, rx, ry, TILE_SIZE, TILE_SIZE)) {
            return true;
          }
        }
      }
    }

    // Solid landmarks (statues, altars, braziers)
    if (levelState.landmarks) {
      for (const lm of levelState.landmarks) {
        if (lm.solid) {
          const rx = lm.col * TILE_SIZE + 4;
          const ry = lm.row * TILE_SIZE + 4;
          if (circleIntersectsRect(cx, cy, radius, rx, ry, TILE_SIZE - 8, TILE_SIZE - 8)) {
            return true;
          }
        }
      }
    }

    // Pushable stone blocks
    if (levelState.blocks) {
      for (const blk of levelState.blocks) {
        const rx = blk.col * TILE_SIZE + 3;
        const ry = blk.row * TILE_SIZE + 3;
        if (circleIntersectsRect(cx, cy, radius, rx, ry, TILE_SIZE - 6, TILE_SIZE - 6)) {
          return true;
        }
      }
    }

    return false;
  }

  function moveWithCollision(x, y, dx, dy, radius, levelState) {
    let nx = x;
    let ny = y;

    if (dx !== 0) {
      if (!collidesAt(nx + dx, ny, radius, levelState)) {
        nx += dx;
      } else {
        // Gentle corner slide assist
        const step = Math.sign(dx) * Math.min(Math.abs(dx), 2);
        if (!collidesAt(nx + step, ny + 4, radius, levelState)) {
          nx += step;
          ny += 1.2;
        } else if (!collidesAt(nx + step, ny - 4, radius, levelState)) {
          nx += step;
          ny -= 1.2;
        }
      }
    }

    if (dy !== 0) {
      if (!collidesAt(nx, ny + dy, radius, levelState)) {
        ny += dy;
      } else {
        const step = Math.sign(dy) * Math.min(Math.abs(dy), 2);
        if (!collidesAt(nx + 4, ny + step, radius, levelState)) {
          ny += step;
          nx += 1.2;
        } else if (!collidesAt(nx - 4, ny + step, radius, levelState)) {
          ny += step;
          nx -= 1.2;
        }
      }
    }

    return { x: nx, y: ny };
  }

  function canBlockOccupy(col, row, levelState, ignoreBlockId) {
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return false;
    const tile = levelState.grid[row][col];
    if (isTileSolid(tile)) return false;
    if (levelState.doors && levelState.doors.some((d) => !d.open && d.col === col && d.row === row)) {
      return false;
    }
    if (levelState.landmarks && levelState.landmarks.some((l) => l.solid && l.col === col && l.row === row)) {
      return false;
    }
    if (levelState.blocks && levelState.blocks.some((b) => b.id !== ignoreBlockId && b.col === col && b.row === row)) {
      return false;
    }
    return true;
  }

  AH.Collision = {
    TILE_SIZE,
    GRID_COLS,
    GRID_ROWS,
    WORLD_WIDTH,
    WORLD_HEIGHT,
    TILES,
    isTileSolid,
    circleIntersectsRect,
    distance,
    tileCenter,
    pointToTile,
    collidesAt,
    moveWithCollision,
    canBlockOccupy
  };
})(window.ArtifactHunting = window.ArtifactHunting || {});
