import { generateDerivedColumns } from "#src/services/derived/generateDerivedColumns";
import {
  AggregateReduction,
  derived,
  DerivedKind,
  DerivedPrediction,
  DerivedRelation,
  sqliteTable,
} from "@esposter/db-schema";
import { integer, text } from "drizzle-orm/sqlite-core";
import { describe, expect, test } from "vitest";

describe(generateDerivedColumns, () => {
  const comments = sqliteTable("comments", { postId: text().notNull() });
  const commentsAggregate = {
    contributor: "comments",
    kind: DerivedKind.Aggregate,
    prediction: DerivedPrediction.Predicted,
    relation: { column: "postId", kind: DerivedRelation.Foreign },
  };

  test("a new declaration appears in the generated set on regeneration", () => {
    expect.hasAssertions();

    const posts = sqliteTable("posts", {
      commentCount: derived(
        { ...commentsAggregate, reduction: AggregateReduction.Count },
        integer().notNull().default(0),
      ),
    });

    expect(generateDerivedColumns([comments, posts])).toStrictEqual([
      {
        contributor: "comments",
        inputs: ["postId"],
        kind: DerivedKind.Aggregate,
        name: "commentCount",
        prediction: DerivedPrediction.Predicted,
        reduction: AggregateReduction.Count,
        relation: { column: "postId", kind: DerivedRelation.Foreign },
        table: "posts",
      },
    ]);
  });

  test("an aggregate reading a column its contributor lacks fails the generation", () => {
    expect.hasAssertions();

    const posts = sqliteTable("posts", {
      likeCount: derived(
        { ...commentsAggregate, reduction: AggregateReduction.Sum, value: "score" },
        integer().notNull().default(0),
      ),
    });

    expect(() => generateDerivedColumns([comments, posts])).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Create, name: posts.likeCount, names a missing input, score, which comments lacks]`,
    );
  });
});
