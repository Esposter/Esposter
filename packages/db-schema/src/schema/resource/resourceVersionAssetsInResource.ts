import { SnapshotChannel } from "#src/models/resource/SnapshotChannel";
import { resourceSchema } from "#src/schema/resource/resourceSchema";
import { resourceVersionsInResource } from "#src/schema/resource/resourceVersionsInResource";
import { createContentHashCheckSql } from "#src/services/resource/createContentHashCheckSql";
import { createEnumColumn } from "#src/services/shared/createEnumColumn";
import { sqliteTable } from "#src/sqliteTable";
import { check, foreignKey, integer, primaryKey, text } from "drizzle-orm/sqlite-core";

// One row per asset a stored version's content embeds, keyed by the version and the asset's content hash. An asset
// Lives under its hash for as long as a row names it, so collection asks this table rather than reading content: a
// Version's rows are written from a scan of its plaintext when the version is stored, and cascade with the version
// Design: openspec/specs/resource/content-addressed-assets/design.md
export const resourceVersionAssetsInResource = sqliteTable(
  "resourceVersionAssets",
  {
    // The lowercase hex SHA-256 of the asset's bytes, which is the name the asset is stored under
    assetHash: text().notNull(),
    resourceId: text().notNull(),
    snapshotChannel: createEnumColumn(SnapshotChannel).notNull(),
    version: integer().notNull(),
  },
  {
    extraConfig: ({ assetHash, resourceId, snapshotChannel, version }) => [
      // Also the index every read takes: a version's rows are replaced under the resource lock, and collection reads
      // A resource's rows by its id, which is the leading column
      primaryKey({ columns: [resourceId, snapshotChannel, version, assetHash] }),
      foreignKey({
        columns: [resourceId, snapshotChannel, version],
        foreignColumns: [
          resourceVersionsInResource.resourceId,
          resourceVersionsInResource.snapshotChannel,
          resourceVersionsInResource.version,
        ],
      }).onDelete("cascade"),
      check("resourceVersionAssets_assetHash_check", createContentHashCheckSql(assetHash)),
    ],
    schema: resourceSchema,
  },
);
