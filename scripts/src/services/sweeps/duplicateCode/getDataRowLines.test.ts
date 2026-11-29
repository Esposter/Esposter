import { getDataRowLines } from "#src/services/sweeps/duplicateCode/getDataRowLines";
import { describe, expect, test } from "vitest";

describe(getDataRowLines, () => {
  const FIELD_COUNT = 40;
  const CODE_LINE = "const a = makeItem();";

  test.each([
    {
      lines: [1, 2, 3, 4],
      name: "reads keyed number rows, hex literals and colour strings as data rows",
      source: '  1: 0.1,\n  0x1f,\n  "#63c2ff",\n  radius: 0.6557,',
    },
    {
      lines: [1],
      name: "reads a one-line object of numeric fields as a data row",
      source: `  { height: 44, width: 186, x: 108, y: 130 },\n  ${CODE_LINE}`,
    },
    {
      lines: [1, 2, 3],
      name: "reads a keyed empty collection and an object of only empty collections as data rows",
      source:
        "  homePlacements: [],\n  companionshipExp: {},\n  cooking: { learnedRecipeIds: [], processingJobs: {}, proficiencies: {} },",
    },
    { lines: [], name: "keeps a keyed array holding a value as code", source: "  key: [value]," },
    {
      lines: [1, 2, 3, 4, 5],
      name: "reads the header of a record of primitives and the brackets framing a row block as data",
      source: `export const map: Record<number, number> = {\n  colors: [\n    "#63c2ff",\n  ],\n};\n${CODE_LINE}`,
    },
    {
      lines: [],
      name: "reads no data row from a long double-spaced line that never closes its object",
      source: `{ ${Array.from({ length: FIELD_COUNT }, () => "a: 1").join("  ")}`,
    },
    {
      lines: [1, 2, 3],
      name: "reads a comment between two data rows as part of their run",
      source: "  1: 3,\n  // Energy\n  2: 4,",
    },
    { lines: [1], name: "keeps a comment beside code as code", source: `  1: 3,\n  // Energy\n  ${CODE_LINE}` },
    {
      lines: [1, 2, 3, 4],
      name: "reads a keyed object's opener and a keyed row of a named or member constant as data rows",
      source: "  homeProgress: {\n    realmBounty: MAX_SAVE_NUMBER,\n    trustExp: Number.MAX_SAFE_INTEGER,\n  },",
    },
    {
      lines: [1],
      name: "reads a keyed one-line object of numeric or constant fields as a data row",
      source: `  encounterPoints: { halfPoints: 0, majorVersion: MAX_SAVE_NUMBER },\n  ${CODE_LINE}`,
    },
    {
      lines: [],
      name: "keeps a keyed row whose value calls a function, or opens one, as code",
      source: "  realmBounty: makeBounty(),\n  homeProgress: call({",
    },
  ])("$name", ({ lines, source }) => {
    expect.hasAssertions();

    expect(getDataRowLines(source)).toStrictEqual(new Set(lines));
  });
});
