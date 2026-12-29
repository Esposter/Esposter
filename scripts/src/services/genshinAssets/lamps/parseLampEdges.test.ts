import { LAMP_EDGES_SCRIPT_ID } from "#src/services/genshinAssets/lamps/constants";
import { parseLampEdges } from "#src/services/genshinAssets/lamps/parseLampEdges";
import { writeScript } from "#src/services/genshinAssets/lamps/writeScript.test";
import { writeWords } from "#src/services/genshinAssets/lamps/writeWords.test";
import { describe, expect, test } from "vitest";

describe(parseLampEdges, () => {
  test("reads each plane a light stops at", () => {
    expect.hasAssertions();

    const planes = [
      [1, 0, 0, 0.5],
      [0, -1, 0, 2],
    ];
    const fields = writeWords(0, planes.length, ...planes.flat().map((float) => ({ float })), 0, 1, 0);

    expect(parseLampEdges(writeScript(1, LAMP_EDGES_SCRIPT_ID, fields))).toStrictEqual(planes);
  });
});
