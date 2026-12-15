import { DataExportStatus } from "#src/models/user/DataExportStatus";
import { usersInAuth } from "#src/schema/auth/usersInAuth";
import { userSchema } from "#src/schema/user/userSchema";
import { createEnumColumn } from "#src/services/shared/createEnumColumn";
import { createIndex } from "#src/services/shared/createIndex";
import { sqliteTable } from "#src/sqliteTable";
import { sql } from "drizzle-orm";
import { integer, text } from "drizzle-orm/sqlite-core";
import { createSelectSchema } from "drizzle-orm/zod";
import { v7 } from "uuid";
import { z } from "zod";

// One row per request for a person's data archive. The archive is one blob named after the row's id, so a replayed
// Build rewrites its own blob rather than adding one. A queued row has no archive yet, which is why its blob name is
// Null until the build starts. The row's status is the only pointer a read follows
export const dataExportsInUser = sqliteTable(
  "dataExports",
  {
    blobName: text(),
    dataExportStatus: createEnumColumn(DataExportStatus).notNull(),
    // DATA_EXPORT_RETENTION_MS after readyAt. The container's lifecycle rule deletes the blob on the same period.
    // A link is refused once this has passed, even while the blob still exists
    expiresAt: integer({ mode: "timestamp_ms" }),
    failureReason: text(),
    id: text()
      .primaryKey()
      .$defaultFn(() => v7()),
    readyAt: integer({ mode: "timestamp_ms" }),
    // When the person asked for the export. The settings page orders by it, so the latest export is the one it shows
    // Whatever its status, a failed one included
    requestedAt: integer({ mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    userId: text()
      .notNull()
      .references(() => usersInAuth.id, { onDelete: "cascade" }),
  },
  {
    extraConfig: ({ dataExportStatus, requestedAt, userId }) => [
      // Bounds the work an account can start: a second request while one export is queued or building finds the first
      // One rather than inserting another row
      createIndex("dataExports", [userId], {
        unique: true,
        where: sql`${dataExportStatus} IN ('${sql.raw(DataExportStatus.Queued)}', '${sql.raw(DataExportStatus.Building)}')`,
      }),
      // The cascade from a user's deletion reads every export of that user, whatever its status, which the partial
      // Index above cannot serve, and the settings page reads the latest of them, so the leading column serves the
      // Cascade and the descending request time the page's order
      createIndex("dataExports", [userId, sql`${requestedAt} DESC`]),
    ],
    schema: userSchema,
  },
);

export type DataExportInUser = typeof dataExportsInUser.$inferSelect;

export const selectDataExportInUserSchema = createSelectSchema(dataExportsInUser, { id: () => z.uuidv7() });
