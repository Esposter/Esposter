import { createUniquePrimitiveArraySchema } from "@esposter/shared";
import { z } from "zod";

// The keys one read answers, so a batch the client marks as changed stays one bounded statement
export const MAX_DERIVED_FIELDS_KEYS_PER_READ = 100;
// The tables a read of derived fields answers for, by their database names
export const DERIVED_FIELDS_TABLE_NAMES = ["post_posts"] as const;
export type DerivedFieldsTableName = (typeof DERIVED_FIELDS_TABLE_NAMES)[number];

export const readDerivedFieldsInputSchema = z.object({
  keys: createUniquePrimitiveArraySchema(z.uuidv7()).min(1).max(MAX_DERIVED_FIELDS_KEYS_PER_READ),
  table: z.enum(DERIVED_FIELDS_TABLE_NAMES),
});
export type ReadDerivedFieldsInput = z.infer<typeof readDerivedFieldsInputSchema>;
