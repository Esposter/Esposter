// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSurveyFieldImage from "#src/components/Resource/Survey/Field/Image.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";
import { surveyImageNodePropsSchema, SurveyNodeType } from "vue-survey-engine-headless";

describe("resourceSurveyFieldImage", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const imageLink = "/image";

    test("draws its picture with its alternative text", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(ResourceSurveyFieldImage, {
        props: {
          error: "",
          isDisabled: false,
          node: {
            props: { ...surveyImageNodePropsSchema.parse({ altText: "a", imageLink, name: "a" }), id: v7() },
            type: SurveyNodeType.Image,
          },
        },
      });
      const image = component.get("img");

      expect(image.attributes("src")).toBe(imageLink);
      expect(image.attributes("alt")).toBe("a");
    });

    test("is decorative, with an empty alternative text, when it has none", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(ResourceSurveyFieldImage, {
        props: {
          error: "",
          isDisabled: false,
          node: {
            props: { ...surveyImageNodePropsSchema.parse({ altText: "", imageLink, name: "a" }), id: v7() },
            type: SurveyNodeType.Image,
          },
        },
      });

      expect(component.get("img").attributes("alt")).toBe("");
    });
  });
});
