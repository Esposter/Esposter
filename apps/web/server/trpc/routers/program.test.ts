import type { Context } from "#server/trpc/context";
import type { TRPCRouter } from "#server/trpc/routers/index";
import type { ProgramResource } from "#shared/models/resource/program/ProgramResource";
import type { DecorateRouterRecord } from "@trpc/server/unstable-core-do-not-import";
import type { MjmlFlowNode, MjmlLeafNode } from "mjml-blocks";

import { ProgramStatusDatasetColumnName } from "#server/models/dataset/programStatus/ProgramStatusDatasetColumnName";
import { DANGLING_PROGRAM_BINDING_REASON } from "#server/services/program/constants";
import { createMockAuthSession } from "#server/trpc/createMockAuthSession.test";
import { createMockContext } from "#server/trpc/createMockContext.test";
import { createCallerFactory } from "#server/trpc/index";
import { AUDIENCE_KEY_COLUMN } from "#server/trpc/routers/constants.test";
import { createAudienceSheet } from "#server/trpc/routers/createAudienceSheet.test";
import { createBoundProgram } from "#server/trpc/routers/createBoundProgram.test";
import { createPublishedSurvey } from "#server/trpc/routers/createPublishedSurvey.test";
import { createSurvey } from "#server/trpc/routers/createSurvey.test";
import { createSurveyDocumentWith } from "#server/trpc/routers/createSurveyDocumentWith.test";
import { createSurveyResponse } from "#server/trpc/routers/createSurveyResponse.test";
import { datasetRouter } from "#server/trpc/routers/dataset";
import { emailRouter } from "#server/trpc/routers/email";
import { trpcRouter } from "#server/trpc/routers/index";
import { programRouter } from "#server/trpc/routers/program";
import { setupResourceSuite } from "#server/trpc/routers/setupResourceSuite.test";
import { sheetRouter } from "#server/trpc/routers/sheet";
import { surveyRouter } from "#server/trpc/routers/survey";
import { DatasetProviderType } from "#shared/models/dataset/DatasetProviderType";
import { EmailEditor } from "#shared/models/emailEditor/data/EmailEditor";
import { EmailNodeType } from "#shared/models/pageBuilder/EmailNodeType";
import { ProgramInviteScope } from "#shared/models/resource/program/ProgramInviteScope";
import { surveySettingsSchema } from "#shared/models/resource/survey/SurveySettings";
import { TEST_LABEL } from "#shared/services/pageBuilder/constants.test";
import {
  DatabaseEntityType,
  programParticipantsInResource,
  ResourceType,
  SurveyResponseMode,
  surveyResponsesInResource,
} from "@esposter/db-schema";
import {
  generateSecretToken,
  hashSecretToken,
  InvalidOperationError,
  MAX_READ_LIMIT,
  Operation,
  secretTokenSchema,
  takeOne,
} from "@esposter/shared";
import { MjmlNodeType } from "mjml-blocks";
import { v7 } from "uuid";
import { assert, beforeAll, describe, expect, test } from "vitest";
import { SurveyNodeType } from "vue-survey-engine-headless";

// The stored rows are what prove a concurrent or purged run left exactly the rows it should have
const readStoredParticipants = (db: Context["db"], programId: string) =>
  db.query.programParticipantsInResource.findMany({ where: { resourceId: { eq: programId } } });

const sortByKeyValue = <T extends { keyValue: string }>(items: T[]) =>
  items.toSorted((firstItem, secondItem) => firstItem.keyValue.localeCompare(secondItem.keyValue));

