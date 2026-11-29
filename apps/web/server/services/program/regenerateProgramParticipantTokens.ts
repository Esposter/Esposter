import type { Context } from "#server/trpc/context";
import type { ProgramParticipantInResource } from "@esposter/db-schema";

import {
  PROGRAM_PARTICIPANT_REGENERATION_CHUNK_SIZE,
  PROGRAM_PARTICIPANT_WRITE_CONCURRENCY,
} from "#server/services/program/constants";
import { programParticipantsInResource, surveyResponsesInResource } from "@esposter/db-schema";
import { chunk, generateSecretToken, hashSecretToken, settleAll } from "@esposter/shared";
import { and, eq, exists, sql } from "drizzle-orm";

// Replaces each participant's credential with a new one.
// It also re-keys the responses it answered under to the new hash, so its answers stay its own.
// The two writes are one batch per chunk of participants, so they land together or not at all.
// The response write only matches once the participant write has landed.
// A participant whose credential moved since it was read matches nothing.
// So it is left as it is and is not in the result.
// The old credential stops working with the write.
export const regenerateProgramParticipantTokens = async (
  db: Context["db"],
  participants: Pick<ProgramParticipantInResource, "id" | "tokenHash">[],
): Promise<{ id: ProgramParticipantInResource["id"]; token: string }[]> => {
  // A chunk is two statements over its participants as one JSON array, so it costs one round trip rather than one per
  // Participant, and the chunks in flight are bounded
  const regenerations = await settleAll(
    chunk(participants, PROGRAM_PARTICIPANT_REGENERATION_CHUNK_SIZE).map((participantsChunk) => async () => {
      const regenerated = await Promise.all(
        participantsChunk.map(async ({ id, tokenHash }) => {
          const token = generateSecretToken();
          return { id, newTokenHash: await hashSecretToken(token), token, tokenHash };
        }),
      );
      const regenerationsJson = JSON.stringify(
        regenerated.map(({ id, newTokenHash, tokenHash }) => ({ id, newTokenHash, tokenHash })),
      );
      const regenerationId = sql`json_extract(regeneration.value, '$.id')`;
      const regenerationTokenHash = sql`json_extract(regeneration.value, '$.tokenHash')`;
      const regenerationNewTokenHash = sql`json_extract(regeneration.value, '$.newTokenHash')`;
      const [participantRows] = await db.batch([
        db
          .update(programParticipantsInResource)
          .set({ tokenHash: regenerationNewTokenHash })
          .from(sql`json_each(${regenerationsJson}) AS regeneration`)
          .where(
            and(
              eq(programParticipantsInResource.id, regenerationId),
              eq(programParticipantsInResource.tokenHash, regenerationTokenHash),
            ),
          )
          .returning({ id: sql<ProgramParticipantInResource["id"]>`${programParticipantsInResource.id}` }),
        db
          .update(surveyResponsesInResource)
          .set({ participantTokenHash: regenerationNewTokenHash })
          .from(sql`json_each(${regenerationsJson}) AS regeneration`)
          .where(
            and(
              eq(surveyResponsesInResource.participantTokenHash, regenerationTokenHash),
              exists(
                db
                  .select({ id: programParticipantsInResource.id })
                  .from(programParticipantsInResource)
                  .where(eq(programParticipantsInResource.tokenHash, regenerationNewTokenHash)),
              ),
            ),
          ),
      ]);
      const landedIds = new Set<ProgramParticipantInResource["id"]>();
      for (const { id } of participantRows) landedIds.add(id);
      return regenerated.filter(({ id }) => landedIds.has(id)).map(({ id, token }) => ({ id, token }));
    }),
    PROGRAM_PARTICIPANT_WRITE_CONCURRENCY,
  );
  return regenerations.flat();
};
