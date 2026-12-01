import type { TerrainPiece } from "#src/models/world/TerrainPiece";

import { getTerrainBlendShare } from "#src/services/world/getTerrainBlendShare";
import { getTerrainPieceBounds } from "#src/services/world/getTerrainPieceBounds";
import { getTerrainPieceSignedDistance } from "#src/services/world/getTerrainPieceSignedDistance";
import { getTerrainSeamShare } from "#src/services/world/getTerrainSeamShare";
import { takeOne } from "@esposter/shared";
import { fileByCell } from "genshin-engine/terrainWorker";

// The height of a region's pieces laid over a base. Inside a piece's domain the ground is that piece's surface alone,
// And where no piece stands it is the base's. A piece's share is set by `getTerrainBlendShare`: an outer edge no other
// Piece reaches holds the piece's own surface to its outline and blends outward into the base, while a seam's band is
// Centred on the seam and mixes each piece's surface in. The base takes what the shares leave, so the ground is
// Continuous wherever an outline falls. The pieces are filed in the cells their bands reach, so a point reads only the
// Few near it
export const createTerrainPiecesHeight = (
  getBaseHeight: (x: number, z: number) => number,
  pieces: readonly TerrainPiece[],
  blendWidth: number,
): ((x: number, z: number) => number) => {
  const getPieces = fileByCell(pieces, ({ domain }) => getTerrainPieceBounds(domain, blendWidth));
  // A point reads each piece in its cell at most once, so one slot per piece holds every read a sample makes
  const signedDistances = new Float64Array(pieces.length);
  const seamShares = new Float64Array(pieces.length);
  return (x, z) => {
    // Each piece's distance is read once here, and the seam shares are totalled first
    // Then each piece's own is removed from the total, leaving its neighbours' shares
    const cellPieces = getPieces(x, z);
    let seamShareTotal = 0;
    let index = 0;
    for (const piece of cellPieces) {
      const signedDistance = getTerrainPieceSignedDistance(piece.domain, x, z);
      const seamShare = getTerrainSeamShare(signedDistance, blendWidth);
      signedDistances[index] = signedDistance;
      seamShares[index] = seamShare;
      seamShareTotal += seamShare;
      index++;
    }
    let share = 0;
    let weighted = 0;
    index = 0;
    for (const piece of cellPieces) {
      const neighbourShare = Math.min(Math.max(seamShareTotal - takeOne(seamShares, index), 0), 1);
      const pieceShare = getTerrainBlendShare(takeOne(signedDistances, index), blendWidth, neighbourShare);
      index++;
      if (pieceShare === 0) continue;
      share += pieceShare;
      weighted += pieceShare * piece.getHeight(x, z);
    }
    if (share === 0) return getBaseHeight(x, z);
    if (share >= 1) return weighted / share;
    return weighted + (1 - share) * getBaseHeight(x, z);
  };
};
