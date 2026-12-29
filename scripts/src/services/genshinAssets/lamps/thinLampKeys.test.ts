import { thinLampKeys } from "#src/services/genshinAssets/lamps/thinLampKeys";
import { describe, expect, test } from "vitest";

describe(thinLampKeys, () => {
  test("a key on the line between those either side is dropped, and one off it kept", () => {
    expect.hasAssertions();

    const corner = { at: 2, strength: 1 };

    expect(
      thinLampKeys([{ at: 0, strength: 0 }, { at: 1, strength: 0.5 }, corner, { at: 4, strength: 1 }]),
    ).toStrictEqual([{ at: 0, strength: 0 }, corner, { at: 4, strength: 1 }]);
  });

  test("the last key is kept however near the line before it stands", () => {
    expect.hasAssertions();

    const keys = [
      { at: 0, strength: 0.001 },
      { at: 1, strength: 0 },
    ];

    expect(thinLampKeys(keys)).toStrictEqual(keys);
  });
});
