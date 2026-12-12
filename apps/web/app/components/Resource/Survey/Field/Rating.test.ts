// @vitest-environment happy-dom
import type { SurveyAnswerValue, SurveyRatingNode } from "vue-survey-engine-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import ResourceSurveyFieldRating from "#src/components/Resource/Survey/Field/Rating.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { UiStyles } from "#src/models/ui/UiStyle";
import { SURVEY_SMILEY_MEANINGS } from "#src/services/resource/survey/constants";
import { UiIconMap } from "#src/services/ui/UiIconMap";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";
import { SurveyNodeType, surveyRatingNodePropsSchema, SurveyRatingType } from "vue-survey-engine-headless";

describe("resourceSurveyFieldRating", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const error = "error";
    const rateCount = 3;
    const title = "title";
    const createNode = (rateType: SurveyRatingType, count: number, rateMin: 0 | 1 = 1): SurveyRatingNode => ({
      props: {
        ...surveyRatingNodePropsSchema.parse({ name: "question", rateCount: count, rateMin, rateType, title }),
        id: v7(),
      },
      type: SurveyNodeType.Rating,
    });
    const node = createNode(SurveyRatingType.Labels, rateCount);

    test("is a named radio group of as many steps as its scale counts", async () => {
      expect.hasAssertions();

      const component = mountInHost(ResourceSurveyFieldRating, {
        props: { error: "", isDisabled: false, modelValue: undefined, node },
      });
      await flushPromises();

      expect(component.get('[role="radiogroup"]').attributes("aria-label")).toBe(title);
      expect(component.findAll('[role="radio"]')).toHaveLength(rateCount);
    });

    test("names its steps from the first step of a scale that starts at zero", async () => {
      expect.hasAssertions();

      const component = mountInHost(ResourceSurveyFieldRating, {
        props: {
          error: "",
          isDisabled: false,
          modelValue: undefined,
          node: createNode(SurveyRatingType.Labels, rateCount, 0),
        },
      });
      await flushPromises();

      expect(component.findAll('[role="radio"]').map((step) => step.text())).toStrictEqual(["0", "1", "2"]);
    });

    test("answers with the step clicked", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: SurveyAnswerValue | undefined) => void>((modelValue) =>
        component.setProps({ modelValue }),
      );
      const component = mountInHost(ResourceSurveyFieldRating, {
        attachTo: document.body,
        props: { error: "", isDisabled: false, modelValue: 1, node, "onUpdate:modelValue": onUpdateModelValue },
      });
      await flushPromises();
      const [, second] = component.findAll('[role="radio"]');
      await second?.trigger("click");
      await flushPromises();

      expect(onUpdateModelValue).toHaveBeenCalledExactlyOnceWith(2);
    });

    test("draws a star for each step, the steps up to its answer filled", async () => {
      expect.hasAssertions();

      const component = mountInHost(ResourceSurveyFieldRating, {
        props: { error: "", isDisabled: false, modelValue: 3, node: createNode(SurveyRatingType.Stars, 5) },
      });
      await flushPromises();
      const meanings: UiIconMeaning[] = [UiIconMeaning.StarFilled, UiIconMeaning.Star];

      expect(
        component
          .findAll('[role="radio"] span')
          .map((mark) => meanings.find((meaning) => mark.element.classList.contains(UiIconMap[uiStyle][meaning]))),
      ).toStrictEqual([
        UiIconMeaning.StarFilled,
        UiIconMeaning.StarFilled,
        UiIconMeaning.StarFilled,
        UiIconMeaning.Star,
        UiIconMeaning.Star,
      ]);
    });

    test("draws one face per step from the angriest at the first to the happiest at the last, the chosen one in the accent", async () => {
      expect.hasAssertions();

      const component = mountInHost(ResourceSurveyFieldRating, {
        props: { error: "", isDisabled: false, modelValue: 4, node: createNode(SurveyRatingType.Smileys, 5) },
      });
      await flushPromises();
      const meanings = SURVEY_SMILEY_MEANINGS;
      const marks = component.findAll('[role="radio"] span');

      expect(
        marks.map((mark) => meanings.find((meaning) => mark.element.classList.contains(UiIconMap[uiStyle][meaning]))),
      ).toStrictEqual(meanings);
      expect(marks.map((mark) => mark.element.classList.contains("text-accent"))).toStrictEqual([
        false,
        false,
        false,
        true,
        false,
      ]);
    });

    test("shows its error beside the scale and marks the group invalid", async () => {
      expect.hasAssertions();

      const component = mountInHost(ResourceSurveyFieldRating, {
        props: { error, isDisabled: false, modelValue: undefined, node },
      });
      await flushPromises();

      expect(component.get('[role="alert"]').text()).toBe(error);
      expect(component.get('[role="radiogroup"]').attributes("aria-invalid")).toBe("true");
    });
  });
});
