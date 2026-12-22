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
  const { bends, cells, data, texture } = trail;
  const centreCellX = computeGrassTrailCell(position.x, GRASS_TRAIL_TEXEL_SIZE);
  const centreCellZ = computeGrassTrailCell(position.y, GRASS_TRAIL_TEXEL_SIZE);
  const centreX = (centreCellX + 0.5) * GRASS_TRAIL_TEXEL_SIZE;
  const centreZ = (centreCellZ + 0.5) * GRASS_TRAIL_TEXEL_SIZE;
  const speed = Math.hypot(velocity.x, velocity.y);
  const hasMoved = trail.center.value.x !== centreX || trail.center.value.y !== centreZ;
  if (!hasMoved && !trail.hasBends && speed === 0) return;
  if (trail.hasBends) {
    const decay = Math.exp(-delta / GRASS_TRAIL_FADE_SECONDS);
    for (let index = 0; index < bends.length; index++) bends[index] = takeOne(bends, index) * decay;
  }
  // The square covers new cells only on the frame its centre moves
  if (hasMoved) {
    trail.center.value.set(centreX, centreZ);
    const firstCellOffset = -GRASS_TRAIL_TEXELS / 2;
    for (let row = 0; row < GRASS_TRAIL_TEXELS; row++)
      for (let column = 0; column < GRASS_TRAIL_TEXELS; column++) {
        const cellX = centreCellX + firstCellOffset + column;
        const cellZ = centreCellZ + firstCellOffset + row;
        const texelIndex = computeGrassTrailTexelIndex(cellX, cellZ);
        if (cells[texelIndex * 2] === cellX && cells[texelIndex * 2 + 1] === cellZ) continue;
        cells[texelIndex * 2] = cellX;
        cells[texelIndex * 2 + 1] = cellZ;
        bends[texelIndex * 2] = 0;
        bends[texelIndex * 2 + 1] = 0;
      }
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
        const texelIndex = computeGrassTrailTexelIndex(cellX, cellZ);
        bends[texelIndex * 2] = velocity.x / speed;
        bends[texelIndex * 2 + 1] = velocity.y / speed;
      }
  }
  // The texture is uploaded only where a byte moved, so a trail that has settled costs no upload a frame
  let isEncodedChanged = false;
  let hasBends = false;
  for (let index = 0; index < bends.length; index++) {
    const value = Math.round(takeOne(bends, index) * MAX_BEND);
    if (value !== 0) hasBends = true;
    if (data[index] === value) continue;
    data[index] = value;
    isEncodedChanged = true;
  }
  if (!hasBends && trail.hasBends) bends.fill(0);
  trail.hasBends = hasBends;
  if (isEncodedChanged) texture.needsUpdate = true;
};
