import type { Context } from "#server/trpc/context";
import type { DerivedFieldsTableName } from "#shared/models/db/derived/ReadDerivedFieldsInput";

import { inJsonArray } from "@esposter/db";
import { getLiveRowWhere, postsInPost } from "@esposter/db-schema";
import { and } from "drizzle-orm";

// The derived fields a read answers, per table: the columns it selects and the table they come from. A post's selection
// Is the one its writes answer with, so a write's counts and a read's counts are the same fields
const DERIVED_FIELDS_TABLES = {
  post_posts: {
    columns: {
      commentCount: postsInPost.commentCount,
      id: postsInPost.id,
      likeCount: postsInPost.likeCount,
      version: postsInPost.version,
    },
    table: postsInPost,
  },
} as const satisfies Record<DerivedFieldsTableName, unknown>;
// The fields of the rows named by key, each at the version its row holds. A key that names no live row is answered with
// Nothing. A removed row is answered only when its write asks for it, since the write that removes a like reads the
// Counts its removal left, and a public read answers no removed row
export const readDerivedFields = (
  db: Context["db"],
  tableName: DerivedFieldsTableName,
  keys: string[],
  { includeRemoved = false }: { includeRemoved?: boolean } = {},
) => {
  const { columns, table } = DERIVED_FIELDS_TABLES[tableName];
  return db
    .select(columns)
    .from(table)
    .where(and(inJsonArray(table.id, keys), includeRemoved ? undefined : getLiveRowWhere(table)));
};
