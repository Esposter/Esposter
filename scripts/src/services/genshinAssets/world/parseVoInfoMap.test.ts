import { parseVoInfoMap } from "#src/services/genshinAssets/world/parseVoInfoMap";
import { writeUint32s } from "#src/services/genshinAssets/world/writeUint32s.test";
import { describe, expect, test } from "vitest";

describe(parseVoInfoMap, () => {
  // A MonoBehaviour's head, a name of no characters and a count of one record
  const head = Buffer.concat([Buffer.alloc(28), writeUint32s(0, 1)]);

  test("names each prefab by its own path hash, and not its collider's", () => {
    expect.hasAssertions();

    // Its world id, five words, its path hash's two words, its collider's, and four words more
    const record = writeUint32s(1, 0, 0, 0, 0, 0, 0, 2, 3, 0, 0, 0, 0, 0);

    expect(parseVoInfoMap(Buffer.concat([head, record]))).toStrictEqual(new Map([[1, String(2n ** 33n)]]));
  });

  test("throws when the records do not end where the bytes do", () => {
    expect.hasAssertions();

    expect(() => parseVoInfoMap(head)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: VOFinInfoMap, 1 records end at byte 92 of 36]`,
    );
  });
});
