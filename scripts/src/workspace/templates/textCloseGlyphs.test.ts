import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { TREE_READ_TIMEOUT_MS } from "#src/workspace/constants.test";
import { readRepositoryFile } from "#src/workspace/readRepositoryFile.test";
import { describe, expect, test } from "vitest";

describe("textCloseGlyphs", () => {
  // A close is the game's glyph, which `CloseButton` draws from `CloseButtonMarkGlyphMap`.
  // So a text glyph is a font the game does not draw.
  // A `✕` anywhere in a component's template is one, and so is a `×` that is the only text of a button.
  // A `×` beside a count (`×10`, `× 3`) is no close and is left alone
  const TEXT_CLOSE_REGEX = /✕|<button\b[^>]*>\s*×\s*<\/button>/gu;

  // Every `<path>:<line> → <text>` where a component draws a close as a text glyph.
  // A button is matched across its lines, so a `×` on a line of its own is no way round the check
  const getTextCloseGlyphs = (files: { path: string; text: string }[]): string[] =>
    files.flatMap(({ path, text }) =>
      Array.from(
        text.matchAll(TEXT_CLOSE_REGEX),
        (match) => `${path}:${text.slice(0, match.index).split("\n").length} → ${match[0]}`,
      ),
    );

  test.each([
    ["a literal cross", "<p>✕</p>", "✕"],
    [
      "a multiplication sign as a button's only text",
      '<button type="button">×</button>',
      '<button type="button">×</button>',
    ],
    ["a multiplication sign alone across a button's lines", "<button>\n  ×\n</button>", "<button>\n  ×\n</button>"],
  ])("flags %s", (_label, text, glyph) => {
    expect.hasAssertions();

    expect(getTextCloseGlyphs([{ path: `${TEST_FILENAME}.vue`, text }])).toStrictEqual([
      `${TEST_FILENAME}.vue:1 → ${glyph}`,
    ]);
  });

  test.each([
    ["a count beside a multiplication sign", "<span>{{ name }} × {{ count }}</span>"],
    ["a multiplication sign before a count in a button", "<button>×{{ quantity }}</button>"],
    ["the shared close button", "<CloseButton />"],
  ])("leaves %s alone", (_label, text) => {
    expect.hasAssertions();

    expect(getTextCloseGlyphs([{ path: `${TEST_FILENAME}.vue`, text }])).toStrictEqual([]);
  });

  // Why the check exists: a close drawn as a font is the wrong glyph on every screen that takes it.
  // The one place a reviewer reads for it is the design page, which already said the close is the game's glyph
  test("no component draws a close as a text glyph", { timeout: TREE_READ_TIMEOUT_MS }, () => {
    expect.hasAssertions();

    const files = readSweepFilePaths(
      "packages/genshin-interface/src/components",
      "packages/genshin-world/src/components",
    )
      .filter((path) => path.endsWith(".vue"))
      .map((path) => ({ path, text: readRepositoryFile(path) }));

    expect(getTextCloseGlyphs(files)).toStrictEqual([]);
  });
});
