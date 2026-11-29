import type { ProgramStatusParticipantRow } from "#server/models/program/ProgramStatusParticipantRow";
import type { Context } from "#server/trpc/context";
import type { programParticipantsInResource, ResourceInResource } from "@esposter/db-schema";

import { getLiveSurveyWhere } from "#server/services/survey/getLiveSurveyWhere";
import { readSurveyResponseEntities } from "#server/services/survey/readSurveyResponseEntities";
import { MAX_READ_LIMIT } from "@esposter/shared";

// The canonical participants × responses join, purpose-built rather than routed through a generic join engine.
// A response with no matching participant (an anonymous-era row) carries nobody, so it never appears here. The caller
// reads the participants and the survey id once, since it holds them already in most places this join runs
export const readProgramStatusRows = async (
  db: Context["db"],
  { userId }: Pick<ResourceInResource, "userId">,
  participants: (typeof programParticipantsInResource.$inferSelect)[],
  surveyId: string | undefined,
): Promise<{ isParticipantsPartial: boolean; isRespondedPartial: boolean; rows: ProgramStatusParticipantRow[] }> => {
  // The participant read is capped and has no cursor, so a read that filled the cap may be cut short, and the caller is
  // told the same way it is told about a capped response scan
  const isParticipantsPartial = participants.length >= MAX_READ_LIMIT;
  const respondedTokenHashes = new Set<string>();
  // The response read is capped, and a token past that cap is indistinguishable from one that never responded —
  // So a truncated read under-reports `isResponded` rather than failing. The caller is told, because "3 of 900
  // Responded" is a claim the surface cannot make honestly without knowing whether it saw every response
  let isRespondedPartial = false;
  // A deleted or unbound survey leaves the participants readable with nothing responded — the same
  // Fail-soft posture as every dangling reference. Only a live survey the program's owner also owns. The program can
  // name any survey id, and another owner's responses are theirs to read — nor could one ever match, since only the
  // survey owner's programs issue its tokens. A binned survey is gone to every binding, as it is to the respondent its
  // links open on
  const survey = surveyId
    ? await db.query.resourcesInResource.findFirst({
        columns: { id: true },
        where: { ...getLiveSurveyWhere(surveyId), userId: { eq: userId } },
      })
    : undefined;
  if (survey) {
    const { hasMore, surveyResponses } = await readSurveyResponseEntities(db, survey.id);
    isRespondedPartial = hasMore;
    for (const { participantTokenHash } of surveyResponses)
      if (participantTokenHash) respondedTokenHashes.add(participantTokenHash);
  }
  // The token's hash is what the join matches on, never something it carries out — no consumer of this row has any
  // Use for the credential or its hash
  return {
    isParticipantsPartial,
    isRespondedPartial,
    rows: participants.map(({ createdAt, keyValue, publicId, tokenHash }) => ({
      addedAt: createdAt,
      isResponded: respondedTokenHashes.has(tokenHash),
      keyValue,
      publicId,
    })),
  };
};
