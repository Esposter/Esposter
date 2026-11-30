import { StorageBucket } from "#src/models/storage/StorageBucket";
import { usersInAuth } from "#src/schema/auth/usersInAuth";
import { storageSchema } from "#src/schema/storage/storageSchema";
import { createEnumColumn } from "#src/services/shared/createEnumColumn";
import { createIndex } from "#src/services/shared/createIndex";
import { createMinimumCheckSql } from "#src/services/shared/createMinimumCheckSql";
import { sqliteTable } from "#src/sqliteTable";
import { check, integer, primaryKey, text } from "drizzle-orm/sqlite-core";

// The per-blob ledger behind `users.storageBytesUsed`: one row per write target this user was handed, holding
// Exactly the bytes the counter is carrying on its behalf. Every increment of the counter writes a row in the
// Same transaction, so a crash can never leave bytes held with nothing left to give them back, and every
// Decrement reads its amount off the row rather than recomputing it — which is also the only way a delete can
// Attribute a blob to whoever was charged for it. A message attachment is keyed by its room in the blob name, and
// Its row names the uploader, so a room's blobs are charged to the people who sent them.
//
// A row is born unreconciled, carrying the size the client *declared* before it uploaded anything. The bucket's
// Object-create notification is what turns it into the truth, replacing the declaration with the stored object's
// Real size. Nothing settles the rest: past `expiresAt` the presigned URL is dead, so a hold that never landed simply
// Stops counting. The row itself outlives that, because a notification for a blob that did land can still be
// Inside the delivery window — a later reserve by that user drops it only once no such event can still arrive.
export const storageLedgerInStorage = sqliteTable(
  "storageLedger",
  {
    blobName: text().notNull(),
    // What the counter is holding for this blob right now — zero until reconciliation reads the stored object's
    // Real size back, because nothing is charged before then and `declaredBytes` is what holds the space in the
    // Meantime. Kept separate so the adjustment is a difference, never a re-read.
    countedBytes: integer().notNull(),
    declaredBytes: integer().notNull(),
    expiresAt: integer({ mode: "timestamp_ms" }).notNull(),
    reconciledAt: integer({ mode: "timestamp_ms" }),
    // The bucket's per-object ordering value, carried by every object-create notification. Delivery is not ordered,
    // So two writes to one name can have their notifications arrive reversed and leave the older size
    // Counted. Held here so a reconcile can reject an event older than the one already applied. Null until the
    // First event lands — a provisional charge writes bytes without one, having no ordering to claim.
    sequencer: text(),
    storageBucket: createEnumColumn(StorageBucket).notNull(),
    userId: text()
      .notNull()
      .references(() => usersInAuth.id, { onDelete: "cascade" }),
  },
  {
    extraConfig: ({ blobName, countedBytes, declaredBytes, reconciledAt, storageBucket, userId }) => [
      primaryKey({ columns: [storageBucket, blobName] }),
      check("storageLedger_declaredBytes_check", createMinimumCheckSql(declaredBytes, 0)),
      check("storageLedger_countedBytes_check", createMinimumCheckSql(countedBytes, 0)),
      // Backs the outstanding-reservation cap and the expired-hold collection, both of which lead with the
      // User on every reserve. No index leads with `reconciledAt`: nothing scans the ledger account-wide
      createIndex("storageLedger", [userId, reconciledAt]),
    ],
    schema: storageSchema,
  },
);

export type StorageLedgerEntryInStorage = typeof storageLedgerInStorage.$inferSelect;
