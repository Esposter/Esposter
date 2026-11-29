import { AggregateReduction } from "#src/models/derived/AggregateReduction";
import { DerivedKind } from "#src/models/derived/DerivedKind";
import { DerivedPrediction } from "#src/models/derived/DerivedPrediction";
import { DerivedRelation } from "#src/models/derived/DerivedRelation";
import { derived } from "#src/services/derived/derived";
import { readDerivedDeclarations } from "#src/services/derived/readDerivedDeclarations";
import { sqliteTable } from "#src/sqliteTable";
import { integer } from "drizzle-orm/sqlite-core";
import { describe, expect, test } from "vitest";

describe(derived, () => {
  test("a column declared derived reports its kind and inputs", () => {
    expect.hasAssertions();

    const posts = sqliteTable("posts", {
      likeCount: derived(
        {
          contributor: "likes",
          kind: DerivedKind.Aggregate,
          prediction: DerivedPrediction.Predicted,
          reduction: AggregateReduction.Sum,
          relation: { column: "postId", kind: DerivedRelation.Foreign },
          value: "value",
        },
        integer().notNull().default(0),
      ),
    });

    expect(
      readDerivedDeclarations(posts).map(({ inputs, kind, name, prediction }) => ({ inputs, kind, name, prediction })),
    ).toStrictEqual([{ inputs: ["postId", "value"], kind: "Aggregate", name: "likeCount", prediction: "Predicted" }]);
  });

  test("a declaration naming a missing input fails the schema build", () => {
    expect.hasAssertions();

    expect(() =>
      sqliteTable("depths", {
        depth: derived(
          { inputs: ["parentId"], kind: DerivedKind.Inherited, prediction: DerivedPrediction.Predicted },
          integer().notNull().default(0),
        ),
      }),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Create, name: depths.depth, names a missing input, parentId]`,
    );
  });
});
