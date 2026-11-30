import type { GroundPieceSquare } from "#src/models/world/GroundPieceSquare";

import { getBoundsSquare } from "#src/services/world/getBoundsSquare";

// The square a joined group is fitted over: the bounding box of its squares, centred on the box and as wide as its
// Longer side
export const getJoinedGroundSquare = (squares: readonly GroundPieceSquare[]): GroundPieceSquare => {
  const minX = Math.min(...squares.map(({ centre, half }) => centre.x - half));
  const maxX = Math.max(...squares.map(({ centre, half }) => centre.x + half));
  const minZ = Math.min(...squares.map(({ centre, half }) => centre.z - half));
  const maxZ = Math.max(...squares.map(({ centre, half }) => centre.z + half));
  return getBoundsSquare({ maxX, maxZ, minX, minZ });
};
