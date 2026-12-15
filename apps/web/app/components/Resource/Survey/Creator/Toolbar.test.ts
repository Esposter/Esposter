// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { createSurveyDocument } from "#src/components/Resource/Survey/Creator/createSurveyDocument.test";
import ResourceSurveyCreatorToolbar from "#src/components/Resource/Survey/Creator/Toolbar.vue";
import { useSurveyCreatorStore } from "#src/store/survey/creator";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test } from "vitest";
import { surveyDocumentSchema, SurveyNodeType } from "vue-survey-engine-headless";

describe("resourceSurveyCreatorToolbar", () => {
  test("undo and redo are disabled on a freshly loaded survey", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { load } = surveyCreatorStore;
    load(createSurveyDocument({ backgroundImage: "" }));
    const component = await mountSuspendedInHost(ResourceSurveyCreatorToolbar);

    expect(component.get('[aria-label="Undo"]').attributes("aria-disabled")).toBe("true");
    expect(component.get('[aria-label="Redo"]').attributes("aria-disabled")).toBe("true");
  });

  test("the Preview choice makes the store preview the survey, and Design takes it back", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { isPreview } = storeToRefs(surveyCreatorStore);
    const { load } = surveyCreatorStore;
    load(
      surveyDocumentSchema.parse({
        content: [{ props: { children: [], enableIf: "", id: "id" }, type: SurveyNodeType.Page }],
        root: { props: { backgroundImage: "" } },
      }),
    );
    const component = await mountSuspendedInHost(ResourceSurveyCreatorToolbar);

    await component.get('[aria-label="Preview"]').trigger("click");

    expect(isPreview.value).toBe(true);

    await component.get('[aria-label="Design"]').trigger("click");

    expect(isPreview.value).toBe(false);
  });

  test("import, Export and Clear are in the overflow menu", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { load } = surveyCreatorStore;
    load(createSurveyDocument({ backgroundImage: "" }));
    const component = await mountSuspendedInHost(ResourceSurveyCreatorToolbar);

    expect(component.find('[aria-label="Import"]').exists()).toBe(false);
    expect(component.find('[aria-label="Export"]').exists()).toBe(false);
    expect(component.find('[aria-label="Clear"]').exists()).toBe(false);

    await component.get('[aria-label="More Survey actions"]').trigger("keydown", { key: "ArrowDown" });
    await flushPromises();

    expect(component.findAll('[role="menuitem"]').map((item) => item.text())).toStrictEqual([
      "Import",
      "Export",
      "Clear",
    ]);
  });
});
