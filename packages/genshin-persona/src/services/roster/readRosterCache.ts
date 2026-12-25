import type { Character } from "#src/models/Character";

import { getRosterCachePath } from "#src/services/roster/getRosterCachePath";
import { readStateFile } from "#src/services/state/readStateFile";

export const readRosterCache = (version: string, language: string): Character[] | undefined => {
  const cachePath = getRosterCachePath(version, language);
  // The file is the plugin's own, written from the roster it is read back into, and holds no date
  const cache = readStateFile(cachePath);
  /* oxlint-disable-next-line no-restricted-properties -- runtime: an installed plugin carries no `@esposter/shared`,
     so `jsonDateParse` is not there to call */
  if (cache) return JSON.parse(cache);
  else return undefined;
};
