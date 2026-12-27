import type { GameDataBuild } from "#src/models/shared/GameDataBuild";

import { readPublishedGameData } from "#src/services/gameData/readPublishedGameData";

// A record a fit reads another fit's output from: as one before it in the same run fitted it, or as published where the
// Run fits none
export const readRunRecord = async <TRecord>(
  key: string,
  fittedObjects: Readonly<GameDataBuild["objects"]> | undefined,
): Promise<TRecord> =>
  /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: a build's records are unknown by key, and
     the caller names the one the key's own fit returns */
  (fittedObjects?.[key] as TRecord | undefined) ?? (await readPublishedGameData<TRecord>(key));
