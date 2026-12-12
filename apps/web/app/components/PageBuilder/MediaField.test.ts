// @vitest-environment nuxt
import { MimeType } from "#shared/models/file/MimeType";
import { TEST_ID, TEST_OTHER_ID, TEST_THIRD_ID } from "#shared/services/pageBuilder/constants.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PageBuilderMediaField from "#src/components/PageBuilder/MediaField.vue";
import { chooseFile } from "#src/components/Ui/driveFields.test";
import { usePageBuilderCanvasStore } from "#src/store/pageBuilder/canvas";
import { MimeCategory, ResourceType } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";

const { assetUrl, upload } = vi.hoisted(() => ({ assetUrl: "a", upload: { result: Promise.resolve("a") } }));
vi.mock(import("#src/composables/resource/useUploadResourceFile"), () => ({
  useUploadResourceFile: () => () => upload.result,
}));

describe("pageBuilderMediaField", () => {
  const TEST_IMAGE_FILE_NAME = "a";
  // The picker beside the upload reads the resource's files, which its own suite answers; these tests are the upload's
  const global = { stubs: { PageBuilderFilePicker: true } };

  test("a picked image uploads, and its asset url is emitted as the source of the node selected when it was picked", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    setSelectedNodeId(TEST_ID, TEST_OTHER_ID);

    const onUpdate = vi.fn<(url: string, nodeId: string) => void>();
    const component = await mountSuspendedInHost(PageBuilderMediaField, {
      attrs: { onUpdate },
      global,
      props: { category: MimeCategory.Image, resourceId: TEST_ID, type: ResourceType.Email },
    });
    await chooseFile(component, new File([], TEST_IMAGE_FILE_NAME, { type: MimeType.Png }));
    await flushPromises();

    expect(onUpdate).toHaveBeenCalledExactlyOnceWith(assetUrl, TEST_OTHER_ID);
  });

  test("an upload that lands after the selection moved still names the node its image was picked for", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    setSelectedNodeId(TEST_ID, TEST_OTHER_ID);
    const { promise, resolve } = Promise.withResolvers<string>();
    upload.result = promise;

    const onUpdate = vi.fn<(url: string, nodeId: string) => void>();
    const component = await mountSuspendedInHost(PageBuilderMediaField, {
      attrs: { onUpdate },
      global,
      props: { category: MimeCategory.Image, resourceId: TEST_ID, type: ResourceType.Email },
    });
    await chooseFile(component, new File([], TEST_IMAGE_FILE_NAME, { type: MimeType.Png }));
    setSelectedNodeId(TEST_ID, TEST_THIRD_ID);
    resolve(assetUrl);
    await flushPromises();

    expect(onUpdate).toHaveBeenCalledExactlyOnceWith(assetUrl, TEST_OTHER_ID);
  });
});
