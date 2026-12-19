import { BLOCKS_DIRECTORY_NAME, SOURCE_PREFIX } from "#src/services/genshinAssets/blocks/constants";
import { parseValue } from "#src/services/genshinAssets/blocks/parseValue";
import { readFileLines } from "#src/services/genshinAssets/blocks/readFileLines";
import { ASSET_INDEX_PATH, ASSET_MAP_PATH } from "#src/services/genshinAssets/shared/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { writePartialThenMove } from "@esposter/shared-node/cache";
import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";

const NAME_PREFIX = '"Name": "';
const OFFSET_PREFIX = '"Offset": ';
const PATH_ID_PREFIX = '"PathID": ';
const TYPE_PREFIX = '"Type": "';
const BLOCKS_PREFIX = `${BLOCKS_DIRECTORY_NAME}/`;
// The asset map's name, type, block, path ID and file offset of every entry, one tab-separated line each, read a line
// At A time since the map is too large to parse whole. A block is written relative to the blocks folder, so an export
// Can open it, a path ID as its source text, since 64 bits are past what a number holds exactly, and the offset of the
// Serialized file holding the asset in its block, the entry's last field, by which the CAB map names that file
export const writeAssetIndex = async (mapPath = ASSET_MAP_PATH, indexPath = ASSET_INDEX_PATH): Promise<number> => {
  let count = 0;
  await writePartialThenMove(indexPath, async (partialPath) => {
    await pipeline(
      async function* () {
        let name = "";
        let block = "";
        let pathId = "";
        let type = "";
        for await (const rawLine of readFileLines(mapPath)) {
          const line = rawLine.trim();
          if (line.startsWith(NAME_PREFIX)) name = parseValue(line, NAME_PREFIX);
          else if (line.startsWith(SOURCE_PREFIX)) {
            const source = parseValue(line, SOURCE_PREFIX);
            block = source.slice(BLOCKS_PREFIX.length);
            if (
              !source.startsWith(BLOCKS_PREFIX) ||
              block.split("/").some((segment) => checkIsInvalidBlockSegment(segment))
            )
              throw new InvalidOperationError(
                Operation.Read,
                mapPath,
                "contains a source outside the portable blocks format; regenerate it with genshin:assets map",
              );
          } else if (line.startsWith(PATH_ID_PREFIX)) pathId = line.slice(PATH_ID_PREFIX.length).replace(/,$/u, "");
          else if (line.startsWith(TYPE_PREFIX)) type = parseValue(line, TYPE_PREFIX);
          else if (line.startsWith(OFFSET_PREFIX)) {
            count++;
            yield `${name}\t${type}\t${block}\t${pathId}\t${line.slice(OFFSET_PREFIX.length).replace(/,$/u, "")}\n`;
          }
        }
      },
      createWriteStream(partialPath, "utf8"),
    );
  });
  return count;
};

const checkIsInvalidBlockSegment = (segment: string): boolean =>
  !segment || segment === "." || segment === ".." || /[:\\\t\r\n]/u.test(segment);
