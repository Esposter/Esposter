import type { AuthedContext } from "#server/models/auth/AuthedContext";
import type { GeneratedProgramParticipants } from "#shared/models/resource/program/GeneratedProgramParticipants";
import type { ResourceInResource } from "@esposter/db-schema";

import { PROGRAM_PARTICIPANT_WRITE_CONCURRENCY } from "#server/services/program/constants";
import { getDanglingProgramBindingError } from "#server/services/program/getDanglingProgramBindingError";
import { readProgramAudienceDataset } from "#server/services/program/readProgramAudienceDataset";
import { readProgramBinding } from "#server/services/program/readProgramBinding";
import { readProgramParticipantEntities } from "#server/services/program/readProgramParticipantEntities";
import { readOwnedResource } from "#server/services/resource/readOwnedResource";
import { getDatasetTruncation } from "#shared/services/dataset/getDatasetTruncation";
import { getRowsPerStatement } from "@esposter/db";
import {
  PROGRAM_PARTICIPANT_KEY_VALUE_MAX_LENGTH,
  programParticipantsInResource,
  ResourceType,
} from "@esposter/db-schema";
import { chunk, generateSecretToken, hashSecretToken, normalizeString, settleAll } from "@esposter/shared";
import { v7 } from "uuid";

// Idempotent by the audience key value: re-running after the audience grows issues only the missing participants and
// Never replaces an existing credential, because a replaced one would dead-link a link already sent out. The guarantee
// Is the unique constraint on the program and the key, not this read-then-write
export const generateProgramParticipants = async (
  ctx: AuthedContext,
  programId: ResourceInResource["id"],
): Promise<GeneratedProgramParticipants> => {
  const { audience, keyColumn, surveyId } = await readProgramBinding(programId);
  // Every link issued opens the survey, so a survey that is gone would hand the owner links to nowhere. The two reads
  // Are independent, so they overlap
  const [audienceDataset, survey] = await Promise.all([
    readProgramAudienceDataset(ctx, audience),
    readOwnedResource(ctx, surveyId, ResourceType.Survey),
  ]);
  const { columns, rows } = audienceDataset;
  if (!survey || !columns.some(({ name }) => name === keyColumn)) throw getDanglingProgramBindingError();
  // The capped page is a warm cache, never the source of truth — a participant past the cap is simply one
  // This read did not see, and the insert below still refuses to issue them a second credential
  const existingParticipants = await readProgramParticipantEntities(ctx.db, programId);
  const existingKeyValues = new Set(existingParticipants.map(({ keyValue }) => keyValue));
  // One credential per distinct key value — the same recipient twice in the audience is one participant
  const newKeyValues = new Set<string>();
  for (const row of rows) {
    const cell = row[keyColumn];
    // A cell is normalised as the regenerate input is, so a padded cell and its bare key are one participant
    const keyValue = typeof cell === "string" ? normalizeString(cell) : "";
    // A cell longer than any identifier is not a key, so it is left out rather than issued a credential no later
    // Request could name
    if (keyValue && keyValue.length <= PROGRAM_PARTICIPANT_KEY_VALUE_MAX_LENGTH && !existingKeyValues.has(keyValue))
      newKeyValues.add(keyValue);
  }
  // Only the hash is stored. The credential leaves in this run's answer alone, and no later read can return it again
  const issuedParticipants = await Promise.all(
    Array.from(newKeyValues, async (keyValue) => {
      const token = generateSecretToken();
      return { keyValue, token, tokenHash: await hashSecretToken(token) };
    }),
  );
  // The batches are independent, so they run a bounded number at a time. A participant another run claimed first
  // Conflicts and is left out of this answer: that run issued its credential, and its owner was answered with it
  const insertedKeyValueBatches = await settleAll(
    chunk(issuedParticipants, getRowsPerStatement(programParticipantsInResource)).map((batch) => async () => {
      const insertedParticipants = await ctx.db
        .insert(programParticipantsInResource)
        .values(
          batch.map(({ keyValue, tokenHash }) => ({ keyValue, publicId: v7(), resourceId: programId, tokenHash })),
        )
        .onConflictDoNothing()
        .returning({ keyValue: programParticipantsInResource.keyValue });
      return insertedParticipants.map(({ keyValue }) => keyValue);
    }),
    PROGRAM_PARTICIPANT_WRITE_CONCURRENCY,
  );
  const insertedKeyValues = new Set(insertedKeyValueBatches.flat());
  const audienceTruncation = getDatasetTruncation(audienceDataset);
  return {
    ...(audienceTruncation && { audienceTruncation }),
    participants: issuedParticipants
      .filter(({ keyValue }) => insertedKeyValues.has(keyValue))
      .map(({ keyValue, token }) => ({ keyValue, token })),
  };
};
