import type { AssetFile } from "#src/models/genshinAssets/world/AssetFile";

import { FILE_INDEX_NAME } from "#src/services/genshinAssets/world/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";

const WORD = 4;
const PATH_HASH_BYTES = 8;
// A path's file after the first is an asset of another type at the same path: its type, a byte, then its file's id
const TYPED_ID_BYTES = 1 + WORD;
// A block is its number and a half word this does not read
const BLOCK_BYTES = WORD + 2;
// A block's path under the blocks folder: its folder in two digits and its own number in eight
const getBlockPath = (folder: number, block: number): string =>
  `${String(folder).padStart(2, "0")}/${String(block).padStart(8, "0")}.blk`;
// The file each of the given 64-bit path hashes names, by the hash, from the game's own index of its files read as its
// Raw export. Past the bytes' length come the asset types' names, two strings each, then these tables, each led by its
// Count: a path's hash and the ids of its files; a file's id and the ids of the files it depends on; the blocks loaded
// First and the shaders' blocks; the blocks by the folder they stand in; and each block's files, an id, an offset in
// The block and a size. The blocks' order closes it. A hash the index does not hold is left out. Tables that do not end
// Where the bytes do are a layout this does not read, and throw
export const parseFileIndex = (bytes: Buffer, pathHashes: ReadonlySet<string>): Map<string, AssetFile> => {
  let cursor = WORD;
  const readWord = (): number => {
    const word = bytes.readUInt32LE(cursor);
    cursor += WORD;
    return word;
  };
  const skipList = (itemBytes: number): void => {
    const count = readWord();
    cursor += count * itemBytes;
  };
  const typeCount = readWord();
  for (let string = 0; string < typeCount * 2; string++) skipList(1);

  const wantedHashes = new Set(Array.from(pathHashes, BigInt));
  const pathHashIdMap = new Map<string, number>();
  const pathCount = readWord();
  for (let path = 0; path < pathCount; path++) {
    const pathHash = bytes.readBigUInt64LE(cursor);
    const idCount = bytes.readUInt8(cursor + PATH_HASH_BYTES);
    const idsOffset = cursor + PATH_HASH_BYTES + 1;
    if (wantedHashes.has(pathHash)) pathHashIdMap.set(String(pathHash), bytes.readUInt32LE(idsOffset + 1));
    cursor = idsOffset + idCount * TYPED_ID_BYTES;
  }
  // The files' dependencies: their count, two words this does not read, and a list of ids each
  const dependantCount = readWord();
  cursor += 2 * WORD;
  for (let file = 0; file < dependantCount; file++) {
    cursor += WORD;
    skipList(WORD);
  }
  // The blocks loaded first, then the shaders'
  skipList(WORD);
  skipList(WORD);

  const blockFolderMap = new Map<number, number>();
  const folderCount = readWord();
  for (let index = 0; index < folderCount; index++) {
    const folder = readWord();
    const blockCount = readWord();
    for (let block = 0; block < blockCount; block++) {
      blockFolderMap.set(bytes.readUInt32LE(cursor), folder);
      cursor += BLOCK_BYTES;
    }
  }
  const wantedIds = new Set(pathHashIdMap.values());
  const idFileMap = new Map<number, AssetFile>();
  const listedBlockCount = readWord();
  for (let index = 0; index < listedBlockCount; index++) {
    const block = readWord();
    const fileCount = readWord();
    for (let file = 0; file < fileCount; file++) {
      const id = readWord();
      const offset = readWord();
      cursor += WORD;
      if (wantedIds.has(id)) idFileMap.set(id, { block: getBlockPath(blockFolderMap.get(block) ?? 0, block), offset });
    }
  }
  skipList(WORD);
  if (cursor !== bytes.length)
    throw new InvalidOperationError(
      Operation.Read,
      FILE_INDEX_NAME,
      `its tables end at byte ${cursor} of ${bytes.length}`,
    );
  return new Map(
    [...pathHashIdMap].flatMap(([pathHash, id]) => {
      const file = idFileMap.get(id);
      return file ? [[pathHash, file] as const] : [];
    }),
  );
};
