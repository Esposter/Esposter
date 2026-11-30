import type { AuthedContext } from "#server/models/auth/AuthedContext";
import type { IssueProgramInvitesResult } from "#shared/models/resource/program/IssueProgramInvitesResult";
import type { ProgramInvite } from "#shared/models/resource/program/ProgramInvite";
import type { ColumnValue } from "#shared/models/resource/sheet/column/ColumnValue";
import type { ResourceInResource } from "@esposter/db-schema";

import { compileEmailContent } from "#server/services/emailEditor/compileEmailContent";
import { getAudienceKeyValue } from "#server/services/program/getAudienceKeyValue";
import { getDanglingProgramBindingError } from "#server/services/program/getDanglingProgramBindingError";
import { readProgramAudienceDataset } from "#server/services/program/readProgramAudienceDataset";
import { readProgramBinding } from "#server/services/program/readProgramBinding";
import { readProgramParticipantEntities } from "#server/services/program/readProgramParticipantEntities";
import { readProgramStatusRows } from "#server/services/program/readProgramStatusRows";
import { regenerateProgramParticipantTokens } from "#server/services/program/regenerateProgramParticipantTokens";
import { readOwnedResource } from "#server/services/resource/readOwnedResource";
import { readResourceContent } from "#server/services/resource/readResourceContent";
import { getInvalidOperationError } from "#server/trpc/guards/getInvalidOperationError";
import { emailEditorSchema } from "#shared/models/emailEditor/data/EmailEditor";
import { ProgramInviteScope } from "#shared/models/resource/program/ProgramInviteScope";
import { DatabaseEntityType, ResourceType } from "@esposter/db-schema";
import { Operation, RoutePath } from "@esposter/shared";

// The invite export: the bound email as compiled, and one invite per participant the scope selects, each issued a new
// Link. A link cannot be read back once issued, so the export issues the links it carries, and the links already sent
// To those participants stop working. Owner-only, and the one answer that carries links, which reaches the owner alone
export const issueProgramInvites = async (
  ctx: AuthedContext,
  program: ResourceInResource,
  scope: ProgramInviteScope,
): Promise<IssueProgramInvitesResult> => {
  const { audience, emailId, keyColumn, surveyId } = await readProgramBinding(program.id);
  // The invite export also sends the bound email, which a program can be bound without
  if (!emailId) throw getDanglingProgramBindingError();
  const [email, emailContent, survey] = await Promise.all([
    readOwnedResource(ctx, emailId, ResourceType.Email),
    readResourceContent(emailEditorSchema, emailId),
    readOwnedResource(ctx, surveyId, ResourceType.Survey),
  ]);
  if (!email || !emailContent || !survey) throw getDanglingProgramBindingError();
  // The email as the server compiles it from its stored working copy, the same compile the publish and the personalised
  // Export run, since no working copy holds html of its own
  const emailHtml = (await compileEmailContent(emailContent)).match(
    (html) => html,
    (error) => {
      throw getInvalidOperationError(Operation.Read, DatabaseEntityType.Resource, error.message);
    },
  );
  // An invite whose button points nowhere would send every participant to a survey they cannot answer, so the
  // Email is refused before the audience or the participants are read
  const surveyPath = RoutePath.View(ResourceType.Survey, surveyId);
  if (!emailHtml.includes(surveyPath))
    throw getInvalidOperationError(Operation.Read, DatabaseEntityType.Resource, "the email has no link to the survey");
  const [audienceDataset, participants] = await Promise.all([
    readProgramAudienceDataset(ctx, audience),
    readProgramParticipantEntities(ctx.db, program.id),
  ]);
  const { rows: statusRows } = await readProgramStatusRows(ctx.db, program, participants, surveyId);
  const respondedKeyValues = new Set(
    statusRows.filter(({ isResponded }) => isResponded).map(({ keyValue }) => keyValue),
  );
  const keyValueRowMap = new Map<string, Record<string, ColumnValue>>();
  for (const row of audienceDataset.rows) {
    const keyValue = getAudienceKeyValue(row[keyColumn]);
    // The first row a key names is the one its invite carries, so a later row with the same key is left out
    if (keyValue && !keyValueRowMap.has(keyValue)) keyValueRowMap.set(keyValue, row);
  }
  const scopedParticipants = participants.filter(
    ({ keyValue }) => scope !== ProgramInviteScope.Awaiting || !respondedKeyValues.has(keyValue),
  );
  const idTokenMap = new Map(
    (
      await regenerateProgramParticipantTokens(
        ctx.db,
        scopedParticipants.filter(({ keyValue }) => keyValueRowMap.has(keyValue)),
      )
    ).map(({ id, token }) => [id, token]),
  );
  const invites: ProgramInvite[] = [];
  for (const { id, keyValue } of scopedParticipants) {
    const row = keyValueRowMap.get(keyValue);
    const token = idTokenMap.get(id);
    if (row && token) invites.push({ keyValue, row, token });
  }
  return { emailHtml, invites, unmatchedCount: scopedParticipants.length - invites.length };
};
