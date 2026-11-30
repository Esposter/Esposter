import type { GroundPieceSquare } from "#src/models/world/GroundPieceSquare";
import type { GroundPoint } from "genshin-engine";

import { getBoundsSquare } from "#src/services/world/getBoundsSquare";
import { getTerrainPieceBounds } from "#src/services/world/getTerrainPieceBounds";

// The square a piece of an area is fitted over: its outline's bounding box round the box's centre, as wide as the box's
// Longer side
export const getGroundPieceSquare = (outline: readonly GroundPoint[]): GroundPieceSquare =>
  getBoundsSquare(getTerrainPieceBounds({ outline }, 0));
