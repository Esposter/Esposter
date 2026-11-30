import { ResourceLinkType } from "#src/models/resource/ResourceLinkType";
import { resourceSchema } from "#src/schema/resource/resourceSchema";
import { resourcesInResource } from "#src/schema/resource/resourcesInResource";
import { createEnumColumn } from "#src/services/shared/createEnumColumn";
import { createIndex } from "#src/services/shared/createIndex";
import { sqliteTable } from "#src/sqliteTable";
import { primaryKey, text } from "drizzle-orm/sqlite-core";

// Every cross-resource reference a resource's content holds, projected from that content on each save so "what
// Points at this?" is one indexed lookup rather than a read of every blob. The content stays the source of
// Truth: these rows are its index, rewritten whenever the set it projects changes.
// Design: openspec/specs/architecture/resource-links/design.md
export const resourceLinksInResource = sqliteTable(
  "resourceLinks",
  {
    resourceLinkType: createEnumColumn(ResourceLinkType).notNull(),
    // The rows are the source's own projection, so they go with it — a soft delete keeps both
    sourceId: text()
      .notNull()
      .references(() => resourcesInResource.id, { onDelete: "cascade" }),
    // No reference: projected from user-authored content on every save, so a `set null` on the target's deletion
    // Would have that content's next save rewrite the dangling id and fail on the constraint. A link to a
    // Deleted target fails soft where it is read instead
    targetId: text().notNull(),
  },
  {
    extraConfig: ({ resourceLinkType, sourceId, targetId }) => [
      primaryKey({ columns: [sourceId, resourceLinkType, targetId] }),
      // The reverse lookup: everything using one target in one role
      createIndex("resourceLinks", [targetId, resourceLinkType]),
    ],
    schema: resourceSchema,
  },
);

export type ResourceLinkInResource = typeof resourceLinksInResource.$inferSelect;
