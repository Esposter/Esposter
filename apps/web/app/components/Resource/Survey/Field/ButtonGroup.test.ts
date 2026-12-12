// @vitest-environment happy-dom
import type { SurveyAnswerValue, SurveyButtonGroupNode } from "vue-survey-engine-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import ResourceSurveyFieldButtonGroup from "#src/components/Resource/Survey/Field/ButtonGroup.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";
import { surveyButtonGroupNodePropsSchema, SurveyNodeType } from "vue-survey-engine-headless";

describe("resourceSurveyFieldButtonGroup", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const choices = [
      { text: "", value: 1 },
      { text: "", value: 2 },
    ];
    const error = "error";
    const title = "title";
    const node: SurveyButtonGroupNode = {
      props: { ...surveyButtonGroupNodePropsSchema.parse({ choices, name: "question", title }), id: v7() },
      type: SurveyNodeType.ButtonGroup,
    };

    test("is a named radio group that holds the chosen value", async () => {
      expect.hasAssertions();

      const component = mountInHost(ResourceSurveyFieldButtonGroup, {
        props: { error: "", isDisabled: false, modelValue: 2, node },
      });
      await flushPromises();
      const [, second] = component.findAll('[role="radio"]');

      expect(component.get('[role="radiogroup"]').attributes("aria-label")).toBe(title);
      expect(second?.attributes("aria-checked")).toBe("true");
    });

    test("answers with the choice clicked", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: SurveyAnswerValue | undefined) => void>((modelValue) =>
        component.setProps({ modelValue }),
      );
      const component = mountInHost(ResourceSurveyFieldButtonGroup, {
        attachTo: document.body,
        props: { error: "", isDisabled: false, modelValue: 1, node, "onUpdate:modelValue": onUpdateModelValue },
      });
      await flushPromises();
      const [, second] = component.findAll('[role="radio"]');
      await second?.trigger("click");
      await flushPromises();

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith(2);
    });

    test("shows its error beside the group and marks the group invalid", async () => {
      expect.hasAssertions();

      const component = mountInHost(ResourceSurveyFieldButtonGroup, {
        props: { error, isDisabled: false, modelValue: undefined, node },
      });
      await flushPromises();

      expect(component.get('[role="alert"]').text()).toBe(error);
      expect(component.get('[role="radiogroup"]').attributes("aria-invalid")).toBe("true");
    });
  });
});
