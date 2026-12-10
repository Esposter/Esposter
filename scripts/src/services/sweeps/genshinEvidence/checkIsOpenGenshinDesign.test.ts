import { checkIsOpenGenshinDesign } from "#src/services/sweeps/genshinEvidence/checkIsOpenGenshinDesign";
import { describe, expect, test } from "vitest";

describe(checkIsOpenGenshinDesign, () => {
  test.each([
    ["a no-source-yet line in prose", "no source yet\n\n## Sources\n- a", true],
    ["neither a Sources section nor a parity path", "a", true],
    ["only an unchecked task names the question", "- [ ] no source yet\n\n## Sources\n- a", false],
    ["a parity reference stands in for a Sources section", "genshin-parity/references/a", false],
  ])("is open for %s", (_description, text, expected) => {
    expect.hasAssertions();

    expect(checkIsOpenGenshinDesign(text)).toBe(expected);
  });
});
