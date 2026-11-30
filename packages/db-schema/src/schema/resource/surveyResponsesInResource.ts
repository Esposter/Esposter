import { resourceSchema } from "#src/schema/resource/resourceSchema";
import { resourcesInResource } from "#src/schema/resource/resourcesInResource";
import { createIndex } from "#src/services/shared/createIndex";
import { sqliteTable } from "#src/sqliteTable";
import { integer, text } from "drizzle-orm/sqlite-core";
import { createSelectSchema } from "drizzle-orm/zod";
import { v7 } from "uuid";
import { z } from "zod";

// One respondent's answers to a survey.
// A draft is kept while they are still answering, and reads as submitted once they submit.
// The answers stay one JSON document, since no query reads inside them.
export const surveyResponsesInResource = sqliteTable(
  "surveyResponses",
  {
    id: text()
      .primaryKey()
      .$defaultFn(() => v7()),
    // Set while the respondent is still answering, and cleared once they submit
    isDraft: integer({ mode: "boolean" }).notNull().default(false),
    model: text({ mode: "json" }).notNull().default({}).$type<Record<string, unknown>>(),
    modelVersion: integer().notNull().default(0),
    // Resume position, tracked apart from `model` so a question named "pageNumber" can never collide with it.
    // 0 means the respondent never advanced past the first page.
    pageNumber: integer().notNull().default(0),
    // The SHA-256 of the program participant token an Identified response was given under, "" in Anonymous mode.
    // Only the hash is kept, so a response names its participant without holding the credential that opens it.
    participantTokenHash: text().notNull().default(""),
    resourceId: text()
      .notNull()
      .references(() => resourcesInResource.id, { onDelete: "cascade" }),
  },
  {
    extraConfig: ({ id, isDraft, resourceId }) => [
      // A survey's submitted responses are counted and listed oldest-first on id, which is creation order, and its
      // Deletion cascades through it
      createIndex("surveyResponses", [resourceId, isDraft, id]),
    ],
    schema: resourceSchema,
    scope: { columns: ["resourceId"] },
  },
);

export type SurveyResponseInResource = typeof surveyResponsesInResource.$inferSelect;

export const selectSurveyResponseInResourceSchema = createSelectSchema(surveyResponsesInResource, {
  id: () => z.uuidv7(),
  resourceId: () => z.uuidv7(),
});
