// @vitest-environment happy-dom
import type { SurveySliderNode } from "vue-survey-engine-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import SurveyFieldSlider from "#src/components/Resource/Survey/Field/Slider.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";
import { SurveyNodeType, surveySliderNodePropsSchema } from "vue-survey-engine-headless";

describe("resourceSurveyFieldSlider", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const title = "title";
    const createNode = (isRequired: boolean): SurveySliderNode => ({
      props: { ...surveySliderNodePropsSchema.parse({ isRequired, name: "a", title }), id: v7() },
      type: SurveyNodeType.Slider,
    });

    test("marks a required question's label with the required mark, and none on an optional one", () => {
      expect.hasAssertions();

      const required = mountInHost(SurveyFieldSlider, {
        props: { error: "", isDisabled: false, node: createNode(true) },
      });
      const optional = mountInHost(SurveyFieldSlider, {
        props: { error: "", isDisabled: false, node: createNode(false) },
      });

      expect(required.text()).toBe(`${title} * required0`);
      expect(optional.text()).toBe(`${title} 0`);
    });

    test("describes the thumb by the description and the error, in that order", () => {
      expect.hasAssertions();

      const description = "description";
      const error = "message";
      const node: SurveySliderNode = {
        props: { ...surveySliderNodePropsSchema.parse({ description, name: "a", title }), id: v7() },
        type: SurveyNodeType.Slider,
      };
      const component = mountInHost(SurveyFieldSlider, { props: { error, isDisabled: false, node } });
      const describedBy = component.get('[role="slider"]').attributes("aria-describedby")?.split(" ") ?? [];

      expect(describedBy.map((id) => component.get(`[id="${id}"]`).text())).toStrictEqual([description, error]);
    });
  });
});
