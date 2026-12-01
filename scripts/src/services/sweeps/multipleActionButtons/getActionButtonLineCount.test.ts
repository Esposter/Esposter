import { getActionButtonLineCount } from "#src/services/sweeps/multipleActionButtons/getActionButtonLineCount";
import { describe, expect, test } from "vitest";

describe(getActionButtonLineCount, () => {
  test.each([
    ["counts a line holding a button", '<UiButton @click="save" />', 1],
    ["counts an icon button", "<UiIconButton />", 1],
    ["counts a self-closing button written without a space before the slash", "<UiButton/>", 1],
    ["counts a tag written across lines once, on its first line", '<UiButton\n  @click="save"\n/>', 1],
    ["counts each line holding a button", "<UiButton />\n<UiIconButton />", 2],
    ["counts a line holding two buttons once", "<UiButton /><UiButton />", 1],
    ["does not count a longer component name", "<UiButtonGroup />", 0],
  ])("%s", (_title, text, expected) => {
    expect.hasAssertions();

    expect(getActionButtonLineCount(text)).toBe(expected);
  });
});
