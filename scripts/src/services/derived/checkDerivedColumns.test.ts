import type { DerivedColumnEntry } from "#src/models/derived/DerivedColumnEntry";

import { checkDerivedColumns } from "#src/services/derived/checkDerivedColumns";
import { DerivedKind, DerivedPrediction } from "@esposter/db-schema";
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
});
