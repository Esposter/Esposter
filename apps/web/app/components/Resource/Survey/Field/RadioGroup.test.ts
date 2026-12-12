// @vitest-environment happy-dom
import type { SurveyAnswerValue, SurveyRadioGroupNode, SurveyRadioGroupNodeProps } from "vue-survey-engine-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import SurveyFieldRadioGroup from "#src/components/Resource/Survey/Field/RadioGroup.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { assert, describe, expect, test, vi } from "vitest";
import { SurveyChoicesOrder, SurveyNodeType, surveyRadioGroupNodePropsSchema } from "vue-survey-engine-headless";

describe("resourceSurveyFieldRadioGroup", () => {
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
    const createNode = (props: Partial<SurveyRadioGroupNodeProps> = {}): SurveyRadioGroupNode => ({
      props: { ...surveyRadioGroupNodePropsSchema.parse({ choices, name: "a", title, ...props }), id: v7() },
      type: SurveyNodeType.RadioGroup,
    });

    test("is a radio group named by the question's title, with a radio for each choice", () => {
      expect.hasAssertions();

      const component = mountInHost(SurveyFieldRadioGroup, {
        props: { error: "", isDisabled: false, node: createNode(), seed },
      });

      expect(component.get('[role="radiogroup"]').attributes("aria-label")).toBe(title);
      expect(component.findAll('[role="radio"]')).toHaveLength(choices.length);
    });

    test("says it is required through aria-required", () => {
      expect.hasAssertions();

      const node = createNode();
      const component = mountInHost(SurveyFieldRadioGroup, {
        props: { error: "", isDisabled: false, node: { ...node, props: { ...node.props, isRequired: true } }, seed },
      });

      expect(component.get('[role="radiogroup"]').attributes("aria-required")).toBe("true");
    });

    test("lists its choices in descending text order when its choices are ordered so", () => {
      expect.hasAssertions();

      const component = mountInHost(SurveyFieldRadioGroup, {
        props: {
          error: "",
          isDisabled: false,
          node: createNode({ choicesOrder: SurveyChoicesOrder.Descending }),
          seed,
        },
      });
      const texts = component.findAll('[role="radio"]').map((radio) => radio.text());

      expect(texts).toStrictEqual(["c", "b", "a"]);
    });

    test("answers with the choice clicked", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: SurveyAnswerValue | undefined) => void>();
      const component = mountInHost(SurveyFieldRadioGroup, {
        props: { error: "", isDisabled: false, node: createNode(), "onUpdate:modelValue": onUpdateModelValue, seed },
      });
      const [, second] = component.findAll('[role="radio"]');
      await second?.trigger("click");
      await flushPromises();

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith("b");
    });

    test("reveals a text field for the other option, whose text is the answer", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: SurveyAnswerValue | undefined) => void>();
      const component = mountInHost(SurveyFieldRadioGroup, {
        props: {
          error: "",
          isDisabled: false,
          node: createNode({ hasOther: true }),
          "onUpdate:modelValue": onUpdateModelValue,
          seed,
        },
      });
      const other = component.findAll('[role="radio"]')[choices.length];
      await other?.trigger("click");
      await flushPromises();
      await component.get("input").setValue("a");

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith("a");
    });

    test("shows its error beside it", () => {
      expect.hasAssertions();

      const component = mountInHost(SurveyFieldRadioGroup, {
        props: { error, isDisabled: false, node: createNode(), seed },
      });

      expect(component.get('[role="alert"]').text()).toBe(error);
    });

    test("is described by the question's description, then its error", () => {
      expect.hasAssertions();

      const component = mountInHost(SurveyFieldRadioGroup, {
        props: { error, isDisabled: false, node: createNode({ description }), seed },
      });
      const describedBy = component.get('[role="radiogroup"]').attributes("aria-describedby");
      assert.exists(describedBy);

      expect(describedBy.split(" ").map((id) => component.get(`[id="${id}"]`).text())).toStrictEqual([
        description,
        error,
      ]);
    });
  });
});
