// @vitest-environment nuxt
import type { IssueProgramInvitesResult } from "#shared/models/resource/program/IssueProgramInvitesResult";
import type { ProgramStatusRow } from "#shared/models/resource/program/ProgramStatusRow";
import type { VueWrapper } from "@vue/test-utils";

import { DatasetProviderType } from "#shared/models/dataset/DatasetProviderType";
import { MimeType } from "#shared/models/file/MimeType";
import { surveySettingsSchema } from "#shared/models/resource/survey/SurveySettings";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import ResourceProgramStatus from "#src/components/Resource/Program/Status.vue";
import { useReadOpenResource } from "#src/composables/resource/useReadOpenResource";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { useSession } from "#src/services/auth/authClient.test";
import { createParticipantLinksCsv } from "#src/services/resource/program/createParticipantLinksCsv";
import { createProgramInviteHtml } from "#src/services/resource/program/createProgramInviteHtml";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useNotificationStore } from "#src/store/notification";
import { ResourceType, SurveyResponseMode } from "@esposter/db-schema";
import { downloadFile, generateSecretToken, RoutePath, takeOne } from "@esposter/shared";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { strToU8, unzipSync } from "fflate";
import { v7 } from "uuid";
import { assert, beforeEach, describe, expect, test, vi } from "vitest";
import { createSurveyDocument } from "vue-survey-engine-headless";

vi.mock(import("@esposter/shared"), async (importOriginal) => ({
  ...(await importOriginal()),
  downloadFile: vi.fn<typeof downloadFile>(),
}));

// Each guard answers before any file is built, so a refused export names what the owner must fix and downloads
// Nothing. The notices are the whole visible outcome, so they are what each test reads back
// Exporting issues links afresh, so an export waits on its confirm, which is the danger button naming the export
const confirmExport = async (component: VueWrapper) => {
  await flushPromises();
  const confirmButton = component
    .findAll(`button[data-variant="${UiButtonVariant.Danger}"]`)
    .find((candidate) => candidate.text() === "Export");
  assert.exists(confirmButton);
  await confirmButton.trigger("click");
  await flushPromises();
};
const findButton = (component: VueWrapper, label: string) => {
  const button = component.findAll("button").find((candidate) => candidate.text() === label);
  assert.exists(button);
  return button;
};
const getNotificationTitles = () => {
  const notificationStore = useNotificationStore();
  const { displayNotifications } = storeToRefs(notificationStore);
  return displayNotifications.value.map(({ title }) => title);
};
// The status a read answers with, for the rows and the partial flag a test sets
const createStatusResponse = (rows: ProgramStatusRow[], isRespondedPartial: boolean) => ({
  isParticipantsPartial: false,
  isRespondedPartial,
  rows,
});

