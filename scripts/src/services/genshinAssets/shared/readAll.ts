import { reviveSourcePathId } from "#src/services/genshinAssets/shared/reviveSourcePathId";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { settleAll } from "@esposter/shared";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

// The files read at once, so a directory of more files than a process may open descriptors for is read in waves
const FILE_READ_CONCURRENCY = 8;

// Every dump of one type in one file of a block, which holds none of a type it has no object of
export const readAll = async <T>(directory: string): Promise<T[]> => {
  if (!existsSync(directory)) return [];
  const names = await readdir(directory);
  return settleAll(
    names.map(
      (name) => async () => parseMachineJson<T>(await readFile(join(directory, name), "utf8"), reviveSourcePathId),
    ),
    FILE_READ_CONCURRENCY,
  );
};
