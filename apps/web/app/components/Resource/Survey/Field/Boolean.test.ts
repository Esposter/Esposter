// @vitest-environment happy-dom
import type { SurveyAnswerValue, SurveyBooleanNode } from "vue-survey-engine-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import SurveyFieldBoolean from "#src/components/Resource/Survey/Field/Boolean.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";
import { SurveyBooleanDisplayStyle, surveyBooleanNodePropsSchema, SurveyNodeType } from "vue-survey-engine-headless";

describe("resourceSurveyFieldBoolean", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const error = "message";
    const title = "title";
    const createNode = (displayStyle?: SurveyBooleanDisplayStyle): SurveyBooleanNode => ({
      props: { ...surveyBooleanNodePropsSchema.parse({ displayStyle, name: "a", title }), id: v7() },
      type: SurveyNodeType.Boolean,
    });

    test("is a switch named by the question's title that answers true when pressed", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: SurveyAnswerValue | undefined) => void>();
      const component = mountInHost(SurveyFieldBoolean, {
        props: { error: "", isDisabled: false, node: createNode(), "onUpdate:modelValue": onUpdateModelValue },
      });
      const control = component.get('[role="switch"]');
      const labelledBy = control.attributes("aria-labelledby");

      expect(component.get(`[id="${labelledBy}"]`).text()).toBe(title);

      await control.trigger("click");
      await flushPromises();

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith(true);
    });

    test("is a radio group named by the question's title whose two options answer booleans", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: SurveyAnswerValue | undefined) => void>();
      const component = mountInHost(SurveyFieldBoolean, {
        props: {
          error: "",
          isDisabled: false,
          node: createNode(SurveyBooleanDisplayStyle.Radio),
          "onUpdate:modelValue": onUpdateModelValue,
        },
      });
      const [, no] = component.findAll('[role="radio"]');

      expect(component.get('[role="radiogroup"]').attributes("aria-label")).toBe(title);

      await no?.trigger("click");
      await flushPromises();

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith(false);
    });

    test("shows its error beside it and marks the switch invalid", () => {
      expect.hasAssertions();

      const component = mountInHost(SurveyFieldBoolean, { props: { error, isDisabled: false, node: createNode() } });

      expect(component.get('[role="alert"]').text()).toBe(error);
      expect(component.get('[role="switch"]').attributes("aria-invalid")).toBe("true");
    });
  });
});
