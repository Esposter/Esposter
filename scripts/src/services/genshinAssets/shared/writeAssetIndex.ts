import { SOURCE_PREFIX } from "#src/services/genshinAssets/blocks/constants";
import { parseValue } from "#src/services/genshinAssets/blocks/parseValue";
import { readFileLines } from "#src/services/genshinAssets/blocks/readFileLines";
import {
  ASSET_INDEX_PATH,
  ASSET_MAP_PATH,
  INSTALLED_BLOCKS_DIRECTORY,
} from "#src/services/genshinAssets/shared/constants";
import { once } from "node:events";
import { createWriteStream } from "node:fs";
import { dirname, relative, resolve } from "node:path";

const NAME_PREFIX = '"Name": "';
const OFFSET_PREFIX = '"Offset": ';
const PATH_ID_PREFIX = '"PathID": ';
const TYPE_PREFIX = '"Type": "';
// The asset map's name, type, block, path ID and file offset of every entry, one tab-separated line each, read a line
// At A time since the map is too large to parse whole. A block is written relative to the blocks folder, so an export
// Can open it, a path ID as its source text, since 64 bits are past what a number holds exactly, and the offset of the
// Serialized file holding the asset in its block, the entry's last field, by which the CAB map names that file
export const writeAssetIndex = async (
  mapPath = ASSET_MAP_PATH,
  indexPath = ASSET_INDEX_PATH,
  blocksDirectory = INSTALLED_BLOCKS_DIRECTORY,
): Promise<number> => {
  const lines = readFileLines(mapPath);
  const output = createWriteStream(indexPath, "utf8");
  const mapDirectory = dirname(mapPath);
  let name = "";
  let block = "";
  let pathId = "";
  let type = "";
  let count = 0;
  for await (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith(NAME_PREFIX)) name = parseValue(line, NAME_PREFIX);
    else if (line.startsWith(SOURCE_PREFIX))
      block = relative(blocksDirectory, resolve(mapDirectory, parseValue(line, SOURCE_PREFIX))).replaceAll("\\", "/");
    else if (line.startsWith(PATH_ID_PREFIX)) pathId = line.slice(PATH_ID_PREFIX.length).replace(/,$/u, "");
    else if (line.startsWith(TYPE_PREFIX)) type = parseValue(line, TYPE_PREFIX);
    else if (line.startsWith(OFFSET_PREFIX)) {
      if (
        !output.write(`${name}\t${type}\t${block}\t${pathId}\t${line.slice(OFFSET_PREFIX.length).replace(/,$/u, "")}\n`)
      )
        await once(output, "drain");
      count++;
    }
  }
  output.end();
  await once(output, "finish");
  return count;
};
