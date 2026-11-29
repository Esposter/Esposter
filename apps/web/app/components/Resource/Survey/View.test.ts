// @vitest-environment nuxt
import type { useSurveyResponse } from "#src/composables/survey/useSurveyResponse";

import { surveySettingsSchema } from "#shared/models/resource/survey/SurveySettings";
import { DEFAULT_COMPLETED_MESSAGE, INVITE_ONLY_MESSAGE } from "#shared/services/resource/survey/constants";
import ResourceSurveyRunner from "#src/components/Resource/Survey/Runner.vue";
import ResourceSurveyView from "#src/components/Resource/Survey/View.vue";
import UiEmptyState from "#src/components/Ui/EmptyState.vue";
import { createSurveyTestDocument } from "#src/services/survey/createSurveyTestDocument.test";
import { createSurveyTestPage } from "#src/services/survey/createSurveyTestPage.test";
import { createSurveyTestQuestion } from "#src/services/survey/createSurveyTestQuestion.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { SurveyResponseMode } from "@esposter/db-schema";
import { mockNuxtImport, mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";
import { surveyRootPropsSchema } from "vue-survey-engine-headless";

const { clearSurveyResponseIdMock, saveSurveyResponseMock } = vi.hoisted(() => ({
  clearSurveyResponseIdMock: vi.fn<() => void>(),
  saveSurveyResponseMock: vi.fn<ReturnType<typeof useSurveyResponse>["saveSurveyResponse"]>(),
}));

// The page's own behaviour is under test, and the composable's persistence has its own suite, so the save is replaced
// At this seam and each test says whether the save persisted
mockNuxtImport("useSurveyResponse", () => () => ({
  clearSurveyResponseId: clearSurveyResponseIdMock,
  resumeSurveyResponse: () => Promise.resolve(undefined),
  saveSurveyResponse: saveSurveyResponseMock,
  seed: "",
}));

describe("resourceSurveyView", () => {
  const { trpcMsw } = setupMswTrpc();
  const id = v7();
  const name = "a";
  // A one-page survey, so its only button is the page's Complete
  const mockPublishedSurvey = (settings: object, completedHtml = "") => {
    trpcMsw.survey.readPublishedResourceContent.query(() => ({
      content: {
        document: {
          ...createSurveyTestDocument([createSurveyTestPage([createSurveyTestQuestion("first")])]),
          root: { props: surveyRootPropsSchema.parse({ backgroundImage: "", completedHtml }) },
        },
        settings: surveySettingsSchema.parse(settings),
      },
      name,
    }));
  };

  test("shows the closed message when the survey is not accepting responses", async () => {
    expect.hasAssertions();

    mockPublishedSurvey({ closedMessage: "b", isAcceptingResponses: false });
    const component = await mountSuspended(ResourceSurveyView, { props: { id } });
    await flushPromises();

    expect(component.findComponent(UiEmptyState).props("description")).toBe("b");
  });

  test("asks for the personal link when the survey is open to invited participants only", async () => {
    expect.hasAssertions();

    mockPublishedSurvey({ responseMode: SurveyResponseMode.Identified });
    const component = await mountSuspended(ResourceSurveyView, { props: { id } });
    await flushPromises();

    expect(component.findComponent(UiEmptyState).props("description")).toBe(INVITE_ONLY_MESSAGE);
  });

  test("thanks the respondent after a submit that persisted", async () => {
    expect.hasAssertions();

    saveSurveyResponseMock.mockResolvedValue(true);
    mockPublishedSurvey({});
    const component = await mountSuspended(ResourceSurveyView, { props: { id } });
    await flushPromises();
    await component.get("button").trigger("click");
    await flushPromises();

    expect(component.get("p").text()).toBe(DEFAULT_COMPLETED_MESSAGE);
    expect(clearSurveyResponseIdMock).toHaveBeenCalledExactlyOnceWith();
  });

  test("does not thank the respondent after a submit that did not persist", async () => {
    expect.hasAssertions();

    saveSurveyResponseMock.mockResolvedValue(false);
    mockPublishedSurvey({});
    const component = await mountSuspended(ResourceSurveyView, { props: { id } });
    await flushPromises();
    await component.get("button").trigger("click");
    await flushPromises();

    expect(component.findComponent(ResourceSurveyRunner).exists()).toBe(true);
    expect(component.find('[role="alert"]').exists()).toBe(true);
    expect(clearSurveyResponseIdMock).not.toHaveBeenCalled();
  });

  // The author's completion markup renders in this origin for anonymous respondents.
  // So its script never reaches the page.
  test("shows the author's completion message with its script removed", async () => {
    expect.hasAssertions();

    saveSurveyResponseMock.mockResolvedValue(true);
    mockPublishedSurvey({}, "<p>a</p><script></script>");
    const component = await mountSuspended(ResourceSurveyView, { props: { id } });
    await flushPromises();
    await component.get("button").trigger("click");
    await flushPromises();

    expect(component.find("script").exists()).toBe(false);
    expect(component.get("p").text()).toBe("a");
  });
});
