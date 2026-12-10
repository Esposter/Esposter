import { checkIsShownGameText } from "#src/services/genshinText/checkIsShownGameText";
import { describe, expect, test } from "vitest";

describe(checkIsShownGameText, () => {
  test.each([
    ["a", "a", true, true],
    ["a", "A", false, true],
    ["a", "A", true, false],
    ["<color=#FFD780FF>a</color>", "a", true, true],
    ["#a", "a", true, true],
    ["Level {0}", "Level 5", false, false],
  ])("%j against %j, exact %j, is %j", (text, shownText, isExact, expected) => {
    expect.hasAssertions();

    expect(checkIsShownGameText(text, shownText, isExact)).toBe(expected);
  });
});
