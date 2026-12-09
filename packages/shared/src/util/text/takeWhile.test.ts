import { checkIsDigitCharacter } from "#src/util/text/checkIsDigitCharacter";
import { takeWhile } from "#src/util/text/takeWhile";
import { describe, expect, test } from "vitest";

describe(takeWhile, () => {
  test("takes the characters the check accepts and moves the index past them", () => {
    expect.hasAssertions();

    const state = { index: 1, source: "a123b" };

    expect(takeWhile(state, checkIsDigitCharacter)).toBe("123");
    expect(state.index).toBe(4);
  });

  test("stops at the source's end rather than reading past it", () => {
    expect.hasAssertions();

    const state = { index: 0, source: "123" };

    expect(takeWhile(state, () => true)).toBe("123");
    expect(state.index).toBe(3);
  });

  test("takes nothing and leaves the index where it is when the first character is refused", () => {
    expect.hasAssertions();

    const state = { index: 0, source: "ab" };

    expect(takeWhile(state, checkIsDigitCharacter)).toBe("");
    expect(state.index).toBe(0);
  });
});
