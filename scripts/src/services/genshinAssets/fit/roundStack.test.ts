import { roundStack } from "#src/services/genshinAssets/fit/roundStack";
import { describe, expect, test } from "vitest";

describe(roundStack, () => {
  test("a section too thin to round still stands the least the decimals hold", () => {
    expect.hasAssertions();

    const section = { centre: [0, 0], colors: [0], height: 0.0001, radii: [1] };
    const stack = { position: [0, 0, 0], rotation: [0, 0, 0, 1], sections: [section] };

    expect(roundStack(stack, 3)).toStrictEqual({ ...stack, sections: [{ ...section, height: 0.001 }] });
  });
});
