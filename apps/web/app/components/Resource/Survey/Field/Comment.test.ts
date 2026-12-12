// @vitest-environment happy-dom
import type { SurveyAnswerValue, SurveyCommentNode } from "vue-survey-engine-headless";

import { mountInHost } from "#shared/test/mountInHost.test";
import SurveyFieldComment from "#src/components/Resource/Survey/Field/Comment.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";
import { surveyCommentNodePropsSchema, SurveyNodeType } from "vue-survey-engine-headless";

describe("resourceSurveyFieldComment", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const error = "message";
    const title = "title";
    const createNode = (): SurveyCommentNode => ({
      props: { ...surveyCommentNodePropsSchema.parse({ name: "a", title }), id: v7() },
      type: SurveyNodeType.Comment,
    });

    test("is named by the question's title, and draws a box of its rows", () => {
      expect.hasAssertions();

      const node = createNode();
      const component = mountInHost(SurveyFieldComment, { props: { error: "", isDisabled: false, node } });
      const control = component.get("textarea");

      expect(component.get(`label[for="${control.attributes("id")}"]`).text()).toBe(title);
      expect(control.attributes("rows")).toBe(String(node.props.rows));
    });

    test("answers with the text typed, and no answer once it is emptied", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: SurveyAnswerValue | undefined) => void>();
      const component = mountInHost(SurveyFieldComment, {
        props: { error: "", isDisabled: false, node: createNode(), "onUpdate:modelValue": onUpdateModelValue },
      });
      const control = component.get("textarea");
      await control.setValue("a");
      await control.setValue("");

      expect(onUpdateModelValue.mock.calls).toStrictEqual([["a"], [undefined]]);
    });

    test("shows its error beside it and marks it invalid", () => {
      expect.hasAssertions();

      const component = mountInHost(SurveyFieldComment, { props: { error, isDisabled: false, node: createNode() } });

      expect(component.get('[role="alert"]').text()).toBe(error);
      expect(component.get("textarea").attributes("aria-invalid")).toBe("true");
    });
  });
});
