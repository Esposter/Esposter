// @vitest-environment nuxt
import type { ResourceInResource } from "@esposter/db-schema";
import type { SurveyDocument } from "vue-survey-engine-headless";

import { surveySettingsSchema } from "#shared/models/resource/survey/SurveySettings";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import ResourceSurveyEditor from "#src/components/Resource/Survey/Editor.vue";
import { useReadOpenResource } from "#src/composables/resource/useReadOpenResource";
import { useSurveyCreatorCommands } from "#src/composables/survey/useSurveyCreatorCommands";
import { EditorFindingSeverity } from "#src/models/editor/EditorFindingSeverity";
import { ResourceSaveState } from "#src/models/resource/ResourceSaveState";
import { createSurveyTestDocument } from "#src/services/survey/createSurveyTestDocument.test";
import { createSurveyTestPage } from "#src/services/survey/createSurveyTestPage.test";
import { createSurveyTestQuestion } from "#src/services/survey/createSurveyTestQuestion.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useAlertStore } from "#src/store/alert";
import { useResourceStore } from "#src/store/resource/index";
import { useSurveyCreatorStore } from "#src/store/survey/creator";
import { ResourceType } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { v7 } from "uuid";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { checkSurveyDocument } from "vue-survey-engine-headless";

const { sweepMock, trackMock } = vi.hoisted(() => ({
  sweepMock: vi.fn<(document: SurveyDocument) => void>(),
  trackMock: vi.fn<(document: SurveyDocument) => void>(),
}));

// The file sweep is covered by useSurveyFiles's own suite, so it is mocked at its seam here
vi.mock(import("#src/composables/survey/useSurveyFiles"), () => ({
  useSurveyFiles: () => ({
    sweep: sweepMock,
    track: trackMock,
    upload: vi.fn<() => Promise<string | undefined>>(),
    uploadPicked: vi.fn<() => Promise<void>>(),
  }),
}));

describe("resourceSurveyEditor", () => {
  const { trpcMsw } = setupMswTrpc();
  const resourceId = v7();
  const surveyDocument = createSurveyTestDocument([createSurveyTestPage([createSurveyTestQuestion("a")])]);
  const createResource = (contentVersion = 0) =>
    createResourceListItem({ contentVersion, id: resourceId, resourceType: ResourceType.Survey });
  // Typed with the input the handler receives, so a test can assert what a save actually wrote
  let saveResourceContent: ReturnType<typeof vi.fn<(options: { input: { content: unknown } }) => ResourceInResource>>;

  beforeEach(async () => {
    sweepMock.mockClear();
    trackMock.mockClear();
    Object.assign(useRouter().currentRoute.value.params, { id: resourceId });
    saveResourceContent = vi.fn<(options: { input: { content: unknown } }) => ResourceInResource>(() =>
      createResource(1),
    );
    trpcMsw.resource.readResource.query(() => ({ ...createResource(), favorite: null, publication: null }));
    trpcMsw.survey.readResourcePublication.query(() => undefined);
    trpcMsw.survey.readResourceContent.query(() => ({
      document: surveyDocument,
      settings: surveySettingsSchema.parse({}),
    }));
    trpcMsw.survey.saveResourceContent.mutation(saveResourceContent);
    const { readResource } = useReadOpenResource();
    await readResource();
  });

  test("the loaded document is the one the creator holds, and its files are tracked", async () => {
    expect.hasAssertions();

    await mountSuspended(ResourceSurveyEditor);
    const surveyCreatorStore = useSurveyCreatorStore();
    const { document: creatorDocument } = storeToRefs(surveyCreatorStore);

    expect(creatorDocument.value).toStrictEqual(surveyDocument);
    expect(trackMock).toHaveBeenCalledExactlyOnceWith(surveyDocument);
  });

  // Mounting resets the route, so the edit's resource is named once the blade is up, as the autosave suite does
  test("a document the survey check refuses is not saved, and its first issue is shown", async () => {
    expect.hasAssertions();

    await mountSuspended(ResourceSurveyEditor);
    Object.assign(useRouter().currentRoute.value.params, { id: resourceId });
    const surveyCreatorStore = useSurveyCreatorStore();
    const { document: creatorDocument } = storeToRefs(surveyCreatorStore);
    // Two questions sharing a name is a refusal the check reports, which no creator edit leaves in the document
    const duplicateDocument = createSurveyTestDocument([
      createSurveyTestPage([createSurveyTestQuestion("a"), createSurveyTestQuestion("a")]),
    ]);
    const [firstIssue] = checkSurveyDocument(duplicateDocument);
    const alertStore = useAlertStore();
    const { alerts } = storeToRefs(alertStore);
    creatorDocument.value = duplicateDocument;
    // The autosave debounce runs on the real clock, so the wait is for the alert that the refusal raises. The alert
    // Store pushes into its list, so the wait reads the length, which a push changes, rather than watching the ref
    await until(() => alerts.value.length > 0).toBe(true);

    expect(alerts.value.map(({ text }) => text)).toStrictEqual([`${firstIssue?.pointer}: ${firstIssue?.message}`]);
    expect(saveResourceContent).not.toHaveBeenCalled();
  });

  test("a refused save leaves the findings in view", async () => {
    expect.hasAssertions();

    await mountSuspended(ResourceSurveyEditor);
    Object.assign(useRouter().currentRoute.value.params, { id: resourceId });
    const surveyCreatorStore = useSurveyCreatorStore();
    const { document: creatorDocument } = storeToRefs(surveyCreatorStore);
    const resourceStore = useResourceStore();
    const { saveState } = storeToRefs(resourceStore);
    const findings = useSurveyCreatorFindings();
    const duplicateQuestion = createSurveyTestQuestion("a");
    const duplicateDocument = createSurveyTestDocument([
      createSurveyTestPage([createSurveyTestQuestion("a"), duplicateQuestion]),
    ]);
    const issues = checkSurveyDocument(duplicateDocument);
    creatorDocument.value = duplicateDocument;
    // The refusal and the findings each settle on the real clock's debounce, so the wait is for what both leave behind
    await until(() => saveState.value === ResourceSaveState.Failed && findings.value.length > 0).toBe(true);

    expect(findings.value).toStrictEqual([
      {
        message: takeOne(issues, 0).message,
        nodeId: duplicateQuestion.props.id,
        severity: EditorFindingSeverity.Error,
      },
    ]);
    expect(creatorDocument.value).toStrictEqual(duplicateDocument);
    expect(saveResourceContent).not.toHaveBeenCalled();
    expect(saveState.value).toBe(ResourceSaveState.Failed);
  });

  test("closing the editor sweeps the document as it stands, once", async () => {
    expect.hasAssertions();

    const component = await mountSuspended(ResourceSurveyEditor);
    const surveyCreatorStore = useSurveyCreatorStore();
    const { document: creatorDocument } = storeToRefs(surveyCreatorStore);
    const { updateRootProps } = useSurveyCreatorCommands();
    updateRootProps({ title: "a" });
    component.unmount();

    expect(sweepMock).toHaveBeenCalledExactlyOnceWith(creatorDocument.value);
  });
});
