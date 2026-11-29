import type { FleetRefLine } from "#src/models/fleet/FleetRefLine";

import { readFleetRefLines } from "#src/services/fleet/readFleetRefLines";

// The refs of one family, read fresh and parsed, by entry id. A ref whose message the parse refuses is left out
export const readFleetRefMap = <T>(
  remotePrefix: string,
  localPrefix: string,
  parse: (line: FleetRefLine) => T | undefined,
): Map<string, T> =>
  new Map(
    readFleetRefLines(remotePrefix, localPrefix).flatMap((line) => {
      const value = parse(line);
      return value === undefined ? [] : [[line.id, value] as const];
    }),
  );