// The program-specific participant issuance and status join.
describe("programRouter", () => {
  const { getCaller, getMockContext } = setupResourceSuite(programRouter);
  let mockContext: Context;
  let caller: DecorateRouterRecord<TRPCRouter["program"]>;
  let datasetCaller: DecorateRouterRecord<TRPCRouter["dataset"]>;
  let emailCaller: DecorateRouterRecord<TRPCRouter["email"]>;
  let resourceCaller: DecorateRouterRecord<TRPCRouter["resource"]>;
  let sheetCaller: DecorateRouterRecord<TRPCRouter["sheet"]>;
  let surveyCaller: DecorateRouterRecord<TRPCRouter["survey"]>;
  const name = "name";
  const document = createSurveyDocumentWith([{ name: "a", type: SurveyNodeType.Rating }]);
  const settings = surveySettingsSchema.parse({});
  const identifiedSettings: typeof settings = { ...settings, responseMode: SurveyResponseMode.Identified };
  // Two blank key values, which are skipped.
  // Two distinct keys, one answered and one not, for the status to tell apart.
  const keyValues = ["", " ", "a", "b"];
  const keyValue = "keyValue";
  const danglingProgramBindingErrorMessage = new InvalidOperationError(
    Operation.Create,
    DatabaseEntityType.ProgramParticipant,
    DANGLING_PROGRAM_BINDING_REASON,
  ).message;
  // Every participant test starts from the same pair — an Identified survey and a program bound to it plus an
  // Audience sheet — and varies only the audience it issues against, or the survey's settings
  const setupIdentifiedProgram = async (audienceKeyValues = keyValues, surveySettings = identifiedSettings) => {
    const survey = await createPublishedSurvey(surveyCaller, name, { document, settings: surveySettings });
    const program = await createBoundProgram({
      keyValues: audienceKeyValues,
      name,
      programCaller: caller,
      sheetCaller,
      surveyId: survey.id,
    });
    return { program, survey };
  };

  beforeAll(() => {
    mockContext = getMockContext();
    caller = getCaller();
    datasetCaller = createCallerFactory(datasetRouter)(mockContext);
    emailCaller = createCallerFactory(emailRouter)(mockContext);
    resourceCaller = createCallerFactory(trpcRouter)(mockContext).resource;
    sheetCaller = createCallerFactory(sheetRouter)(mockContext);
    surveyCaller = createCallerFactory(surveyRouter)(mockContext);
  });

  test("saves and reads content", async () => {
    expect.hasAssertions();

    const newResource = await caller.createResource({ name });

    expect(newResource.resourceType).toBe(ResourceType.Program);

    const sheet = await createAudienceSheet(sheetCaller, name, keyValues);
    const survey = await surveyCaller.createResource({ name });
    const programResource: ProgramResource = {
      audience: { id: sheet.id, type: DatasetProviderType.Sheet },
      emailId: "",
      keyColumn: AUDIENCE_KEY_COLUMN,
      surveyId: survey.id,
    };
    await caller.saveResourceContent({
      content: programResource,
      contentVersion: newResource.contentVersion,
      id: newResource.id,
    });
    const content = await caller.readResourceContent({ id: newResource.id });

    expect(content).toStrictEqual(programResource);
  });

  test("generates one token per distinct audience key value", async () => {
    expect.hasAssertions();

    // The blank key values are skipped and the duplicates collapse, the padded one included — one token per distinct
    // Participant, since a key is read trimmed
    const { program } = await setupIdentifiedProgram([...keyValues, "a", "a "]);
    const { participants } = await caller.generateProgramParticipants({ id: program.id });

    expect(participants.map(({ keyValue: participantKeyValue }) => participantKeyValue)).toStrictEqual(["a", "b"]);

    // Tokens are 256-bit secrets, never derived from the key — a derivable token could be minted by anyone
    for (const { keyValue: participantKeyValue, token } of participants) {
      expect(token).not.toBe(participantKeyValue);
      expect(secretTokenSchema.safeParse(token).success).toBe(true);
    }
  });

  // A person past the audience read's cap is issued nothing, so the run says how many it could not see rather than
  // Letting the owner send links believing everyone has one
  test("reports the audience rows past the read cap", async () => {
    expect.hasAssertions();

    const audienceKeyValues = Array.from({ length: MAX_READ_LIMIT + 1 }, (_value, index) => String(index));
    const { program } = await setupIdentifiedProgram(audienceKeyValues);
    const { audienceTruncation, participants } = await caller.generateProgramParticipants({ id: program.id });

    expect(participants).toHaveLength(MAX_READ_LIMIT);
    expect(audienceTruncation?.hiddenRows).toBe(1);
  });

  test("generateProgramParticipants answers nothing on a repeat, since no credential is given twice", async () => {
    expect.hasAssertions();

    const { program } = await setupIdentifiedProgram();
    const { participants } = await caller.generateProgramParticipants({ id: program.id });
    const { participants: reissuedParticipants } = await caller.generateProgramParticipants({ id: program.id });

    // Re-running never rotates a token, since a rotated token would dead-link a link already sent out.
    // A stored credential is a hash, so the repeat has no credential to answer with.
    expect(participants.map((participant) => participant.keyValue)).toStrictEqual(["a", "b"]);
    expect(reissuedParticipants).toStrictEqual([]);
  });

  test("generateProgramParticipants issues one token per participant across concurrent runs", async () => {
    expect.hasAssertions();

    const { program } = await setupIdentifiedProgram();
    // Neither run sees the other's rows, so both try to issue every credential — the storage key is what makes one of
    // Them lose, and each participant is answered by the one run that won it
    const [{ participants }, { participants: concurrentParticipants }] = await Promise.all([
      caller.generateProgramParticipants({ id: program.id }),
      caller.generateProgramParticipants({ id: program.id }),
    ]);

    const storedParticipants = await readStoredParticipants(mockContext.db, program.id);

    expect(storedParticipants).toHaveLength(2);
    expect(participants.length + concurrentParticipants.length).toBe(storedParticipants.length);
  });

  test("generates only the missing tokens for a grown audience", async () => {
    expect.hasAssertions();

    const { program } = await setupIdentifiedProgram(["a"]);
    const { participants } = await caller.generateProgramParticipants({ id: program.id });
    const content = await caller.readResourceContent({ id: program.id });
    assert.exists(content?.audience);
    const grownSheet = await createAudienceSheet(sheetCaller, name, ["a", "b"]);
    await caller.saveResourceContent({
      content: { ...content, audience: { id: grownSheet.id, type: DatasetProviderType.Sheet } },
      contentVersion: program.contentVersion + 1,
      id: program.id,
    });
    const { participants: grownParticipants } = await caller.generateProgramParticipants({ id: program.id });

    // Only the participant the audience grew by is issued a credential, and the one already issued is not answered
    // Again
    expect(grownParticipants.map((participant) => participant.keyValue)).toStrictEqual(["b"]);
    expect(takeOne(participants).keyValue).toBe("a");
  });

  test("fails generate with dangling audience binding", async () => {
    expect.hasAssertions();

    const { program } = await setupIdentifiedProgram();
    const content = await caller.readResourceContent({ id: program.id });
    assert.exists(content?.audience);
    await sheetCaller.deleteResource({ id: content.audience.id });

    // The missing source never throws through — it surfaces as the program's own binding error
    await expect(caller.generateProgramParticipants({ id: program.id })).rejects.toThrowErrorMatchingInlineSnapshot(
      `[TRPCError: ${danglingProgramBindingErrorMessage}]`,
    );
  });

  // Every link issued opens the survey, so a survey that is gone would hand the owner links to nowhere
  test("fails generate with dangling survey binding", async () => {
    expect.hasAssertions();

    const { program, survey } = await setupIdentifiedProgram();
    await surveyCaller.deleteResource({ id: survey.id });

    await expect(caller.generateProgramParticipants({ id: program.id })).rejects.toThrowErrorMatchingInlineSnapshot(
      `[TRPCError: ${danglingProgramBindingErrorMessage}]`,
    );
  });

  test("fails generate with wrong user", async () => {
    expect.hasAssertions();

    const { program } = await setupIdentifiedProgram();
    const otherUserAuthSession = await createMockAuthSession(mockContext.db);

    await expect(
      createCallerFactory(programRouter)(await createMockContext(otherUserAuthSession)).generateProgramParticipants({
        id: program.id,
      }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[TRPCError: FORBIDDEN]`);
  });

  test("fails read status with wrong user", async () => {
    expect.hasAssertions();

    const { program } = await setupIdentifiedProgram();
    const otherUserAuthSession = await createMockAuthSession(mockContext.db);

    await expect(
      createCallerFactory(programRouter)(await createMockContext(otherUserAuthSession)).readProgramStatus({
        id: program.id,
      }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[TRPCError: FORBIDDEN]`);
  });

  test("reads status joining participants against responses", async () => {
    expect.hasAssertions();

    const { program, survey } = await setupIdentifiedProgram();
    const { participants } = await caller.generateProgramParticipants({ id: program.id });
    const [respondedParticipant, unrespondedParticipant] = participants;
    assert.exists(respondedParticipant);
    assert.exists(unrespondedParticipant);
    await createSurveyResponse(surveyCaller, survey.id, { a: 1 }, respondedParticipant.token);
    const { rows: statusRows } = await caller.readProgramStatus({ id: program.id });

    expect(
      statusRows.map(({ isResponded, keyValue: statusKeyValue }) => ({ isResponded, keyValue: statusKeyValue })),
    ).toStrictEqual([
      { isResponded: true, keyValue: respondedParticipant.keyValue },
      { isResponded: false, keyValue: unrespondedParticipant.keyValue },
    ]);
  });

  test("reads status without the participant credentials", async () => {
    expect.hasAssertions();

    // A distinctive key value so the token needle below cannot match something incidental
    const { program } = await setupIdentifiedProgram([keyValue]);
    const { participants } = await caller.generateProgramParticipants({ id: program.id });
    const participant = takeOne(participants);
    const { rows: statusRows } = await caller.readProgramStatus({ id: program.id });

    // The blade renders these three and nothing else. The token is the credential that responds on the
    // Participant's behalf and publicId is the dataset's identity, so a browser is handed neither
    expect(Object.keys(takeOne(statusRows)).toSorted()).toStrictEqual(["addedAt", "isResponded", "keyValue"]);
    expect(JSON.stringify(statusRows)).not.toContain(participant.token);
  });

  test("reads status with an anonymous-era responder", async () => {
    expect.hasAssertions();

    const { program, survey } = await setupIdentifiedProgram(["a"], settings);
    await caller.generateProgramParticipants({ id: program.id });
    // A response carrying no token carries nobody, so it is simply not a participant row
    await createSurveyResponse(surveyCaller, survey.id, { a: 1 });
    const { rows: statusRows } = await caller.readProgramStatus({ id: program.id });

    expect(statusRows.map(({ isResponded }) => isResponded)).toStrictEqual([false]);
  });

  // The content can name any survey id, so a response in another owner's survey is not the program's to read — even
  // One carrying the program's own token, which only that survey's owner could have stored
  test("reads status without another owner's survey responses", async () => {
    expect.hasAssertions();

    const otherUserAuthSession = await createMockAuthSession(mockContext.db);
    const foreignSurvey = await createCallerFactory(surveyRouter)(
      await createMockContext(otherUserAuthSession),
    ).createResource({ name });
    const program = await createBoundProgram({
      keyValues: [keyValue],
      name,
      programCaller: caller,
      sheetCaller,
      surveyId: foreignSurvey.id,
    });
    // Generating refuses a survey the owner cannot resolve, so the participant is stored as an earlier run left it
    const tokenHash = await hashSecretToken(generateSecretToken());
    await mockContext.db
      .insert(programParticipantsInResource)
      .values({ keyValue, publicId: v7(), resourceId: program.id, tokenHash });
    await mockContext.db
      .insert(surveyResponsesInResource)
      .values({ participantTokenHash: tokenHash, resourceId: foreignSurvey.id });
    const { rows: statusRows } = await caller.readProgramStatus({ id: program.id });

    expect(statusRows.map(({ isResponded }) => isResponded)).toStrictEqual([false]);
  });

  test("reads status with a deleted survey binding", async () => {
    expect.hasAssertions();

    const { program, survey } = await setupIdentifiedProgram(["a"]);
    const { participants } = await caller.generateProgramParticipants({ id: program.id });
    await mockContext.db
      .insert(surveyResponsesInResource)
      .values({ participantTokenHash: await hashSecretToken(takeOne(participants).token), resourceId: survey.id });
    await surveyCaller.deleteResource({ id: survey.id });
    const { rows: statusRows } = await caller.readProgramStatus({ id: program.id });

    // Participants persist and stay readable, and a binned survey's responses are gone with it — the fail-soft
    // Posture for dangling links
    expect(statusRows.map(({ isResponded }) => isResponded)).toStrictEqual([false]);
  });

  test("serves the status dataset without the audience key value or the participant token", async () => {
    expect.hasAssertions();

    // A distinctive key value so the "never leaks the participant list" assertion has a real needle
    const { program } = await setupIdentifiedProgram([keyValue]);
    const { participants } = await caller.generateProgramParticipants({ id: program.id });
    const participant = takeOne(participants);
    const dataset = await datasetCaller.readDataset({ id: program.id, type: DatasetProviderType.ProgramStatus });

    expect(dataset.columns.map(({ name: columnName }) => columnName)).toStrictEqual([
      ProgramStatusDatasetColumnName.Participant,
      ProgramStatusDatasetColumnName.AddedAt,
      ProgramStatusDatasetColumnName.Responded,
    ]);
    expect(dataset.rows.map((row) => row[ProgramStatusDatasetColumnName.Responded])).toStrictEqual([false]);
    // A dashboard bound to this dataset is publishable, so neither the participant list nor the token
    // May enter it — the token is the credential survey writes accept, so publishing it would let any
    // Viewer respond as that participant
    expect(JSON.stringify(dataset)).not.toContain(participant.keyValue);
    expect(JSON.stringify(dataset)).not.toContain(participant.token);
  });

  test("purges program participants with the program", async () => {
    expect.hasAssertions();

    const { program } = await setupIdentifiedProgram(["a"]);
    await caller.generateProgramParticipants({ id: program.id });
    // Delete is soft, so the partition survives the Recycle bin window — purge is what sweeps it
    await caller.deleteResource({ id: program.id });
    await resourceCaller.purgeResource({ id: program.id });
    // The program row is gone, so its participants can only be observed in the table itself
    const remainingParticipants = await readStoredParticipants(mockContext.db, program.id);

    expect(remainingParticipants).toStrictEqual([]);
  });

  test("a program keeps its reference to a deleted email", async () => {
    expect.hasAssertions();

    const { program } = await createInviteProgram();
    const readEmailId = async () => (await caller.readResourceContent({ id: program.id }))?.emailId;
    const emailId = await readEmailId();
    assert.exists(emailId);

    await resourceCaller.deleteResources({ ids: [emailId] });
    await resourceCaller.purgeResource({ id: emailId });
    const keptEmailId = await readEmailId();
    const { dependencies, missingDependencyCount } = await resourceCaller.readResourceReferences({ id: program.id });

    // The email's row and its content are gone, so the invite's reference to it is the only record left of it
    expect(keptEmailId).toBe(emailId);
    expect(dependencies.map(({ id }) => id)).not.toContain(emailId);
    expect(missingDependencyCount).toBe(1);
  });

  // A program bound to one email as its working copy holds it: a survey invite to the survey, or a button that links
  // Nowhere
  const createInviteProgram = async (linksSurvey = true, audienceKeyValues = ["a", "b"]) => {
    const survey = await createSurvey(surveyCaller, name, { document, settings: identifiedSettings });
    const sheet = await createAudienceSheet(sheetCaller, name, audienceKeyValues);
    const email = await emailCaller.createResource({ name });
    const invite: MjmlFlowNode | MjmlLeafNode = linksSurvey
      ? { props: { id: v7(), label: TEST_LABEL, surveyId: survey.id }, type: EmailNodeType.SurveyInvite }
      : { props: { content: TEST_LABEL, id: v7() }, type: MjmlNodeType.Button };
    await emailCaller.saveResourceContent({
      content: new EmailEditor({
        content: [
          {
            props: { children: [{ props: { children: [invite], id: v7() }, type: MjmlNodeType.Column }], id: v7() },
            type: MjmlNodeType.Section,
          },
        ],
        root: { props: { lang: "", title: "" } },
      }),
      contentVersion: email.contentVersion,
      id: email.id,
    });
    const program = await caller.createResource({ name });
    const programResource: ProgramResource = {
      audience: { id: sheet.id, type: DatasetProviderType.Sheet },
      emailId: email.id,
      keyColumn: AUDIENCE_KEY_COLUMN,
      surveyId: survey.id,
    };
    await caller.saveResourceContent({
      content: programResource,
      contentVersion: program.contentVersion,
      id: program.id,
    });
    return { program, survey };
  };

  test("invites refuse an email with no link to the survey, before reading the audience", async () => {
    expect.hasAssertions();

    const { program } = await createInviteProgram(false);

    await expect(
      caller.issueProgramInvites({ id: program.id, scope: ProgramInviteScope.All }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[TRPCError: Invalid operation: Read, name: Resource, the email has no link to the survey]`,
    );
  });

  test("invites issue each participant a new link that is the one stored, with the audience row", async () => {
    expect.hasAssertions();

    const { program } = await createInviteProgram();
    const { participants } = await caller.generateProgramParticipants({ id: program.id });
    const { emailHtml, invites, unmatchedCount } = await caller.issueProgramInvites({
      id: program.id,
      scope: ProgramInviteScope.All,
    });
    const storedParticipants = await readStoredParticipants(mockContext.db, program.id);
    const inviteTokenHashes = await Promise.all(invites.map(({ token }) => hashSecretToken(token)));

    expect(unmatchedCount).toBe(0);
    expect(emailHtml).toContain(TEST_LABEL);
    // The generated links are retired: an invite's link is a new credential, and it is the one the row now holds
    expect(sortByKeyValue(invites).map(({ token }) => token)).not.toStrictEqual(
      sortByKeyValue(participants).map(({ token }) => token),
    );
    expect(inviteTokenHashes.toSorted()).toStrictEqual(storedParticipants.map(({ tokenHash }) => tokenHash).toSorted());
    expect(sortByKeyValue(invites).map(({ row }) => row[AUDIENCE_KEY_COLUMN])).toStrictEqual(["a", "b"]);
  });

  // A key cell is read trimmed where a participant is issued, so the invite must match the padded cell to the same key
  test("invites a participant whose audience key cell is padded", async () => {
    expect.hasAssertions();

    const { program } = await createInviteProgram(true, ["  a"]);
    await caller.generateProgramParticipants({ id: program.id });
    const { invites, unmatchedCount } = await caller.issueProgramInvites({
      id: program.id,
      scope: ProgramInviteScope.All,
    });

    expect(unmatchedCount).toBe(0);
    expect(invites.map(({ keyValue: inviteKeyValue }) => inviteKeyValue)).toStrictEqual(["a"]);
  });

  test("reminders carry only the participants still awaiting a response", async () => {
    expect.hasAssertions();

    const { program, survey } = await createInviteProgram();
    const { participants } = await caller.generateProgramParticipants({ id: program.id });
    const responderToken = takeOne(
      participants.filter(({ keyValue: participantKeyValue }) => participantKeyValue === "a"),
    ).token;
    await mockContext.db
      .insert(surveyResponsesInResource)
      .values({ participantTokenHash: await hashSecretToken(responderToken), resourceId: survey.id });
    const { invites } = await caller.issueProgramInvites({ id: program.id, scope: ProgramInviteScope.Awaiting });

    // A responder gets no new link, so the one that answered it keeps working
    expect(invites.map(({ keyValue: inviteKeyValue }) => inviteKeyValue)).toStrictEqual(["b"]);
  });

  // A link already sent is retired by a new one, and the answer given under the old link still belongs to its
  // Participant
  test("regenerating a link retires the one it replaces and keeps the answer given under it", async () => {
    expect.hasAssertions();

    const { program, survey } = await setupIdentifiedProgram(["a"]);
    const { participants } = await caller.generateProgramParticipants({ id: program.id });
    const participant = takeOne(participants);
    await createSurveyResponse(surveyCaller, survey.id, { a: 1 }, participant.token);
    const regenerated = await caller.regenerateProgramParticipantToken({
      id: program.id,
      keyValue: participant.keyValue,
    });
    const storedParticipant = takeOne(await readStoredParticipants(mockContext.db, program.id));
    const { rows: statusRows } = await caller.readProgramStatus({ id: program.id });

    // The row holds only the new credential's hash, so the old link finds no participant to answer for
    expect(regenerated.token).not.toBe(participant.token);
    expect(storedParticipant.tokenHash).toBe(await hashSecretToken(regenerated.token));
    expect(statusRows.map(({ isResponded }) => isResponded)).toStrictEqual([true]);
  });
});
