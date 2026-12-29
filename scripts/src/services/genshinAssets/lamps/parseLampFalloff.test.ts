import { parseLampFalloff } from "#src/services/genshinAssets/lamps/parseLampFalloff";
import { writeWords } from "#src/services/genshinAssets/lamps/writeWords.test";
import { DataUtils } from "three";
import { describe, expect, test } from "vitest";

describe(parseLampFalloff, () => {
  test("reads a falloff's table from the light to its range", () => {
    expect.hasAssertions();

    const strengths = [1, 0.25, 0];
    const pixels = Buffer.from(new Uint16Array(strengths.map((strength) => DataUtils.toHalfFloat(strength))).buffer);
    const header = [...Array.from({ length: 19 }, () => 0), pixels.length];

    expect(parseLampFalloff(Buffer.concat([writeWords(0, ...header), pixels]))).toStrictEqual([
      { at: 0, strength: 1 },
      { at: 0.5, strength: 0.25 },
      { at: 1, strength: 0 },
    ]);
  });
});
