// @vitest-environment happy-dom
import type { SurveyCheckboxNode, SurveyCheckboxNodeProps } from "vue-survey-engine-headless";

import ResourceSurveyFieldCheckbox from "#src/components/Resource/Survey/Field/Checkbox.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { SURVEY_NONE_TITLE, SURVEY_OTHER_TITLE } from "#src/services/resource/survey/constants";
import { flushPromises, mount } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";
import {
  getSurveyChoiceText,
  getSurveyOrderedChoices,
  surveyCheckboxNodePropsSchema,
  SurveyChoicesOrder,
  SurveyNodeType,
} from "vue-survey-engine-headless";

describe("resourceSurveyFieldCheckbox", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const choices = [
      { text: "", value: 1 },
      { text: "", value: 2 },
    ];
    const error = "error";
    const otherText = "a";
    const seed = v7();
    const title = "title";
    const createNode = (props: Partial<SurveyCheckboxNodeProps>): SurveyCheckboxNode => ({
      props: { ...surveyCheckboxNodePropsSchema.parse({ choices, name: "question", title, ...props }), id: v7() },
      type: SurveyNodeType.Checkbox,
    });

    test("names its group by the question's title and the required word, where it is required", () => {
      expect.hasAssertions();

      const component = mount(ResourceSurveyFieldCheckbox, {
        props: { error: "", isDisabled: false, modelValue: [1], node: createNode({ isRequired: true }), seed },
      });
      const labelledBy = component.get('[role="group"]').attributes("aria-labelledby");

      expect(component.get(`[id="${labelledBy}"]`).text()).toBe(`${title} * required`);
    });

    test("is a group of checkboxes, each saying whether it is checked", () => {
      expect.hasAssertions();

      const component = mount(ResourceSurveyFieldCheckbox, {
        props: { error: "", isDisabled: false, modelValue: [1], node: createNode({}), seed },
      });
      const checkboxes = component.findAll('[role="checkbox"]');

      expect(checkboxes.map((checkbox) => checkbox.attributes("aria-checked"))).toStrictEqual(["true", "false"]);
    });

    test("adds a picked choice to the answer list", async () => {
      expect.hasAssertions();

      const component = mount(ResourceSurveyFieldCheckbox, {
        props: { error: "", isDisabled: false, modelValue: [1], node: createNode({}), seed },
      });
      await component.get('[aria-label="2"]').trigger("click");

      expect(component.emitted("update:modelValue")).toStrictEqual([[[1, 2]]]);
    });

    test("draws a shuffled list in the order its seed draws, so one seed shows one order", () => {
      expect.hasAssertions();

      const shuffledChoices = [
        { text: "a", value: "a" },
        { text: "b", value: "b" },
        { text: "c", value: "c" },
        { text: "d", value: "d" },
      ];
      const component = mount(ResourceSurveyFieldCheckbox, {
        props: {
          error: "",
          isDisabled: false,
          modelValue: [],
          node: createNode({ choices: shuffledChoices, choicesOrder: SurveyChoicesOrder.Random }),
          seed,
        },
      });
      const labels = component.findAll('[role="checkbox"]').map((checkbox) => checkbox.attributes("aria-label"));

      expect(labels).toStrictEqual(
        getSurveyOrderedChoices(shuffledChoices, SurveyChoicesOrder.Random, seed).map((choice) =>
          getSurveyChoiceText(choice),
        ),
      );
    });

    test("selects every choice with select all, which is mixed while only some are chosen", async () => {
      expect.hasAssertions();

      const component = mount(ResourceSurveyFieldCheckbox, {
        props: { error: "", isDisabled: false, modelValue: [1], node: createNode({ hasSelectAll: true }), seed },
      });

      expect(component.get('[aria-label="Select all"]').attributes("aria-checked")).toBe("mixed");

      await component.get('[aria-label="Select all"]').trigger("click");

      expect(component.emitted("update:modelValue")).toStrictEqual([[[1, 2]]]);
    });

    test("holds none on its own, and a picked choice gives none up", async () => {
      expect.hasAssertions();

      const component = mount(ResourceSurveyFieldCheckbox, {
        props: { error: "", isDisabled: false, modelValue: [1], node: createNode({ hasNone: true }), seed },
      });
      await component.get(`[aria-label="${SURVEY_NONE_TITLE}"]`).trigger("click");

      expect(component.emitted("update:modelValue")).toStrictEqual([[["none"]]]);

      const noneChosen = mount(ResourceSurveyFieldCheckbox, {
        props: { error: "", isDisabled: false, modelValue: ["none"], node: createNode({ hasNone: true }), seed },
      });
      await noneChosen.get('[aria-label="2"]').trigger("click");

      expect(noneChosen.emitted("update:modelValue")).toStrictEqual([[[2]]]);
    });

    test("picks other as an empty entry, and has no text field before it is picked", async () => {
      expect.hasAssertions();

      const component = mount(ResourceSurveyFieldCheckbox, {
        props: { error: "", isDisabled: false, modelValue: [1], node: createNode({ hasOther: true }), seed },
      });

      expect(component.find("input").exists()).toBe(false);

      await component.get(`[aria-label="${SURVEY_OTHER_TITLE}"]`).trigger("click");

      expect(component.emitted("update:modelValue")).toStrictEqual([[[1, ""]]]);
    });

    test("writes typed text as the other entry of the answer list", async () => {
      expect.hasAssertions();

      const component = mount(ResourceSurveyFieldCheckbox, {
        props: { error: "", isDisabled: false, modelValue: [1, ""], node: createNode({ hasOther: true }), seed },
      });
      await component.get("input").setValue(otherText);
      await flushPromises();

      expect(component.emitted("update:modelValue")).toStrictEqual([[[1, otherText]]]);
    });

    test("keeps the other field while its text equals a choice's value, as the answer holds both alike", async () => {
      expect.hasAssertions();

      const component = mount(ResourceSurveyFieldCheckbox, {
        props: {
          error: "",
          isDisabled: false,
          modelValue: [],
          node: createNode({
            choices: [
              { text: "", value: "a" },
              { text: "", value: "b" },
            ],
            hasOther: true,
          }),
          seed,
        },
      });
      await component.get(`[aria-label="${SURVEY_OTHER_TITLE}"]`).trigger("click");
      await component.setProps({ modelValue: [""] });
      await component.get("input").setValue("a");
      await component.setProps({ modelValue: ["a"] });

      expect(component.get("input").element.value).toBe("a");
      expect(component.emitted("update:modelValue")).toStrictEqual([[[""]], [["a"]]]);
    });

    test("shows its error beside the group and marks each checkbox invalid", async () => {
      expect.hasAssertions();

      const component = mount(ResourceSurveyFieldCheckbox, {
        props: { error, isDisabled: false, modelValue: [], node: createNode({}), seed },
      });
      await flushPromises();

      expect(component.get('[role="alert"]').text()).toBe(error);

      const checkboxes = component.findAll('[role="checkbox"]');

      expect(checkboxes.map((checkbox) => checkbox.attributes("aria-invalid"))).toStrictEqual(["true", "true"]);
    });
  });
});
