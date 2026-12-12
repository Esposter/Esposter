// @vitest-environment nuxt
import {
  createTestImageNode,
  TEST_ID,
  TEST_OTHER_ID,
  TEST_ROOT,
  TEST_URL,
} from "#shared/services/pageBuilder/constants.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PageBuilderCanvasNodeToolbar from "#src/components/PageBuilder/Canvas/NodeToolbar.vue";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { TEST_NESTED_TEXT_ID, TEST_SECTION_ID, TEST_WEBPAGE } from "#src/services/pageBuilder/constants.test";
import { webpageKind } from "#src/services/pageBuilder/webpageKind";
import { usePageBuilderCanvasStore } from "#src/store/pageBuilder/canvas";
import { usePageBuilderDocumentStore } from "#src/store/pageBuilder/document";
import { describe, expect, test, vi } from "vitest";

describe("pageBuilderCanvasNodeToolbar", () => {
  test("the toolbar offers the node's moves, and Duplicate copies the node after itself", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { getSelectedNodeId, setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument, setDocument } = pageBuilderDocumentStore;
    setDocument(TEST_ID, webpageKind, { content: [createTestImageNode(TEST_URL, TEST_OTHER_ID)], root: TEST_ROOT });
    setSelectedNodeId(TEST_ID, TEST_OTHER_ID);

    const component = await mountSuspendedInHost(PageBuilderCanvasNodeToolbar, {
      props: {
        announce: vi.fn<(message: string) => void>(),
        kind: webpageKind,
        position: { left: 0, top: 0 },
        resourceId: TEST_ID,
      },
    });

    // The delete's confirm dialog renders inline with the toolbar, so its buttons are left out
    const toolbarButtons = component
      .findAll("button")
      .filter((button) => button.element.closest(".ui-dialog") === null);

    expect(toolbarButtons.map((button) => button.attributes("aria-label"))).toStrictEqual([
      "Select parent",
      "Drag to move",
      "Move up",
      "Move down",
      "Move to…",
      "Duplicate",
      "Delete",
    ]);

    await component.get("button[aria-label='Duplicate']").trigger("click");
    const copyId = getSelectedNodeId(TEST_ID);

    expect(getDocument(TEST_ID)?.content).toStrictEqual([
      createTestImageNode(TEST_URL, TEST_OTHER_ID),
      createTestImageNode(TEST_URL, copyId),
    ]);
  });

  test("the toolbar's delete removes the node only once its confirm answers", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument, setDocument } = pageBuilderDocumentStore;
    setDocument(TEST_ID, webpageKind, { content: [createTestImageNode(TEST_URL, TEST_OTHER_ID)], root: TEST_ROOT });
    setSelectedNodeId(TEST_ID, TEST_OTHER_ID);

    const component = await mountSuspendedInHost(PageBuilderCanvasNodeToolbar, {
      props: {
        announce: vi.fn<(message: string) => void>(),
        kind: webpageKind,
        position: { left: 0, top: 0 },
        resourceId: TEST_ID,
      },
    });

    await component.get("button[aria-label='Delete']").trigger("click");

    expect(getDocument(TEST_ID)?.content).toHaveLength(1);

    await component.get(`button[data-variant="${UiButtonVariant.Danger}"]`).trigger("click");

    expect(getDocument(TEST_ID)?.content).toStrictEqual([]);
  });

  test("the toolbar's select parent selects the node holding the selected one", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { getSelectedNodeId, setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;
    setDocument(TEST_ID, webpageKind, TEST_WEBPAGE);
    setSelectedNodeId(TEST_ID, TEST_NESTED_TEXT_ID);

    const component = await mountSuspendedInHost(PageBuilderCanvasNodeToolbar, {
      props: {
        announce: vi.fn<(message: string) => void>(),
        kind: webpageKind,
        position: { left: 0, top: 0 },
        resourceId: TEST_ID,
      },
    });

    await component.get("button[aria-label='Select parent']").trigger("click");

    expect(getSelectedNodeId(TEST_ID)).toBe(TEST_SECTION_ID);
  });

  test("a delete confirm open when the toolbar unmounts releases the editor's keys", async () => {
    expect.hasAssertions();

    const onUpdateIsDeleteOpen = vi.fn<(isDeleteOpen: boolean) => void>();
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;
    setDocument(TEST_ID, webpageKind, { content: [createTestImageNode(TEST_URL, TEST_OTHER_ID)], root: TEST_ROOT });
    setSelectedNodeId(TEST_ID, TEST_OTHER_ID);

    const component = await mountSuspendedInHost(PageBuilderCanvasNodeToolbar, {
      props: {
        announce: vi.fn<(message: string) => void>(),
        isDeleteOpen: true,
        kind: webpageKind,
        "onUpdate:isDeleteOpen": onUpdateIsDeleteOpen,
        position: { left: 0, top: 0 },
        resourceId: TEST_ID,
      },
    });

    component.unmount();

    expect(onUpdateIsDeleteOpen).toHaveBeenCalledExactlyOnceWith(false);
  });
});
