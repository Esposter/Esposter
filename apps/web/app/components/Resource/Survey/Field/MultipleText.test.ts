// @vitest-environment nuxt
import type { SurveyAnswerValue, SurveyMultipleTextNode } from "vue-survey-engine-headless";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSurveyFieldMultipleText from "#src/components/Resource/Survey/Field/MultipleText.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";
import { surveyMultipleTextNodePropsSchema, SurveyNodeType } from "vue-survey-engine-headless";

describe("resourceSurveyFieldMultipleText", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const error = "error";
    const id = v7();
    const itemTitles = ["A", "B"];
    const text = "text";
    const title = "title";
    const createNode = (
      isRequired = false,
      isFirstItemRequired = false,
      items = [
        { inputType: "text", isRequired: isFirstItemRequired, name: "a", title: "A" },
        { inputType: "text", name: "b", title: "B" },
      ],
    ): SurveyMultipleTextNode => ({
      props: { ...surveyMultipleTextNodePropsSchema.parse({ isRequired, items, name: "a", title }), id },
      type: SurveyNodeType.MultipleText,
    });
    const node = createNode();

    test("is a group named by the question's title, whose inputs are named by their titles", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(ResourceSurveyFieldMultipleText, {
        props: { error: "", isDisabled: false, node },
      });

      const labelledBy = component.get('[role="group"]').attributes("aria-labelledby");

      expect(component.get(`[id="${labelledBy}"]`).text()).toBe(title);
      expect(component.findAll("label").map((label) => label.text())).toStrictEqual(itemTitles);
    });

    test("marks an item required by its own flag, though its question is optional", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(ResourceSurveyFieldMultipleText, {
        props: { error: "", isDisabled: false, node: createNode(false, true) },
      });

      expect(component.findAll("label").map((label) => label.text())).toStrictEqual(["A *", "B"]);
      expect(component.findAll("input").map((input) => input.attributes("aria-required"))).toStrictEqual([
        "true",
        undefined,
      ]);
    });

    test("leaves an item optional inside a required question, since each item says whether it is required", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(ResourceSurveyFieldMultipleText, {
        props: { error: "", isDisabled: false, node: createNode(true) },
      });

      expect(component.findAll("label").map((label) => label.text())).toStrictEqual(itemTitles);
      expect(component.findAll("input").map((input) => input.attributes("aria-required"))).toStrictEqual([
        undefined,
        undefined,
      ]);
    });

    test("draws an email item as an email field", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(ResourceSurveyFieldMultipleText, {
        props: {
          error: "",
          isDisabled: false,
          node: createNode(false, false, [{ inputType: "email", name: "a", title: "A" }]),
        },
      });

      expect(component.get("input").attributes("type")).toBe("email");
    });

    test("takes the text typed into an item as that item's answer", async () => {
      expect.hasAssertions();

      const onUpdate = vi.fn<(answer: Record<string, SurveyAnswerValue>) => void>();
      const component = await mountSuspendedInHost(ResourceSurveyFieldMultipleText, {
        attrs: { "onUpdate:modelValue": onUpdate },
        props: { error: "", isDisabled: false, node },
      });
      const [first] = component.findAll("input");
      await first?.setValue(text);

      expect(onUpdate.mock.calls.map(([answer]) => answer)).toStrictEqual([{ a: text }]);
    });

    test("shows its error beside the group and marks each item invalid, not the group", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(ResourceSurveyFieldMultipleText, {
        props: { error, isDisabled: false, node },
      });

      expect(component.get('[role="alert"]').text()).toBe(error);
      expect(component.get('[role="group"]').attributes("aria-invalid")).toBeUndefined();
      expect(component.findAll("input").map((input) => input.attributes("aria-invalid"))).toStrictEqual([
        "true",
        "true",
      ]);
    });
  });
});