// The blade renders inside the shell's Suspense boundary, which is what shows a skeleton while it resolves —
// So the blade awaits everything it renders from in setup rather than mounting empty behind its own flag
describe("resourceProgramStatus", () => {
  const { trpcMsw } = setupMswTrpc();
  const resourceId = v7();
  const resource = createResourceListItem({ id: resourceId, resourceType: ResourceType.Program });
  const keyValue = "keyValue";
  const statusRow: ProgramStatusRow = { addedAt: new Date(0), isResponded: true, keyValue };
  const keyColumn = "keyColumn";
  const surveyId = v7();
  const setSurveyMode = (responseMode: SurveyResponseMode) => {
    trpcMsw.survey.readResourceContent.query(() => ({
      document: createSurveyDocument(),
      settings: surveySettingsSchema.parse({ responseMode }),
    }));
  };

  beforeEach(async () => {
    // The blade reads its id off the resource page's route, which the auth middleware guards
    useSession.mockReturnValue({ data: ref({ user: { id: resource.userId } }) });
    Object.assign(useRouter().currentRoute.value.params, { id: resourceId });
    trpcMsw.resource.readResource.query(() => ({ ...resource, favorite: null, publication: null }));
    trpcMsw.program.readResourceContent.query(() => ({ emailId: "", keyColumn, surveyId }));
    setSurveyMode(SurveyResponseMode.Identified);
    // The page reads the row before any blade mounts, and a content load reads only the blob
    const { readResource } = useReadOpenResource();
    await readResource();
  });

  const setStatus = (isRespondedPartial: boolean) => {
    trpcMsw.program.readProgramStatus.query(() => createStatusResponse([statusRow], isRespondedPartial));
  };

  test("opens on the loaded status rows", async () => {
    expect.hasAssertions();

    setStatus(false);
    const component = await mountSuspended(ResourceProgramStatus, { route: RoutePath.Resource(resourceId) });

    expect(component.text()).toContain(keyValue);
    expect(component.text()).toContain("1 of 1 responded");
  });

  test.each([
    ["has no participant responses to match", []],
    ["leaves every participant awaiting", [{ ...statusRow, isResponded: false }]],
  ])("warns when an anonymous survey %s", async (_description, rows) => {
    expect.hasAssertions();

    setSurveyMode(SurveyResponseMode.Anonymous);
    trpcMsw.program.readProgramStatus.query(() => createStatusResponse(rows, false));
    const component = await mountSuspended(ResourceProgramStatus, { route: RoutePath.Resource(resourceId) });

    expect(component.text()).toContain("Anonymous mode drops participant tokens");
  });

  // A failed read is not an empty blade: the table is replaced by its error, and the retry reads the rows again
  test("shows the error and its retry when the status read fails", async () => {
    expect.hasAssertions();

    let isFailing = true;
    trpcMsw.program.readProgramStatus.query(() => {
      if (isFailing) throw TEST_TRPC_ERROR;
      return createStatusResponse([statusRow], false);
    });
    const component = await mountSuspended(ResourceProgramStatus, { route: RoutePath.Resource(resourceId) });

    expect(component.text()).toContain("The participants could not be loaded.");
    expect(component.text()).not.toContain("No participants yet");

    isFailing = false;
    await findButton(component, "Try again").trigger("click");
    await flushPromises();

    expect(component.text()).toContain(keyValue);
  });

  test("does not warn for identified surveys", async () => {
    expect.hasAssertions();

    setSurveyMode(SurveyResponseMode.Identified);
    setStatus(false);
    const component = await mountSuspended(ResourceProgramStatus, { route: RoutePath.Resource(resourceId) });

    expect(component.text()).not.toContain("Anonymous mode drops participant tokens");
  });

  // `isResponded` comes from a capped response scan, so past that cap a responder reads as awaiting. The count
  // Is the claim that breaks first — stated flat it is simply wrong, and the table beside it agrees with it
  test("says the responded count is a floor when the response read was capped", async () => {
    expect.hasAssertions();

    setStatus(true);
    const component = await mountSuspended(ResourceProgramStatus, { route: RoutePath.Resource(resourceId) });

    expect(component.text()).toContain("at least 1 of 1 responded");
    expect(component.get('[role="meter"]').attributes("aria-valuetext")).toBe("at least 100% responded");
    expect(component.text()).toContain("may have already responded");
  });

  // The mutation's answer is the only place a participant's token reaches the owner, and without the link it makes
  // An Identified survey cannot be answered at all
  test("hands the owner the links a run issues when they generate", async () => {
    expect.hasAssertions();

    const participants = [{ keyValue, token: generateSecretToken() }];
    setStatus(false);
    trpcMsw.program.generateProgramParticipants.mutation(() => ({ participants }));
    const component = await mountSuspended(ResourceProgramStatus, { route: RoutePath.Resource(resourceId) });
    const generateButton = component.findAll("button").find((button) => button.text() === "Generate participants");
    assert.exists(generateButton);
    // The click's last call is the status re-read after the download, so the test holds until it lands — a test
    // Ending at the download leaves that read in flight past msw's close, and its log races the worker's teardown
    const { promise: isStatusReread, resolve: onStatusReread } = Promise.withResolvers<void>();
    trpcMsw.program.readProgramStatus.query(() => {
      onStatusReread();
      return createStatusResponse([statusRow], false);
    });
    await generateButton.trigger("click");
    await isStatusReread;
    await flushPromises();

    expect(downloadFile).toHaveBeenCalledExactlyOnceWith(
      `${resource.name}-participants.csv`,
      createParticipantLinksCsv(keyColumn, surveyId, participants, window.location.origin),
      MimeType.Csv,
    );
  });

  // The invites are read server-side, since only the server holds each participant's token and audience row, and the
  // Zip is the file the owner sends each person, so it names the invites rather than an empty set
  test("exports each invited participant's personalized email as one zip", async () => {
    expect.hasAssertions();

    const token = generateSecretToken();
    const surveyPath = RoutePath.View(ResourceType.Survey, surveyId);
    const emailHtml = `<a href="${surveyPath}">Take it</a>`;
    const invite = { keyValue, row: { [keyColumn]: keyValue }, token };
    trpcMsw.program.readResourceContent.query(() => ({
      audience: { id: v7(), type: DatasetProviderType.Sheet },
      emailId: v7(),
      keyColumn,
      surveyId,
    }));
    // The click's last call is the invite read, so the test holds until it lands rather than ending with it in flight
    const { promise: isInviteRead, resolve: onInviteRead } = Promise.withResolvers<void>();
    trpcMsw.program.issueProgramInvites.mutation(() => {
      onInviteRead();
      return { emailHtml, invites: [invite], unmatchedCount: 0 };
    });
    setStatus(false);
    const component = await mountSuspended(ResourceProgramStatus, { route: RoutePath.Resource(resourceId) });
    const inviteButton = component.findAll("button").find((button) => button.text() === "Export invites");
    assert.exists(inviteButton);
    await inviteButton.trigger("click");
    await confirmExport(component);
    await isInviteRead;
    await flushPromises();

    const [fileName, invitesZip, mimeType] = takeOne(vi.mocked(downloadFile).mock.calls);
    assert.instanceOf(invitesZip, Uint8Array);

    expect([fileName, mimeType]).toStrictEqual([`${resource.name}-invites.zip`, "application/zip"]);
    expect(unzipSync(invitesZip)).toStrictEqual({
      [`${keyValue}.html`]: strToU8(createProgramInviteHtml(emailHtml, surveyPath, invite)),
    });
  });

  // The click's last call is the invite read, so the test holds until it lands rather than ending with it in flight
  const clickExportWithInvites = async (component: VueWrapper, label: string, invites: IssueProgramInvitesResult) => {
    const { promise: isInviteRead, resolve: onInviteRead } = Promise.withResolvers<void>();
    trpcMsw.program.issueProgramInvites.mutation(() => {
      onInviteRead();
      return invites;
    });
    await findButton(component, label).trigger("click");
    await confirmExport(component);
    await isInviteRead;
    await flushPromises();
  };

  test("names the bindings still missing and exports nothing", async () => {
    expect.hasAssertions();

    setStatus(false);
    const component = await mountSuspended(ResourceProgramStatus, { route: RoutePath.Resource(resourceId) });
    await findButton(component, "Export invites").trigger("click");
    await confirmExport(component);
    await flushPromises();

    expect(downloadFile).not.toHaveBeenCalled();
    expect(getNotificationTitles()).toStrictEqual([
      "Bind an email, an audience on the Setup blade before exporting invites",
    ]);
  });

  test("asks for participants to be generated before exporting invites", async () => {
    expect.hasAssertions();

    trpcMsw.program.readResourceContent.query(() => ({
      audience: { id: v7(), type: DatasetProviderType.Sheet },
      emailId: v7(),
      keyColumn,
      surveyId,
    }));
    trpcMsw.program.readProgramStatus.query(() => createStatusResponse([], false));
    const component = await mountSuspended(ResourceProgramStatus, { route: RoutePath.Resource(resourceId) });
    await findButton(component, "Export invites").trigger("click");
    await confirmExport(component);
    await flushPromises();

    expect(downloadFile).not.toHaveBeenCalled();
    expect(getNotificationTitles()).toStrictEqual(["Generate participants before exporting invites"]);
  });

  test("says no participant has an audience row when the invite read finds none", async () => {
    expect.hasAssertions();

    trpcMsw.program.readResourceContent.query(() => ({
      audience: { id: v7(), type: DatasetProviderType.Sheet },
      emailId: v7(),
      keyColumn,
      surveyId,
    }));
    setStatus(false);
    const component = await mountSuspended(ResourceProgramStatus, { route: RoutePath.Resource(resourceId) });
    await clickExportWithInvites(component, "Export invites", { emailHtml: "", invites: [], unmatchedCount: 0 });

    expect(downloadFile).not.toHaveBeenCalled();
    expect(getNotificationTitles()).toStrictEqual(["No participant has an audience row to invite"]);
  });

  test("says every participant has responded when there are no reminders to export", async () => {
    expect.hasAssertions();

    trpcMsw.program.readResourceContent.query(() => ({
      audience: { id: v7(), type: DatasetProviderType.Sheet },
      emailId: v7(),
      keyColumn,
      surveyId,
    }));
    setStatus(false);
    const component = await mountSuspended(ResourceProgramStatus, { route: RoutePath.Resource(resourceId) });
    await clickExportWithInvites(component, "Export reminders", { emailHtml: "", invites: [], unmatchedCount: 0 });

    expect(downloadFile).not.toHaveBeenCalled();
    expect(getNotificationTitles()).toStrictEqual([
      "Every participant has responded, so there are no reminders to export",
    ]);
  });

  // A participant past the audience read's cap has no row to fill, so the file is named as short rather than sent
  // Quietly without them
  test("names the participants left out of the file and still exports the rest", async () => {
    expect.hasAssertions();

    const invite = { keyValue, row: { [keyColumn]: keyValue }, token: generateSecretToken() };
    trpcMsw.program.readResourceContent.query(() => ({
      audience: { id: v7(), type: DatasetProviderType.Sheet },
      emailId: v7(),
      keyColumn,
      surveyId,
    }));
    setStatus(false);
    const component = await mountSuspended(ResourceProgramStatus, { route: RoutePath.Resource(resourceId) });
    await clickExportWithInvites(component, "Export invites", {
      emailHtml: "<p>Hello</p>",
      invites: [invite],
      unmatchedCount: 2,
    });

    expect(downloadFile).toHaveBeenCalledTimes(1);
    expect(getNotificationTitles()).toStrictEqual([
      "1 invite ready",
      "2 participants past the audience read limit were not exported",
    ]);
  });

  test("reports the reminders ready when the export is for those still awaiting", async () => {
    expect.hasAssertions();

    const invite = { keyValue, row: { [keyColumn]: keyValue }, token: generateSecretToken() };
    trpcMsw.program.readResourceContent.query(() => ({
      audience: { id: v7(), type: DatasetProviderType.Sheet },
      emailId: v7(),
      keyColumn,
      surveyId,
    }));
    setStatus(false);
    const component = await mountSuspended(ResourceProgramStatus, { route: RoutePath.Resource(resourceId) });
    await clickExportWithInvites(component, "Export reminders", {
      emailHtml: "<p>Hello</p>",
      invites: [invite],
      unmatchedCount: 0,
    });

    expect(downloadFile).toHaveBeenCalledTimes(1);
    expect(getNotificationTitles()).toStrictEqual(["1 reminder ready"]);
  });
});
