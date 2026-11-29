import { resourceSchema } from "#src/schema/resource/resourceSchema";
import { resourcesInResource } from "#src/schema/resource/resourcesInResource";
import { PROGRAM_PARTICIPANT_KEY_VALUE_MAX_LENGTH } from "#src/services/program/constants";
import { SECRET_TOKEN_HASH_LENGTH } from "#src/services/shared/constants";
import { sqliteTable } from "#src/sqliteTable";
import { createNormalizedStringSchema } from "@esposter/shared";
import { text, unique } from "drizzle-orm/sqlite-core";
import { createSelectSchema } from "drizzle-orm/zod";
import { v7 } from "uuid";
import { z } from "zod";

// One row per person in a program's audience.
// The key value is the participant's identity.
// So the unique constraint on the program and the key refuses a second row for someone who already has one.
export const programParticipantsInResource = sqliteTable(
  "programParticipants",
  {
    id: text()
      .primaryKey()
      .$defaultFn(() => v7()),
    // The audience key column's value for this participant. Never leaves the server or the owner's client
    keyValue: text().notNull(),
    // A non-secret stand-in for the participant, safe to publish.
    // The token is the bearer credential a survey write accepts.
    // So it can never be the identity a publishable dataset carries.
    publicId: text().notNull(),
    resourceId: text()
      .notNull()
      .references(() => resourcesInResource.id, { onDelete: "cascade" }),
    // The SHA-256 of the credential in the participant's link, never the credential itself.
    // The credential is shown once, when it is issued.
    // A survey response names its participant by this hash.
    // A regeneration replaces it, so the hash is unique on its own.
    tokenHash: text().notNull(),
  },
  {
    extraConfig: ({ keyValue, resourceId, tokenHash }) => [
      unique("programParticipants_resourceId_keyValue_unique").on(resourceId, keyValue),
      unique("programParticipants_tokenHash_unique").on(tokenHash),
    ],
    schema: resourceSchema,
  },
);

export type ProgramParticipantInResource = typeof programParticipantsInResource.$inferSelect;

export const selectProgramParticipantInResourceSchema = createSelectSchema(programParticipantsInResource, {
  id: () => z.uuidv7(),
  keyValue: (schema) => createNormalizedStringSchema(PROGRAM_PARTICIPANT_KEY_VALUE_MAX_LENGTH, schema),
  publicId: () => z.uuidv7(),
  resourceId: () => z.uuidv7(),
  tokenHash: () => z.hex().length(SECRET_TOKEN_HASH_LENGTH),
});
