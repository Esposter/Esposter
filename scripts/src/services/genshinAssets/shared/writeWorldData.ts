import { GENSHIN_ASSETS_PRODUCER_PATHS } from "#src/services/genshinAssets/shared/constants";
import { writeStampedFiles } from "#src/services/provenance/writeStampedFiles";
import { WORLD_DATA_DIRECTORY } from "#src/services/shared/constants";
import { writeJsonFile } from "#src/services/shared/writeJsonFile";
import { join } from "node:path";

// One fitted data file of the world package's, as formatted JSON with its sidecar stamp beside it, returning its path.
// A dry run writes nothing and returns the path it would have written. A record's command names the record, since more
// Than one fit can write the same record. A Windows caller's path separators are written as "/", so the same record is
// Named the same by every machine's run
export const writeWorldData = async (
  relativePath: string,
  data: unknown,
  { isDryRun = false }: { isDryRun?: boolean } = {},
): Promise<string> => {
  const path = join(WORLD_DATA_DIRECTORY, relativePath);
  if (!isDryRun)
    await writeStampedFiles(
      [path],
      { command: `record ${relativePath.replaceAll("\\", "/")}`, producerPaths: GENSHIN_ASSETS_PRODUCER_PATHS },
      () => {
        writeJsonFile(path, data);
      },
    );
  return path;
};
