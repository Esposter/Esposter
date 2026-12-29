import { toLampKeys } from "#src/services/genshinAssets/lamps/toLampKeys";
import { describe, expect, test } from "vitest";

const createKey = (time: number, value: number, slope = 0) => ({ inSlope: slope, outSlope: slope, time, value });

describe(toLampKeys, () => {
  test("a straight curve is its two ends over its span", () => {
    expect.hasAssertions();

    expect(toLampKeys({ keys: [createKey(0, 0, 1), createKey(1, 1, 1)], span: 10 })).toStrictEqual([
      { at: 0, strength: 0 },
      { at: 10, strength: 1 },
    ]);
  });

  test("an infinite slope is a step", () => {
    expect.hasAssertions();

    expect(toLampKeys({ keys: [createKey(0, 0, Infinity), createKey(1, 1, Infinity)], span: 1 })).toStrictEqual([
      { at: 0, strength: 0 },
      { at: 1, strength: 0 },
      { at: 1, strength: 1 },
    ]);
  });

  test("a curve that never moves is one key, and none where the lamp shines whole", () => {
    expect.hasAssertions();

    expect(toLampKeys({ keys: [createKey(0, 0.5), createKey(1, 0.5)], span: 1 })).toStrictEqual([
      { at: 0, strength: 0.5 },
    ]);
    expect(toLampKeys({ keys: [createKey(0, 1), createKey(1, 1)], span: 1 })).toBeUndefined();
  });
});
