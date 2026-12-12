// @vitest-environment nuxt
import type { VueWrapper } from "@vue/test-utils";
import type { surveyDocumentSchema } from "vue-survey-engine-headless";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSurveyCreatorCanvas from "#src/components/Resource/Survey/Creator/Canvas/Index.vue";
import { createSurveyOnePageTestDocument } from "#src/services/survey/createSurveyOnePageTestDocument.test";
import { useSurveyCreatorStore } from "#src/store/survey/creator";
import { flushPromises } from "@vue/test-utils";
import { beforeAll, describe, expect, test } from "vitest";
import { SurveyNodeType } from "vue-survey-engine-headless";

const findButton = (component: VueWrapper, text: string) =>
  component.findAll("button").find((button) => button.text() === text);
const textQuestion = (name: string) => ({ props: { id: name, name }, type: SurveyNodeType.Text });
// The question names and types of a page's children, in order
const getChildren = (children: ReturnType<typeof surveyDocumentSchema.parse>["content"][number]["props"]["children"]) =>
  children.map(({ props, type }) => [type, "name" in props ? props.name : ""]);

describe("resourceSurveyCreatorCanvasIndex", () => {
  // A field loads on demand through a dynamic import, which is module I/O rather than a microtask
  beforeAll(async () => {
    await import("#src/components/Resource/Survey/Field/Text.vue");
  });

  test("the add control inserts at the end of its page", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { document, selectedPointer } = storeToRefs(surveyCreatorStore);
    const { load } = surveyCreatorStore;
    load(createSurveyOnePageTestDocument([textQuestion("first"), textQuestion("second")]));
    const component = await mountSuspendedInHost(ResourceSurveyCreatorCanvas);
    await findButton(component, "Add question")?.trigger("click");
    await flushPromises();

    const children = document.value.content[0]?.props.children ?? [];

    expect(getChildren(children)).toStrictEqual([
      [SurveyNodeType.Text, "first"],
      [SurveyNodeType.Text, "second"],
      [SurveyNodeType.Text, "question1"],
    ]);
    expect(selectedPointer.value).toBe("/content/0/props/children/2");
  });

  test("the skeleton adds a page", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { document, selectedPointer } = storeToRefs(surveyCreatorStore);
    const { load } = surveyCreatorStore;
    load(createSurveyOnePageTestDocument([textQuestion("first")]));
    const component = await mountSuspendedInHost(ResourceSurveyCreatorCanvas);
    await findButton(component, "Add page")?.trigger("click");
    await flushPromises();

    expect(document.value.content).toHaveLength(2);
    expect(selectedPointer.value).toBe("/content/1");
  });
});
