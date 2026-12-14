// @vitest-environment nuxt
import type { VueWrapper } from "@vue/test-utils";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSurveyCreatorTheme from "#src/components/Resource/Survey/Creator/Theme.vue";
import { chooseFile } from "#src/components/Ui/chooseFile.test";
import { chooseOption } from "#src/components/Ui/chooseOption.test";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { useSurveyFiles } from "#src/composables/survey/useSurveyFiles";
import { UiStyles } from "#src/models/ui/UiStyle";
import { EMPTY_FILE_MESSAGE } from "#src/services/file/constants";
import { useAlertStore } from "#src/store/alert";
import { useSurveyCreatorStore } from "#src/store/survey/creator";
import { DOMWrapper, flushPromises } from "@vue/test-utils";
import { assert, describe, expect, test, vi } from "vitest";
import { surveyDocumentSchema, SurveyProgressBarPlacement } from "vue-survey-engine-headless";

const { deleteFile, uploadFile } = vi.hoisted(() => ({
  deleteFile: vi.fn<(id: string, url: string) => void>(),
  uploadFile: vi.fn<(file: File) => Promise<string>>(),
}));

vi.mock(import("#src/composables/resource/useUploadResourceFile"), () => ({ useUploadResourceFile: () => uploadFile }));
vi.mock(import("#src/composables/resource/useDeleteResourceFile"), () => ({ useDeleteResourceFile: () => deleteFile }));

// A file field is its label span over the field's button, the picker's input beside them, all in one root element, so
// The field is found by its label and the root is what a pick is made through
const findFileField = (component: VueWrapper, label: string) => {
  const labelElement = component.findAll("span").find((element) => element.text() === label);
  return labelElement && new DOMWrapper(labelElement.element.parentElement);
};

