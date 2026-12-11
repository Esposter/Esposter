import { readTrackedFiles } from "#src/services/sweeps/ledgerCoverage/readTrackedFiles";
import { TREE_READ_TIMEOUT_MS } from "#src/workspace/constants.test";
import { readRepositoryFile } from "#src/workspace/readRepositoryFile.test";
import { describe, expect, test } from "vitest";

// A `.test.ts` or `.test-d.ts` file is the test's own, so its fixtures may name any unit
const isScannedSource = (path: string) =>
  /\.(?:vue|css)$/u.test(path) || (path.endsWith(".ts") && !/\.test(?:-d)?\.ts$/u.test(path));

describe("viewportHeightUnit", () => {
  // A viewport height is `dvh`, because a mobile browser's toolbar comes and goes over `vh`, and `svh` and `lvh` pin it
  // To one of the toolbar's two states. `BLOCKED_SPELLINGS` refuses the utility spelling (`h-[100vh]`, `min-h-screen`),
  // So this scan reads what a class never names: a raw CSS length, or a unit a select offers as a quoted string
  const VIEWPORT_HEIGHT_UNIT_REGEX = /(?<![\p{L}\d_$])\d+(?:\.\d+)?[svl]?vh\b|(?<=["'])[svl]?vh(?=["'])/giu;
  // A utility's arbitrary value (`h-[calc(100vh-1rem)]`) is the class blocklist's, so it is cut out before the scan
  const UTILITY_ARBITRARY_VALUE_REGEX = /-\[[^\]\n]*\]/gu;

  // Every `<line> → <unit>` where a source names a viewport height that is not `dvh`
  const findViewportHeightUnits = (text: string): string[] => {
    const source = text.replaceAll(UTILITY_ARBITRARY_VALUE_REGEX, "");
    return Array.from(
      source.matchAll(VIEWPORT_HEIGHT_UNIT_REGEX),
      (match) => `${source.slice(0, match.index).split("\n").length} → ${match[0]}`,
    );
  };

  test.each([
    ["a number with vh in a style block", "<style>\n.a { height: 100vh; }\n</style>", "2 → 100vh"],
    ["an uppercase unit", "height: 50VH", "1 → 50VH"],
    ["a small viewport height", "height: calc(100svh - 2rem)", "1 → 100svh"],
    ["a large viewport height", "max-height: 100lvh", "1 → 100lvh"],
    ["a unit named alone as a select's option", 'const units = ["px", "vh"];', "1 → vh"],
  ])("flags %s", (_label, text, violation) => {
    expect.hasAssertions();

    expect(findViewportHeightUnits(text)).toStrictEqual([violation]);
  });

  test.each([
    ["dvh", "height: 100dvh"],
    ["a utility's arbitrary value, which the class blocklist refuses", '<div class="min-h-[calc(100vh-1rem)]" />'],
    ["dvh named alone as a select's option", 'const units = ["px", "dvh"];'],
  ])("leaves %s alone", (_label, text) => {
    expect.hasAssertions();

    expect(findViewportHeightUnits(text)).toStrictEqual([]);
  });

  test("no source names a viewport height that is not dvh", { timeout: TREE_READ_TIMEOUT_MS }, () => {
    expect.hasAssertions();

    expect(
      readTrackedFiles()
        .filter((path) => isScannedSource(path))
        .flatMap((path) =>
          findViewportHeightUnits(readRepositoryFile(path)).map((violation) => `${path}:${violation}`),
        ),
    ).toStrictEqual([]);
  });
});
