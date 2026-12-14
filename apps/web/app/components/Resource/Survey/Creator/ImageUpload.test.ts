// @vitest-environment nuxt
import type { SurveyDocument } from "vue-survey-engine-headless";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { getButtonByText } from "#src/components/Resource/Survey/Creator/getButtonByText.test";
import ResourceSurveyCreatorImageUpload from "#src/components/Resource/Survey/Creator/ImageUpload.vue";
import { chooseFile } from "#src/components/Ui/chooseFile.test";
import { useSurveyFiles } from "#src/composables/survey/useSurveyFiles";
import { useSurveyCreatorStore } from "#src/store/survey/creator";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";
import { getBlockNode } from "vue-block-editor-headless";
import { surveyDocumentSchema, surveyNodeChildren, SurveyNodeType } from "vue-survey-engine-headless";

const { deleteFile, uploadFile } = vi.hoisted(() => ({
  deleteFile: vi.fn<(id: string, url: string) => void>(),
  uploadFile: vi.fn<(file: File) => Promise<string>>(),
}));

vi.mock(import("#src/composables/resource/useUploadResourceFile"), () => ({ useUploadResourceFile: () => uploadFile }));
vi.mock(import("#src/composables/resource/useDeleteResourceFile"), () => ({ useDeleteResourceFile: () => deleteFile }));

// A survey whose one page holds one image question, of the given picture
const createDocument = (imageLink: string) =>
  surveyDocumentSchema.parse({
    content: [
      {
        props: {
          children: [{ props: { id: v7(), imageLink, name: "image" }, type: SurveyNodeType.Image }],
          enableIf: "",
          id: v7(),
        },
        type: SurveyNodeType.Page,
      },
    ],
    root: { props: { backgroundImage: "" } },
  });

const getImageLink = (document: SurveyDocument, pointer: string) => {
  const node = getBlockNode(document, pointer, surveyNodeChildren);
  return node?.type === SurveyNodeType.Image ? node.props.imageLink : undefined;
};

describe("resourceSurveyCreatorImageUpload", () => {
  const pointer = "/content/0/props/children/0";
  const url = "b";

  test("a picked image uploads, and its url is written to the image question at the pointer", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { load } = surveyCreatorStore;
    load(createDocument(""));
    const { document: surveyDocument } = storeToRefs(surveyCreatorStore);
    uploadFile.mockResolvedValue(url);

    const component = await mountSuspendedInHost(ResourceSurveyCreatorImageUpload, { props: { pointer } });
    await chooseFile(component, new File(["a"], "a", { type: "image/png" }));

    expect(getImageLink(surveyDocument.value, pointer)).toBe(url);
  });

  test("removing the image asks first, and keeps the picture until the removal is confirmed", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { load } = surveyCreatorStore;
    load(createDocument(url));
    const { document: surveyDocument } = storeToRefs(surveyCreatorStore);

    const component = await mountSuspendedInHost(ResourceSurveyCreatorImageUpload, { props: { pointer } });
    await getButtonByText(component, "Remove image")?.trigger("click");
    await flushPromises();

    expect(getImageLink(surveyDocument.value, pointer)).toBe(url);

    await getButtonByText(component, "Remove")?.trigger("click");
    await flushPromises();

    expect(getImageLink(surveyDocument.value, pointer)).toBe("");
  });

  // The editor opens on a question with no picture, uploads one, removes it, and closes: the picture is then deleted
  test("an image uploaded and removed in the session is deleted when the editor closes", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { load } = surveyCreatorStore;
    load(createDocument(""));
    const { document: surveyDocument } = storeToRefs(surveyCreatorStore);
    const { sweep, track } = useSurveyFiles();
    track(surveyDocument.value);
    uploadFile.mockResolvedValue(url);

    const component = await mountSuspendedInHost(ResourceSurveyCreatorImageUpload, { props: { pointer } });
    await chooseFile(component, new File(["a"], "a", { type: "image/png" }));
    await getButtonByText(component, "Remove image")?.trigger("click");
    await getButtonByText(component, "Remove")?.trigger("click");
    await flushPromises();
    sweep(surveyDocument.value);

    expect(deleteFile).toHaveBeenCalledExactlyOnceWith("", url);
  });
});
