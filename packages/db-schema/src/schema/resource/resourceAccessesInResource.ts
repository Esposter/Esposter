import { resourceSchema } from "#src/schema/resource/resourceSchema";
import { createResourceUserColumns } from "#src/services/resource/createResourceUserColumns";
import { createIndex } from "#src/services/shared/createIndex";
import { sqliteTable } from "#src/sqliteTable";
import { integer, primaryKey } from "drizzle-orm/sqlite-core";

// A row exists iff the user has opened the resource, and holds when they last did. Server-side rather than
// Per-device, because Recent is a list surface of its own with a Last accessed column — a column that
// Disagreed between two browsers is harder to defend than a card that quietly did.
// Deliberately not called a view: `resourceViewsInResource` counts anonymous hits on a *published* resource,
// While this records the owner opening their own. One row per user per resource, rewritten on every open,
// So the table stays bounded by what exists rather than growing with traffic.
export const resourceAccessesInResource = sqliteTable(
  "resourceAccesses",
  {
    accessedAt: integer({ mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    ...createResourceUserColumns(),
  },
  {
    extraConfig: ({ accessedAt, resourceId, userId }) => [
      primaryKey({ columns: [userId, resourceId] }),
      // Recent is "this user's rows, newest first", and the primary key orders by resourceId — without this
      // The sort re-reads and re-sorts every resource the user has ever opened. The resource id ends the index so the
      // Sort's own tiebreak is read off it too
      createIndex("resourceAccesses", [userId, accessedAt, resourceId]),
    ],
    schema: resourceSchema,
  },
);

export type ResourceAccessInResource = typeof resourceAccessesInResource.$inferSelect;
