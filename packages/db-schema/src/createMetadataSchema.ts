import { createVersionSchema } from "#src/createVersionSchema";
import { integer } from "drizzle-orm/sqlite-core";

// The version of a row the server does not hold yet: a default answered for an absent row, or a placeholder a client
// Creates before the server answers. Stored versions are never negative, so this is below every one, and the row's
// First arrival applies
export const NO_ROW_VERSION = -1;

export const createMetadataSchema = () => ({
  createdAt: integer({ mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  deletedAt: integer({ mode: "timestamp_ms" }),
  updatedAt: integer({ mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
  ...createVersionSchema(),
});
