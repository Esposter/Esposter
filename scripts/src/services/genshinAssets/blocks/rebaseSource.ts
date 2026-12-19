import { BLOCKS_DIRECTORY_NAME, SOURCE_PREFIX } from "#src/services/genshinAssets/blocks/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";

// What follows a root in a source, as the file escapes it: AnimeStudio writes the platform's own separator, a
// Backslash on Windows
const ROOT_SEPARATORS = ["/", String.raw`\\`];
// Replace the shard root with the path from the merged map to the installed blocks. A source outside the shard would
// Index as another block, so refuse it. Use forward slashes so a map written on Windows can be read on other hosts
export const rebaseSource = (line: string, from: string, root: string): string => {
  const start = line.indexOf(SOURCE_PREFIX) + SOURCE_PREFIX.length;
  const end = start + from.length;
  if (!line.startsWith(from, start) || !ROOT_SEPARATORS.some((separator) => line.startsWith(separator, end)))
    throw new InvalidOperationError(Operation.Read, root, `holds a source outside it: ${line.trim()}`);
  return `${line.slice(0, start)}${BLOCKS_DIRECTORY_NAME}${line.slice(end).replaceAll(String.raw`\\`, "/")}`;
};
