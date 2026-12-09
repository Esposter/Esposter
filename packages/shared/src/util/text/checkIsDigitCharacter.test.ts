import { checkIsDigitCharacter } from "#src/util/text/checkIsDigitCharacter";
import { describe, expect, test } from "vitest";

describe(checkIsDigitCharacter, () => {
  test.each([
    ["0", true],
    ["9", true],
    ["/", false],
    [":", false],
    ["a", false],
    ["", false],
  ])("checks %s", (character, expected) => {
    expect.hasAssertions();

    expect(checkIsDigitCharacter(character)).toBe(expected);
  });
});
