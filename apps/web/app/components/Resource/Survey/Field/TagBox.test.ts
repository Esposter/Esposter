// @vitest-environment happy-dom
import type { SurveyAnswerValue, SurveyTagBoxNode, SurveyTagBoxNodeProps } from "vue-survey-engine-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import { readDescribedByTexts } from "#src/components/Resource/Survey/Field/readDescribedByTexts.test";
import ResourceSurveyFieldTagBox from "#src/components/Resource/Survey/Field/TagBox.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";
import { SurveyNodeType, surveyTagBoxNodePropsSchema } from "vue-survey-engine-headless";

describe("resourceSurveyFieldTagBox", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const choices = [
      { text: "", value: 1 },
      { text: "", value: 2 },
    ];
    const description = "a";
    const error = "error";
    const seed = v7();
    const title = "title";
    const createNode = (props: Partial<SurveyTagBoxNodeProps>): SurveyTagBoxNode => ({
      props: { ...surveyTagBoxNodePropsSchema.parse({ choices, name: "question", title, ...props }), id: v7() },
      type: SurveyNodeType.TagBox,
    });

    test("shows its placeholder while nothing is picked", () => {
      expect.hasAssertions();

      const placeholder = "a";
      const component = mountInHost(ResourceSurveyFieldTagBox, {
        props: { error: "", isDisabled: false, node: createNode({ placeholder }), seed },
      });

      expect(component.get('[role="combobox"]').text()).toBe(placeholder);
    });

    test("is a named select that shows the titles of the choices it holds", () => {
      expect.hasAssertions();

      const component = mountInHost(ResourceSurveyFieldTagBox, {
        props: { error: "", isDisabled: false, modelValue: [2], node: createNode({}), seed },
      });
      const activator = component.get('[role="combobox"]');

      expect(activator.attributes("aria-label")).toBe(title);
      expect(activator.text()).toBe("2");
    });

    test("adds a picked option's choice to the answer list", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: SurveyAnswerValue | undefined) => void>();
      const component = mountInHost(ResourceSurveyFieldTagBox, {
        attachTo: document.body,
        props: {
          error: "",
          isDisabled: false,
          modelValue: [],
          node: createNode({}),
          "onUpdate:modelValue": onUpdateModelValue,
          seed,
        },
      });
      const activator = component.get('[role="combobox"]');
      await activator.trigger("keydown", { key: "ArrowDown" });
      await flushPromises();
      await component.findAll('[role="option"]')[1]?.trigger("click");

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith([2]);
    });

    test("picks other as an empty entry when it has other", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: SurveyAnswerValue | undefined) => void>();
      const component = mountInHost(ResourceSurveyFieldTagBox, {
        attachTo: document.body,
        props: {
          error: "",
          isDisabled: false,
          modelValue: [],
          node: createNode({ hasOther: true }),
          "onUpdate:modelValue": onUpdateModelValue,
          seed,
        },
      });
      const activator = component.get('[role="combobox"]');
      await activator.trigger("keydown", { key: "ArrowDown" });
      await flushPromises();
      await component.findAll('[role="option"]')[choices.length]?.trigger("click");

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith([""]);
    });

    test("keeps the other field while its text equals a choice's value, as the answer holds both alike", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: SurveyAnswerValue | undefined) => void>();
      const component = mountInHost(ResourceSurveyFieldTagBox, {
        attachTo: document.body,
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
          "onUpdate:modelValue": onUpdateModelValue,
          seed,
        },
      });
      await component.get('[role="combobox"]').trigger("keydown", { key: "ArrowDown" });
      await flushPromises();
      await component.findAll('[role="option"]')[2]?.trigger("click");
      await component.setProps({ modelValue: [""] });
      await component.get('input[type="text"]').setValue("a");
      await component.setProps({ modelValue: ["a"] });

      expect(component.get<HTMLInputElement>('input[type="text"]').element.value).toBe("a");
      expect(onUpdateModelValue.mock.calls).toStrictEqual([[[""]], [["a"]]]);
    });

    test("shows its error beside the select", async () => {
      expect.hasAssertions();

      const component = mountInHost(ResourceSurveyFieldTagBox, {
        props: { error, isDisabled: false, modelValue: [], node: createNode({}), seed },
      });
      await flushPromises();

      expect(component.get('[role="alert"]').text()).toBe(error);
    });

    test("is described by the question's description, then its error", () => {
      expect.hasAssertions();

      const component = mountInHost(ResourceSurveyFieldTagBox, {
        props: { error, isDisabled: false, modelValue: [], node: createNode({ description }), seed },
      });

      expect(readDescribedByTexts(component)).toStrictEqual([description, error]);
    });
  });
});
