import type { ChestKind } from "#src/models/chest/ChestKind";
import type { ChestPlace } from "#src/models/chest/ChestPlace";
import type { GroundPoint } from "genshin-engine";

// A chest of the puzzle's kind for each spawning piece: its id is the piece's id under the prefix, and it stands at the
// Ground point the piece names
export const createChestPlaces = (
  kind: ChestKind,
  idPrefix: string,
  pieces: readonly { id: string; position: GroundPoint }[],
): ChestPlace[] => pieces.map(({ id, position }) => ({ id: `${idPrefix}${id}`, kind, position }));
