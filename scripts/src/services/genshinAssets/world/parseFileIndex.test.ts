import { parseFileIndex } from "#src/services/genshinAssets/world/parseFileIndex";
import { writeUint32s } from "#src/services/genshinAssets/world/writeUint32s.test";
import { describe, expect, test } from "vitest";

const writeText = (text: string): Buffer => Buffer.concat([writeUint32s(text.length), Buffer.from(text)]);
const writePath = (hash: string, ids: number[]): Buffer => {
  const bytes = Buffer.alloc(8);
  bytes.writeBigUInt64LE(BigInt(hash));
  return Buffer.concat([
    bytes,
    Buffer.from([ids.length]),
    ...ids.flatMap((id, type) => [Buffer.from([type]), writeUint32s(id)]),
  ]);
};
// A block in a folder's list: its number and the half word past it
const writeListedBlock = (block: number): Buffer => Buffer.concat([writeUint32s(block), Buffer.alloc(2)]);

describe(parseFileIndex, () => {
  const pathHash = "1";
  const typedPathHash = "2";
  // A path whose file stands in no block
  const homelessPathHash = "3";
  const createIndex = (): Buffer => {
    const tables = Buffer.concat([
      writeUint32s(1),
      writeText("a"),
      writeText(""),
      writeUint32s(3),
      writePath(pathHash, [1]),
      writePath(typedPathHash, [2, 3]),
      writePath(homelessPathHash, [4]),
      // One file that depends on two others
      writeUint32s(1, 2, 0, 1, 2, 2, 3),
      // The blocks loaded first, then the shaders'
      writeUint32s(1, 1, 0),
      // Two folders of a block each
      writeUint32s(2, 0, 1),
      writeListedBlock(1),
      writeUint32s(15, 1),
      writeListedBlock(2),
      // Each block's files: an id, an offset and a size
      writeUint32s(2, 1, 1, 1, 0, 8, 2, 2, 3, 0, 8, 2, 8, 8),
      // The blocks' order
      writeUint32s(2, 1, 2),
    ]);
    return Buffer.concat([writeUint32s(tables.length), tables]);
  };

  test("finds the file each path hash names, past those that name none", () => {
    expect.hasAssertions();

    expect(parseFileIndex(createIndex(), new Set(["4", homelessPathHash, pathHash, typedPathHash]))).toStrictEqual(
      new Map([
        [pathHash, { block: "00/00000001.blk", offset: 0 }],
        [typedPathHash, { block: "15/00000002.blk", offset: 8 }],
      ]),
    );
  });

  test("tables that end before the bytes do are not read", () => {
    expect.hasAssertions();

    expect(() =>
      parseFileIndex(Buffer.concat([createIndex(), Buffer.alloc(1)]), new Set()),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: 0000006f, its tables end at byte 208 of 209]`,
    );
  });
});
