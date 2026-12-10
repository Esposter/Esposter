import { InvalidOperationError, Operation } from "@esposter/shared";

// Every record the manifest's records section holds, by its path under the parity folder, with the one
// `genshin:assets` subcommand that writes it. `references pack --kind record` packs a path only when a row names it, so
// A record with no writer is not packed by hand: it leaves the manifest, as the derived asset index, the placements and
// The gate walls did
export const RECORD_WRITERS: Record<string, string> = {
  "city-areas.json": "city-areas",
  "extracted/maps/gi_map.bin": "map",
};

// The subcommand that writes a record, refused for a path no row names
export const getRecordWriter = (recordPath: string): string => {
  const writer = Object.hasOwn(RECORD_WRITERS, recordPath) ? RECORD_WRITERS[recordPath] : undefined;
  if (writer === undefined)
    throw new InvalidOperationError(
      Operation.Read,
      recordPath,
      "has no row in the record table, so no command writes it and it cannot be packed",
    );
  return writer;
};
