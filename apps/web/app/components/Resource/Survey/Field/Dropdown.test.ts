// @vitest-environment happy-dom
import type { SurveyAnswerValue, SurveyDropdownNode, SurveyDropdownNodeProps } from "vue-survey-engine-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import SurveyFieldDropdown from "#src/components/Resource/Survey/Field/Dropdown.vue";
import { readDescribedByTexts } from "#src/components/Resource/Survey/Field/readDescribedByTexts.test";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";
import { surveyDropdownNodePropsSchema, SurveyNodeType } from "vue-survey-engine-headless";

describe("resourceSurveyFieldDropdown", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const choices = [
      { text: "a", value: "a" },
      { text: "b", value: "b" },
      { text: "c", value: "c" },
    ];
    const description = "a";
    const error = "message";
    const title = "title";
    const seed = v7();
    const createNode = (props: Partial<SurveyDropdownNodeProps> = {}): SurveyDropdownNode => ({
      props: { ...surveyDropdownNodePropsSchema.parse({ choices, name: "a", title, ...props }), id: v7() },
      type: SurveyNodeType.Dropdown,
    });

    test("is a select named by the question's title", () => {
      expect.hasAssertions();

      const component = mountInHost(SurveyFieldDropdown, {
        props: { error: "", isDisabled: false, node: createNode(), seed },
      });

      expect(component.get('[role="combobox"]').attributes("aria-label")).toBe(title);
    });

    test("shows its placeholder while nothing is picked", () => {
      expect.hasAssertions();

      const placeholder = "a";
      const component = mountInHost(SurveyFieldDropdown, {
        props: { error: "", isDisabled: false, node: createNode({ placeholder }), seed },
      });

      expect(component.get('[role="combobox"]').text()).toBe(placeholder);
    });

    test("answers with the choice clicked from its open list", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: SurveyAnswerValue | undefined) => void>();
      const component = mountInHost(SurveyFieldDropdown, {
        attachTo: document.body,
        props: { error: "", isDisabled: false, node: createNode(), "onUpdate:modelValue": onUpdateModelValue, seed },
      });
      const activator = component.get('[role="combobox"]');
      await activator.trigger("click");
      await flushPromises();
      const last = component.findAll('[role="option"]').at(2);
      await last?.trigger("click");
      await flushPromises();

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith("c");
    });

    test("shows its error beside it", () => {
      expect.hasAssertions();

      const component = mountInHost(SurveyFieldDropdown, {
        props: { error, isDisabled: false, node: createNode(), seed },
      });

      expect(component.get('[role="alert"]').text()).toBe(error);
    });

    test("is described by the question's description, then its error", () => {
      expect.hasAssertions();

      const component = mountInHost(SurveyFieldDropdown, {
        props: { error, isDisabled: false, node: createNode({ description }), seed },
      });

      expect(readDescribedByTexts(component)).toStrictEqual([description, error]);
    });
  });
});
