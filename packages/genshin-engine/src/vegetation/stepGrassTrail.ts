import type { GrassTrail } from "#src/models/vegetation/GrassTrail";
import type { Vector2 } from "three";

import { takeOne } from "#src/services/shared/takeOne";
import { computeGrassTrailCell } from "#src/vegetation/computeGrassTrailCell";
import { computeGrassTrailTexelIndex } from "#src/vegetation/computeGrassTrailTexelIndex";
import {
  GRASS_TRAIL_FADE_SECONDS,
  GRASS_TRAIL_STAMP_RADIUS,
  GRASS_TRAIL_TEXEL_SIZE,
  GRASS_TRAIL_TEXELS,
} from "#src/vegetation/constants";

// The GPU samples signed normalized bytes in [-1, 1], including an exact zero.
const MAX_BEND = 127;
// Advances the trail by a frame: every bend fades, the texels the square has moved off are cleared for the cells it
// Now covers, the character's footing is stamped with its direction of travel when it moves, and the texture takes the
// Result. The square is centred on the character's cell, so the cells that enter it are the ones it has left behind
export const stepGrassTrail = (trail: GrassTrail, position: Vector2, velocity: Vector2, delta: number): void => {
  const { activeOffsets, bends, cells, data, texture } = trail;
  const centreCellX = computeGrassTrailCell(position.x, GRASS_TRAIL_TEXEL_SIZE);
  const centreCellZ = computeGrassTrailCell(position.y, GRASS_TRAIL_TEXEL_SIZE);
  const centreX = (centreCellX + 0.5) * GRASS_TRAIL_TEXEL_SIZE;
  const centreZ = (centreCellZ + 0.5) * GRASS_TRAIL_TEXEL_SIZE;
  trail.center.value.set(centreX, centreZ);
  if (activeOffsets.length === 0 && velocity.x === 0 && velocity.y === 0) return;
  const speed = Math.hypot(velocity.x, velocity.y);
  const decay = Math.exp(-delta / GRASS_TRAIL_FADE_SECONDS);
  for (const offset of activeOffsets) {
    bends[offset] = takeOne(bends, offset) * decay;
    bends[offset + 1] = takeOne(bends, offset + 1) * decay;
  }
  if (speed > 0) {
    const stampCellRadius = Math.ceil(GRASS_TRAIL_STAMP_RADIUS / GRASS_TRAIL_TEXEL_SIZE);
    for (let offsetZ = -stampCellRadius; offsetZ <= stampCellRadius; offsetZ++)
      for (let offsetX = -stampCellRadius; offsetX <= stampCellRadius; offsetX++) {
        const cellX = centreCellX + offsetX;
        const cellZ = centreCellZ + offsetZ;
        const distance = Math.hypot(
          (cellX + 0.5) * GRASS_TRAIL_TEXEL_SIZE - position.x,
          (cellZ + 0.5) * GRASS_TRAIL_TEXEL_SIZE - position.y,
        );
        if (distance > GRASS_TRAIL_STAMP_RADIUS) continue;
        const offset = computeGrassTrailTexelIndex(cellX, cellZ) * 2;
        // The previous bytes tell us which texels are already tracked. Each stamp visits a texel at most once.
        if (data[offset] === 0 && data[offset + 1] === 0) activeOffsets.push(offset);
        cells[offset] = cellX;
        cells[offset + 1] = cellZ;
        bends[offset] = velocity.x / speed;
        bends[offset + 1] = velocity.y / speed;
      }
  }
  // Compact the list in place as bends fade below a byte or leave the moving square.
  const firstX = centreCellX - GRASS_TRAIL_TEXELS / 2;
  const firstZ = centreCellZ - GRASS_TRAIL_TEXELS / 2;
  let remaining = 0;
  let isEncodedChanged = false;
  for (const offset of activeOffsets) {
    const x = takeOne(cells, offset) - firstX;
    const z = takeOne(cells, offset + 1) - firstZ;
    const inside = x >= 0 && x < GRASS_TRAIL_TEXELS && z >= 0 && z < GRASS_TRAIL_TEXELS;
    const bendX = inside ? Math.round(takeOne(bends, offset) * MAX_BEND) : 0;
    const bendZ = inside ? Math.round(takeOne(bends, offset + 1) * MAX_BEND) : 0;
    if (bendX === 0 && bendZ === 0) {
      bends[offset] = 0;
      bends[offset + 1] = 0;
    } else {
      activeOffsets[remaining] = offset;
      remaining++;
    }
    if (data[offset] === bendX && data[offset + 1] === bendZ) continue;
    data[offset] = bendX;
    data[offset + 1] = bendZ;
    isEncodedChanged = true;
  }
  activeOffsets.length = remaining;
  if (isEncodedChanged) texture.needsUpdate = true;
};