describe("resourceSurveyCreatorTheme", () => {
  const accentColor = "#00ff00";

  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    test("the accent colour is applied to the preview as the library's accent token", async () => {
      expect.hasAssertions();

      const surveyCreatorStore = useSurveyCreatorStore();
      const { load } = surveyCreatorStore;
      load(surveyDocumentSchema.parse({ content: [], root: { props: { accentColor, backgroundImage: "" } } }));

      const component = await mountSuspendedInHost(ResourceSurveyCreatorTheme);

      expect(component.get('[aria-label="Preview"]').attributes("style")).toBe(`--ui-accent: ${accentColor};`);
    });

    test("clearing the accent colour writes an empty one to the survey's root", async () => {
      expect.hasAssertions();

      const surveyCreatorStore = useSurveyCreatorStore();
      const { load } = surveyCreatorStore;
      load(surveyDocumentSchema.parse({ content: [], root: { props: { accentColor, backgroundImage: "" } } }));
      const { document: surveyDocument } = storeToRefs(surveyCreatorStore);

      const component = await mountSuspendedInHost(ResourceSurveyCreatorTheme);
      await component
        .findAll("button")
        .find((button) => button.text() === "Clear accent colour")
        ?.trigger("click");
      await flushPromises();

      expect(surveyDocument.value.root.props.accentColor).toBe("");
    });

    test("the progress bar select writes the placement it picks to the survey's root", async () => {
      expect.hasAssertions();

      const surveyCreatorStore = useSurveyCreatorStore();
      const { load } = surveyCreatorStore;
      load(surveyDocumentSchema.parse({ content: [], root: { props: { backgroundImage: "" } } }));
      const { document: surveyDocument } = storeToRefs(surveyCreatorStore);

      const component = await mountSuspendedInHost(ResourceSurveyCreatorTheme);
      await chooseOption(component, SurveyProgressBarPlacement.Bottom);

      expect(surveyDocument.value.root.props.showProgressBar).toBe(SurveyProgressBarPlacement.Bottom);
    });

    test("flipping the question numbers switch writes its state to the survey's root", async () => {
      expect.hasAssertions();

      const surveyCreatorStore = useSurveyCreatorStore();
      const { load } = surveyCreatorStore;
      load(surveyDocumentSchema.parse({ content: [], root: { props: { backgroundImage: "" } } }));
      const { document: surveyDocument } = storeToRefs(surveyCreatorStore);

      const component = await mountSuspendedInHost(ResourceSurveyCreatorTheme);
      await component.get('[role="switch"]').trigger("click");
      await flushPromises();

      expect(surveyDocument.value.root.props.isQuestionNumbersVisible).toBe(true);
    });

    test("the progress bar select and the question numbers switch show the settings the survey holds", async () => {
      expect.hasAssertions();

      const surveyCreatorStore = useSurveyCreatorStore();
      const { load } = surveyCreatorStore;
      load(
        surveyDocumentSchema.parse({
          content: [],
          root: {
            props: {
              backgroundImage: "",
              isQuestionNumbersVisible: true,
              showProgressBar: SurveyProgressBarPlacement.Top,
            },
          },
        }),
      );

      const component = await mountSuspendedInHost(ResourceSurveyCreatorTheme);

      expect(component.get('[role="combobox"]').text()).toBe("Top of the survey");
      expect(component.get('[role="switch"]').attributes("aria-checked")).toBe("true");
    });

    // The editor opens on a survey with no logo, uploads one, removes it, and closes: the logo's file is then deleted
    test("a logo uploaded and removed in the session is deleted when the editor closes", async () => {
      expect.hasAssertions();

      const surveyCreatorStore = useSurveyCreatorStore();
      const { load } = surveyCreatorStore;
      load(surveyDocumentSchema.parse({ content: [], root: { props: { backgroundImage: "" } } }));
      const { document: surveyDocument } = storeToRefs(surveyCreatorStore);
      const { sweep, track } = useSurveyFiles();
      track(surveyDocument.value);
      const url = "b";
      uploadFile.mockResolvedValue(url);

      const component = await mountSuspendedInHost(ResourceSurveyCreatorTheme);
      const logoField = findFileField(component, "Logo");
      assert.exists(logoField);
      await chooseFile(logoField, new File(["a"], "a", { type: "image/png" }));
      await component
        .findAll("button")
        .find((button) => button.text() === "Remove logo")
        ?.trigger("click");
      await flushPromises();
      sweep(surveyDocument.value);

      expect(deleteFile).toHaveBeenCalledExactlyOnceWith("", url);
    });

    test("owner uploads a background picture on the theme tab", async () => {
      expect.hasAssertions();

      const surveyCreatorStore = useSurveyCreatorStore();
      const { load } = surveyCreatorStore;
      load(surveyDocumentSchema.parse({ content: [], root: { props: { backgroundImage: "" } } }));
      const { document: surveyDocument } = storeToRefs(surveyCreatorStore);
      const url = "b";
      uploadFile.mockResolvedValue(url);

      const component = await mountSuspendedInHost(ResourceSurveyCreatorTheme);
      const field = findFileField(component, "Background picture");
      assert.exists(field);
      await chooseFile(field, new File(["a"], "a", { type: "image/png" }));

      expect(surveyDocument.value.root.props.backgroundImage).toBe(url);
    });

    test("owner removes the background picture", async () => {
      expect.hasAssertions();

      const surveyCreatorStore = useSurveyCreatorStore();
      const { load } = surveyCreatorStore;
      load(surveyDocumentSchema.parse({ content: [], root: { props: { backgroundImage: "b" } } }));
      const { document: surveyDocument } = storeToRefs(surveyCreatorStore);

      const component = await mountSuspendedInHost(ResourceSurveyCreatorTheme);
      await component
        .findAll("button")
        .find((button) => button.text() === "Remove background picture")
        ?.trigger("click");
      await flushPromises();

      expect(surveyDocument.value.root.props.backgroundImage).toBe("");
    });

    test("a rejected background picture leaves the survey unchanged", async () => {
      expect.hasAssertions();

      const surveyCreatorStore = useSurveyCreatorStore();
      const { load } = surveyCreatorStore;
      load(surveyDocumentSchema.parse({ content: [], root: { props: { backgroundImage: "" } } }));
      const { document: surveyDocument } = storeToRefs(surveyCreatorStore);
      const alertStore = useAlertStore();
      const { alerts } = storeToRefs(alertStore);

      const component = await mountSuspendedInHost(ResourceSurveyCreatorTheme);
      const field = findFileField(component, "Background picture");
      assert.exists(field);
      await chooseFile(field, new File([], "a", { type: "image/png" }));

      expect(uploadFile).not.toHaveBeenCalled();
      expect(alerts.value.map(({ text }) => text)).toStrictEqual([`a: ${EMPTY_FILE_MESSAGE}`]);
      expect(surveyDocument.value.root.props.backgroundImage).toBe("");
    });

    test.each(["Logo", "Background picture"])("the %s field is pending while its upload is out", async (label) => {
      expect.hasAssertions();

      const surveyCreatorStore = useSurveyCreatorStore();
      const { load } = surveyCreatorStore;
      load(surveyDocumentSchema.parse({ content: [], root: { props: { backgroundImage: "" } } }));
      const { promise, resolve } = Promise.withResolvers<string>();
      uploadFile.mockReturnValueOnce(promise);

      const component = await mountSuspendedInHost(ResourceSurveyCreatorTheme);
      const field = findFileField(component, label);
      assert.exists(field);
      await chooseFile(field, new File(["a"], "a", { type: "image/png" }));

      expect(field.get("button").attributes("aria-busy")).toBe("true");

      resolve("b");
      await flushPromises();

      expect(field.get("button").attributes("aria-busy")).toBeUndefined();
    });

    test("the theme tab preview draws the picture as the respondent page does", async () => {
      expect.hasAssertions();

      const surveyCreatorStore = useSurveyCreatorStore();
      const { load } = surveyCreatorStore;
      load(surveyDocumentSchema.parse({ content: [], root: { props: { backgroundImage: "a" } } }));

      const component = await mountSuspendedInHost(ResourceSurveyCreatorTheme);

      expect(component.get('[aria-label="Preview"] img').attributes("src")).toBe("/a");
    });
  });
});
