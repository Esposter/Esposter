import { excluded } from "#server/services/room/excluded";
import { getScopeKeys } from "@esposter/db";
import { usersToRoomsInMessage } from "@esposter/db-schema";
import { getTableColumns, isNotNull } from "drizzle-orm";

// A membership a removal left as a tombstone is revived by its conflict: the removal is cleared, and the row takes the
// Values a fresh membership is inserted with, so a rejoin reads as a new membership rather than the one that left.
// Every column is taken from the insert except the scope the conflict matches on, read off the table's own declaration,
// And the version and update time the database keeps itself. The set-where names only a tombstone, so a live membership
// Is left alone and a repeat insert raises no version
const SCOPE_KEYS = getScopeKeys(usersToRoomsInMessage);
const UNREVIVED_COLUMN_KEYS = new Set([...SCOPE_KEYS, "deletedAt", "updatedAt", "version"]);
const COLUMN_ENTRIES = Object.entries(getTableColumns(usersToRoomsInMessage));

export const getReviveMembershipConflict = () => ({
  set: {
    ...Object.fromEntries(
      COLUMN_ENTRIES.filter(([key]) => !UNREVIVED_COLUMN_KEYS.has(key)).map(
        ([key, column]) => [key, excluded(column)] as const,
      ),
    ),
    deletedAt: null,
  },
  setWhere: isNotNull(usersToRoomsInMessage.deletedAt),
  target: COLUMN_ENTRIES.filter(([key]) => SCOPE_KEYS.includes(key)).map(([, column]) => column),
});
