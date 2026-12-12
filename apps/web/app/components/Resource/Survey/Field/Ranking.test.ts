// @vitest-environment nuxt
import type { SurveyAnswerValue, SurveyRankingNode } from "vue-survey-engine-headless";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSurveyFieldRanking from "#src/components/Resource/Survey/Field/Ranking.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";
import { SurveyNodeType, surveyRankingNodePropsSchema } from "vue-survey-engine-headless";

describe("resourceSurveyFieldRanking", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const error = "error";
    const id = v7();
    const title = "title";
    const node: SurveyRankingNode = {
      props: {
        ...surveyRankingNodePropsSchema.parse({
          choices: [{ value: 0 }, { value: 0.1 }, { value: -1 }],
          name: "a",
          title,
        }),
        id,
      },
      type: SurveyNodeType.Ranking,
    };

    test("is a list named by the question's title", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(ResourceSurveyFieldRanking, {
        props: { error: "", isDisabled: false, node },
      });

      expect(component.get('[role="list"]').attributes("aria-label")).toBe(title);
    });

    test("a ranking question is reordered by keyboard", async () => {
      expect.hasAssertions();

      const onUpdate = vi.fn<(answer: SurveyAnswerValue[]) => void>();
      const component = await mountSuspendedInHost(ResourceSurveyFieldRanking, {
        attachTo: document.body,
        attrs: { "onUpdate:modelValue": onUpdate },
        props: { error: "", isDisabled: false, node },
      });
      const third = takeOne(component.findAll("button"), 2);
      await third.trigger("keydown", { altKey: true, key: "ArrowUp" });

      expect(onUpdate.mock.calls.map(([answer]) => answer)).toStrictEqual([[0, -1, 0.1]]);
    });

    test("shows its error beside the list, which is described by it, and marks no list invalid", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(ResourceSurveyFieldRanking, {
        props: { error, isDisabled: false, node },
      });
      const alert = component.get('[role="alert"]');

      expect(alert.text()).toBe(error);
      expect(component.get('[role="list"]').attributes("aria-describedby")).toBe(alert.attributes("id"));
      expect(component.get('[role="list"]').attributes("aria-invalid")).toBeUndefined();
    });
  });
});
