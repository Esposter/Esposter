// @vitest-environment nuxt
import type { SurveyDocument } from "vue-survey-engine-headless";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import CalculatedValues from "#src/components/Resource/Survey/Creator/CalculatedValues.vue";
import { getButtonByText } from "#src/components/Resource/Survey/Creator/getButtonByText.test";
import { getFieldByLabel } from "#src/components/Resource/Survey/Creator/getFieldByLabel.test";
import UiConfirmDialog from "#src/components/Ui/ConfirmDialog.vue";
import { createSurveyTestDocument } from "#src/services/survey/createSurveyTestDocument.test";
import { createSurveyTestPage } from "#src/services/survey/createSurveyTestPage.test";
import { createSurveyTestQuestion } from "#src/services/survey/createSurveyTestQuestion.test";
import { useSurveyCreatorStore } from "#src/store/survey/creator";
import { flushPromises } from "@vue/test-utils";
import { assert, describe, expect, test } from "vitest";
import { checkSurveyDocument, surveyRootPropsSchema } from "vue-survey-engine-headless";

// A survey of one page holding a question named "a", and the calculated values given by name
const createCalculatedValuesDocument = (calculatedNames: string[]): SurveyDocument => ({
  ...createSurveyTestDocument([createSurveyTestPage([createSurveyTestQuestion("a")])]),
  root: {
    props: surveyRootPropsSchema.parse({
      backgroundImage: "",
      calculatedValues: calculatedNames.map((name) => ({ expression: "0", includeIntoResult: false, name })),
    }),
  },
});

describe("resourceSurveyCreatorCalculatedValues", () => {
  test("a name that collides with a question is refused with the survey check's message and saves nothing", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { document } = storeToRefs(surveyCreatorStore);
    const { load } = surveyCreatorStore;
    load(createCalculatedValuesDocument(["b"]));
    const [issue] = checkSurveyDocument(createCalculatedValuesDocument(["a"]));
    const component = await mountSuspendedInHost(CalculatedValues);

    await getFieldByLabel(component, "Name").setValue("a");

    expect(component.get('[role="alert"]').text()).toBe(issue?.message);
    expect(document.value.root.props.calculatedValues.map(({ name }) => name)).toStrictEqual(["b"]);

    component.unmount();
  });

  test("a calculated value added takes a name no answer or value holds", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { document } = storeToRefs(surveyCreatorStore);
    const { load } = surveyCreatorStore;
    load(createCalculatedValuesDocument(["b"]));
    const component = await mountSuspendedInHost(CalculatedValues);

    await getButtonByText(component, "Add a calculated value")?.trigger("click");

    expect(document.value.root.props.calculatedValues.map(({ name }) => name)).toStrictEqual(["b", "value"]);

    component.unmount();
  });

  test("a removal asks first, and removes the value it asked about once confirmed", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { document } = storeToRefs(surveyCreatorStore);
    const { load } = surveyCreatorStore;
    load(createCalculatedValuesDocument(["b", "c"]));
    const component = await mountSuspendedInHost(CalculatedValues);

    await component.findAll('[aria-label="Remove calculated value"]')[0]?.trigger("click");
    await flushPromises();

    expect(document.value.root.props.calculatedValues.map(({ name }) => name)).toStrictEqual(["b", "c"]);

    await getButtonByText(component, "Remove")?.trigger("click");
    await flushPromises();

    expect(document.value.root.props.calculatedValues.map(({ name }) => name)).toStrictEqual(["c"]);

    component.unmount();
  });

  test("cancelling the ask removes nothing", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { document } = storeToRefs(surveyCreatorStore);
    const { load } = surveyCreatorStore;
    load(createCalculatedValuesDocument(["b", "c"]));
    const component = await mountSuspendedInHost(CalculatedValues);

    await component.get('[aria-label="Remove calculated value"]').trigger("click");

    expect(component.findComponent(UiConfirmDialog).props("modelValue")).toBe(true);

    const cancelButton = getButtonByText(component, "Cancel");
    assert.exists(cancelButton);
    await cancelButton.trigger("click");
    await flushPromises();

    expect(document.value.root.props.calculatedValues.map(({ name }) => name)).toStrictEqual(["b", "c"]);

    component.unmount();
  });
});
