import { LAMP_CURVES_SCRIPT_ID } from "#src/services/genshinAssets/lamps/constants";
import { parseLampCurves } from "#src/services/genshinAssets/lamps/parseLampCurves";
import { writeScript } from "#src/services/genshinAssets/lamps/writeScript.test";
import { writeWords } from "#src/services/genshinAssets/lamps/writeWords.test";
import { MINUTES_PER_DAY } from "genshin-engine";
import { describe, expect, test } from "vitest";

// A curve of one key at its start
const writeKey = (value: number) => [1, { float: 0 }, { float: value }, { float: 0 }, { float: 0 }, 2, 2, 4];
// One key each, the hours' at nought and the distances' at one, then the distances' reach
const writeCurves = (hasHours: number, hasDistances: number): Buffer =>
  writeScript(
    1,
    LAMP_CURVES_SCRIPT_ID,
    writeWords(
      0,
      { float: 3 },
      hasHours,
      1,
      { float: 1 },
      ...writeKey(0),
      ...Array.from({ length: 13 }, () => 0),
      hasDistances,
      ...writeKey(1),
      { float: 50 },
    ),
  );

describe(parseLampCurves, () => {
  test("reads a light's curves by the hour and by the eye's distance", () => {
    expect.hasAssertions();

    expect(parseLampCurves(writeCurves(1, 1))).toStrictEqual({
      distances: { keys: [{ inSlope: 0, outSlope: 0, time: 0, value: 1 }], span: 50 },
      hours: { keys: [{ inSlope: 0, outSlope: 0, time: 0, value: 0 }], span: MINUTES_PER_DAY },
    });
  });

  test("a curve its flag leaves off is not read", () => {
    expect.hasAssertions();

    expect(parseLampCurves(writeCurves(0, 0))).toStrictEqual({});
  });
});
