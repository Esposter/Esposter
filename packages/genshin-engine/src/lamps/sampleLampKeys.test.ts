import { sampleLampKeys } from "#src/lamps/sampleLampKeys";
import { describe, expect, test } from "vitest";

describe(sampleLampKeys, () => {
  test("a lamp's strength runs straight between its keys and holds past either end", () => {
    expect.hasAssertions();

    const keys = [
      { at: 1, strength: 0 },
      { at: 3, strength: 1 },
    ];

    expect([0, 1, 2, 3, 4].map((at) => sampleLampKeys(keys, at))).toStrictEqual([0, 0, 0.5, 1, 1]);
  });

  test("two keys at one place are a step", () => {
    expect.hasAssertions();

    const keys = [
      { at: 0, strength: 0 },
      { at: 1, strength: 0 },
      { at: 1, strength: 1 },
      { at: 2, strength: 1 },
    ];

    expect([0.5, 1, 1.5].map((at) => sampleLampKeys(keys, at))).toStrictEqual([0, 1, 1]);
  });

  test("a lamp with no keys shines whole", () => {
    expect.hasAssertions();

    expect(sampleLampKeys(undefined, 0)).toBe(1);
  });
});
