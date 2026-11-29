import type { DerivedRow } from "#src/models/derived/DerivedRow";

import { DerivedKind } from "#src/models/derived/DerivedKind";
import { DerivedPrediction } from "#src/models/derived/DerivedPrediction";
import { messageSchema } from "#src/schema/message/messageSchema";
import { derived } from "#src/services/derived/derived";
import { createRoomUserColumns } from "#src/services/message/createRoomUserColumns";
import { createExactLengthCheckSql } from "#src/services/shared/createExactLengthCheckSql";
import { createMinimumCheckSql } from "#src/services/shared/createMinimumCheckSql";
import { createTombstoneIndex } from "#src/services/tombstone/createTombstoneIndex";
import { sqliteTable } from "#src/sqliteTable";
import { SECRET_TOKEN_LENGTH, secretTokenSchema } from "@esposter/shared";
import { sql } from "drizzle-orm";
import { check, index, integer, text } from "drizzle-orm/sqlite-core";
import { createSelectSchema } from "drizzle-orm/zod";
import { z } from "zod";

export const invitesInMessage = sqliteTable(
  "invites",
  {
    // Null = never expires (timestamps have no empty value, unlike numbers/strings)
    expiresAt: integer({ mode: "timestamp_ms" }),
    // The code a link carries: a 256-bit secret from `generateSecretToken`.
    // An invite is shared rather than held, so the code must be unguessable.
    // The room's admins read it back to share it
    id: text().primaryKey(),
    // 0 = unlimited uses — the numeric empty sentinel, stored as-is so it propagates end-to-end
    maxUses: integer().notNull().default(0),
    ...createRoomUserColumns(),
    uses: derived(
      { inputs: [], kind: DerivedKind.Counter, prediction: DerivedPrediction.AnswerOnly },
      integer().notNull().default(0),
    ),
  },
  {
    extraConfig: ({ deletedAt, id, maxUses, roomId, uses }) => [
      check("invites_id_length_check", createExactLengthCheckSql(id, SECRET_TOKEN_LENGTH)),
      check("invites_maxUses_check", createMinimumCheckSql(maxUses, 0)),
      check("invites_uses_check", createMinimumCheckSql(uses, 0)),
      check("invites_uses_maxUses_check", sql`${maxUses} = 0 OR ${uses} <= ${maxUses}`),
      // A room's invite list pages newest first, so the index leads with the room and orders the rest as the read does.
      // The room's deletion cascades through the same leading column
      index("invites_roomId_createdAt_id_index").on(roomId, sql`"createdAt" DESC`, sql`"id" DESC`),
      createTombstoneIndex("invites", deletedAt),
    ],
    schema: messageSchema,
    scope: { columns: ["id", "roomId"], secretColumns: ["id"] },
  },
);

export type InviteInMessage = DerivedRow<typeof invitesInMessage.$inferSelect>;

export const selectInviteInMessageSchema = createSelectSchema(invitesInMessage, {
  id: () => secretTokenSchema,
  roomId: () => z.uuidv7(),
});
