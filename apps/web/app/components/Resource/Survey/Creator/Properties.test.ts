// @vitest-environment nuxt
import type { VueWrapper } from "@vue/test-utils";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSurveyCreatorProperties from "#src/components/Resource/Survey/Creator/Properties.vue";
import { setFieldValue } from "#src/components/Ui/setFieldValue.test";
import { useSurveyCreatorStore } from "#src/store/survey/creator";
import { takeOne } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test } from "vitest";
import { surveyDocumentSchema, SurveyNodeType } from "vue-survey-engine-headless";

// The labels a form draws, each naming the field it labels
const getDrawnLabels = (wrapper: VueWrapper) => wrapper.findAll("label").map((label) => label.text());

// The texts a form draws in its spans, which is where a list's name and a file field's label are drawn
const getDrawnSpans = (wrapper: VueWrapper) => wrapper.findAll("span").map((span) => span.text());

// Opens the first step's select, which the rating's form names by its label
const openFirstStep = async (wrapper: VueWrapper) => {
  await wrapper.get('[role="combobox"][aria-label="Rate Min"]').trigger("click");
  await flushPromises();
};

// A page holding one question of the given kind, which the panel edits once it is selected
const createSurveyDocument = (type: SurveyNodeType = SurveyNodeType.RadioGroup, props: Record<string, unknown> = {}) =>
  surveyDocumentSchema.parse({
    content: [
      {
        props: {
          children: [{ props: { id: "question", name: "question", ...props }, type }],
          enableIf: "",
          id: "page",
        },
        type: SurveyNodeType.Page,
      },
    ],
    root: { props: { backgroundImage: "", title: "Survey" } },
  });

describe("resourceSurveyCreatorProperties", () => {
  test("a form edit writes the props it changed", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { document: surveyDocument } = storeToRefs(surveyCreatorStore);
    const { load } = surveyCreatorStore;
    load(createSurveyDocument());
    const { select } = useSurveyCreatorCommands();
    select("/content/0/props/children/0");
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorProperties);
    const question = takeOne(takeOne(surveyDocument.value.content, 0).props.children, 0);
    const renamedProps = { ...question.props, name: "renamed" };
    await setFieldValue(wrapper, "Name", "renamed");
    await nextTick();

    expect(takeOne(takeOne(surveyDocument.value.content, 0).props.children, 0).props).toStrictEqual(renamedProps);
  });

  test("a value the schema refuses stays in the form and is not written", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { document: surveyDocument } = storeToRefs(surveyCreatorStore);
    const { load } = surveyCreatorStore;
    load(createSurveyDocument());
    const { select } = useSurveyCreatorCommands();
    select("/content/0/props/children/0");
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorProperties);
    const question = takeOne(takeOne(surveyDocument.value.content, 0).props.children, 0);
    const initialProps = { ...question.props };
    await setFieldValue(wrapper, "Name", "a{b");
    await nextTick();

    expect(takeOne(takeOne(surveyDocument.value.content, 0).props.children, 0).props).toStrictEqual(initialProps);
  });

  test("a rating's form offers zero and one as its first step", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { load } = surveyCreatorStore;
    load(createSurveyDocument(SurveyNodeType.Rating, { rateMin: 1 }));
    const { select } = useSurveyCreatorCommands();
    select("/content/0/props/children/0");
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorProperties);
    await openFirstStep(wrapper);

    expect(wrapper.findAll('[role="option"]').map((option) => option.text())).toStrictEqual(["0", "1"]);
  });

  test("choosing a first step writes it to the question as a number", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { document: surveyDocument } = storeToRefs(surveyCreatorStore);
    const { load } = surveyCreatorStore;
    load(createSurveyDocument(SurveyNodeType.Rating, { rateMin: 1 }));
    const { select } = useSurveyCreatorCommands();
    select("/content/0/props/children/0");
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorProperties);
    await openFirstStep(wrapper);
    await wrapper.get('[role="option"][data-id="0"]').trigger("click");
    await nextTick();

    expect(Reflect.get(takeOne(takeOne(surveyDocument.value.content, 0).props.children, 0).props, "rateMin")).toBe(0);
  });

  test("a question's choices are drawn by the list editor, not the form", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { load } = surveyCreatorStore;
    load(createSurveyDocument());
    const { select } = useSurveyCreatorCommands();
    select("/content/0/props/children/0");
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorProperties);

    expect(getDrawnSpans(wrapper).filter((text) => text === "Choices")).toStrictEqual(["Choices"]);
    expect(wrapper.find('input[placeholder="Value or value|text"]').exists()).toBe(true);
  });

  test("an image question draws its upload editor beside its form, and no choices editor", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { load } = surveyCreatorStore;
    load(createSurveyDocument(SurveyNodeType.Image));
    const { select } = useSurveyCreatorCommands();
    select("/content/0/props/children/0");
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorProperties);

    expect(getDrawnSpans(wrapper)).toContain("Upload image");
    expect(getDrawnSpans(wrapper)).not.toContain("Add a choice from an image");
  });

  test("an image picker draws its choices editor, and no upload editor", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { load } = surveyCreatorStore;
    load(createSurveyDocument(SurveyNodeType.ImagePicker));
    const { select } = useSurveyCreatorCommands();
    select("/content/0/props/children/0");
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorProperties);

    expect(getDrawnSpans(wrapper).filter((text) => text === "Choices")).toStrictEqual(["Choices"]);
    expect(getDrawnSpans(wrapper)).toContain("Add a choice from an image");
    expect(getDrawnSpans(wrapper)).not.toContain("Upload image");
  });

  test("a text question draws neither image editor", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { load } = surveyCreatorStore;
    load(createSurveyDocument(SurveyNodeType.Text));
    const { select } = useSurveyCreatorCommands();
    select("/content/0/props/children/0");
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorProperties);

    expect(getDrawnSpans(wrapper)).not.toContain("Upload image");
    expect(getDrawnSpans(wrapper)).not.toContain("Add a choice from an image");
  });

  test("with nothing selected, the root's form writes the survey's own texts", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { document: surveyDocument } = storeToRefs(surveyCreatorStore);
    const { load } = surveyCreatorStore;
    load(createSurveyDocument());
    const { select } = useSurveyCreatorCommands();
    select("");
    const wrapper = await mountSuspendedInHost(ResourceSurveyCreatorProperties);
    const rootLabels = getDrawnLabels(wrapper);
    const renamedRootProps = { ...surveyDocument.value.root.props, title: "Renamed survey" };
    await setFieldValue(wrapper, "Title", "Renamed survey");
    await nextTick();

    expect(rootLabels).toContain("Title");
    expect(rootLabels).not.toContain("Logo");
    expect(rootLabels).not.toContain("Background Image");
    expect(rootLabels).not.toContain("Calculated Values");
    expect(surveyDocument.value.root.props).toStrictEqual(renamedRootProps);
  });
});
