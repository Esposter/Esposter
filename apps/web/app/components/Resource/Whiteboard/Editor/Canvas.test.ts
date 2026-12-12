// @vitest-environment nuxt
import { MimeType } from "#shared/models/file/MimeType";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceWhiteboardEditorCanvas from "#src/components/Resource/Whiteboard/Editor/Canvas.vue";
import { getSha256Hex } from "#src/services/shared/getSha256Hex";
import { WHITEBOARD_IMAGE_SIZE } from "#src/services/whiteboard/palette/constants";
import { useWhiteboardStore } from "#src/store/resource/whiteboard/index";
import { flushPromises } from "@vue/test-utils";
import { assert, describe, expect, test, vi } from "vitest";

const { uploadResourceFileMock } = vi.hoisted(() => ({
  uploadResourceFileMock: vi.fn<(file: File, hash?: string) => Promise<string>>(),
}));

// The upload is covered by useUploadResourceFile's own suite, so it is mocked at its seam here
vi.mock(import("#src/composables/resource/useUploadResourceFile"), () => ({
  useUploadResourceFile: () => uploadResourceFileMock,
}));

// A drop carries its files in the event's data transfer.
// The event constructor does not take that, so it is set on the event.
const dropFiles = (target: EventTarget, files: File[], clientX: number, clientY: number) => {
  const event = new MouseEvent("drop", { bubbles: true, cancelable: true, clientX, clientY });
  Object.defineProperty(event, "dataTransfer", { value: { files } });
  target.dispatchEvent(event);
};

describe("resourceWhiteboardEditorCanvas", () => {
  test("a dropped image is stored as a file asset and placed at the drop point", async () => {
    expect.hasAssertions();

    const imageFile = new File(["a"], "a.png", { type: MimeType.Png });
    const fileId = await getSha256Hex(new Uint8Array(await imageFile.arrayBuffer()));
    // The drop hashes the file before it uploads it.
    // So the test waits for the upload to be called, rather than for a fixed number of ticks.
    const uploadCalled = new Promise<void>((resolve) => {
      uploadResourceFileMock.mockImplementation((_file, hash) => {
        resolve();
        return Promise.resolve(hash ?? "");
      });
    });
    const wrapper = await mountSuspendedInHost(ResourceWhiteboardEditorCanvas);
    const canvas = wrapper.element.firstElementChild;
    assert.exists(canvas);

    dropFiles(canvas, [imageFile], 300, 200);
    await uploadCalled;
    await flushPromises();

    const whiteboardStore = useWhiteboardStore();
    const { whiteboard } = storeToRefs(whiteboardStore);
    const [image] = whiteboard.value.elements;

    expect(uploadResourceFileMock).toHaveBeenCalledExactlyOnceWith(imageFile, fileId);
    expect(image).toHaveProperty("fileId", fileId);
    expect(image).toHaveProperty("x", 300 - WHITEBOARD_IMAGE_SIZE.width / 2);
    expect(image).toHaveProperty("y", 200 - WHITEBOARD_IMAGE_SIZE.height / 2);
  });

  test("a dropped file that is not an image places nothing", async () => {
    expect.hasAssertions();

    const textFile = new File(["a"], "a.txt", { type: MimeType.PlainText });
    const wrapper = await mountSuspendedInHost(ResourceWhiteboardEditorCanvas);
    const canvas = wrapper.element.firstElementChild;
    assert.exists(canvas);

    dropFiles(canvas, [textFile], 300, 200);
    await flushPromises();

    const whiteboardStore = useWhiteboardStore();
    const { whiteboard } = storeToRefs(whiteboardStore);

    expect(uploadResourceFileMock).not.toHaveBeenCalled();
    expect(whiteboard.value.elements).toStrictEqual([]);
  });

  test("a drop that carries no file is left to its target", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(ResourceWhiteboardEditorCanvas);
    const canvas = wrapper.element.firstElementChild;
    assert.exists(canvas);
    const event = new MouseEvent("drop", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "dataTransfer", { value: { files: [] } });

    canvas.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
  });
});
