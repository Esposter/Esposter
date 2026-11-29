import type { DerivedRow } from "#src/models/derived/DerivedRow";

import { DerivedKind } from "#src/models/derived/DerivedKind";
import { DerivedPrediction } from "#src/models/derived/DerivedPrediction";
import { resourceSchema } from "#src/schema/resource/resourceSchema";
import { resourcesInResource } from "#src/schema/resource/resourcesInResource";
import { derived } from "#src/services/derived/derived";
import { createTombstoneIndex } from "#src/services/tombstone/createTombstoneIndex";
import { sqliteTable } from "#src/sqliteTable";
import { integer, text } from "drizzle-orm/sqlite-core";

// A row exists iff the resource is currently published — this is the Publishable capability's state.
// The version names the published channel's live `resourceVersions` row.
// Design: openspec/specs/resource/resource-version-store/design.md
export const resourcePublicationsInResource = sqliteTable(
  "resourcePublications",
  {
    publishedAt: integer({ mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    // The working copy's contentVersion at the moment this publish was taken, which is what turns "has the draft
    // Moved since I published?" from a guess off two timestamps into a comparison. Zero on a row written before
    // The column existed, which compares as "the draft has moved" — the safe direction to be wrong in
    publishedContentVersion: derived(
      { inputs: [], kind: DerivedKind.Assigned, prediction: DerivedPrediction.AnswerOnly },
      integer().notNull().default(0),
    ),
    publishVersion: derived(
      { inputs: [], kind: DerivedKind.Counter, prediction: DerivedPrediction.AnswerOnly },
      integer().notNull().default(1),
    ),
    resourceId: text()
      .primaryKey()
      .references(() => resourcesInResource.id, { onDelete: "cascade" }),
  },
  {
    extraConfig: ({ deletedAt }) => [createTombstoneIndex("resourcePublications", deletedAt)],
    schema: resourceSchema,
    scope: { columns: ["resourceId"] },
  },
);

export type ResourcePublicationInResource = DerivedRow<typeof resourcePublicationsInResource.$inferSelect>;
