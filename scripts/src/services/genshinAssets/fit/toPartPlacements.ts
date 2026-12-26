import type { HullPlacement } from "#src/models/genshinAssets/fit/HullPlacement";
import type { ScenePart } from "#src/models/genshinAssets/fit/ScenePart";
import type { Except } from "type-fest";

import { toHullPlacements } from "#src/services/genshinAssets/fit/toHullPlacements";

// The places of the parts a fit holds, each by its part's name, as a lofts record writes them: a part whose every piece
// Is trim is not held, so its places are left out with it
export const toPartPlacements = (
  parts: readonly ScenePart[],
  fittedParts: Readonly<Record<string, unknown>>,
): ({ mesh: string } & Except<HullPlacement, "hull">)[] =>
  toHullPlacements(
    parts.map(({ part, ...placement }) => ({ ...placement, mesh: part })),
    (part) => part in fittedParts,
  ).map(({ hull, ...place }) => ({ ...place, mesh: hull }));
