import type { DerivedColumnEntry } from "#src/models/derived/DerivedColumnEntry";

import { checkDerivedColumns } from "#src/services/derived/checkDerivedColumns";
import { DERIVED_COLUMNS_PATH } from "#src/services/derived/constants";
import { generateDerivedColumns } from "#src/services/derived/generateDerivedColumns";
import { readDerivedTables } from "#src/services/derived/readDerivedTables";
import { DerivedKind, DerivedPrediction } from "@esposter/db-schema";
import { jsonDateParse } from "@esposter/shared";
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

describe(checkDerivedColumns, () => {
  test("a generated set that differs from the declarations fails the check", () => {
    expect.hasAssertions();

    const depth: DerivedColumnEntry = {
      inputs: ["parentId"],
      kind: DerivedKind.Inherited,
      name: "depth",
      prediction: DerivedPrediction.Predicted,
      table: "posts",
    };
    const generated: DerivedColumnEntry[] = [depth];
    const edited: DerivedColumnEntry[] = [{ ...depth, prediction: DerivedPrediction.AnswerOnly }];

    expect(checkDerivedColumns(edited, generated)).toStrictEqual(["posts.depth differs from its declaration"]);
  });

  test("the committed derived set matches a fresh generation over the schema", () => {
    expect.hasAssertions();

    const committed = jsonDateParse<DerivedColumnEntry[]>(readFileSync(DERIVED_COLUMNS_PATH, "utf8"));

    expect(checkDerivedColumns(committed, generateDerivedColumns(readDerivedTables()))).toStrictEqual([]);
  });
});
