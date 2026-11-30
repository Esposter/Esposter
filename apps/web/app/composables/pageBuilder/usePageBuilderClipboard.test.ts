// @vitest-environment happy-dom
import type { TextNode } from "#shared/models/pageBuilder/TextNode";
import type { WebpageDocument } from "#shared/models/pageBuilder/WebpageDocument";

import { WebpageNodeType } from "#shared/models/pageBuilder/WebpageNodeType";
import { TEST_ROOT } from "#shared/services/pageBuilder/constants.test";
import { usePageBuilderClipboard } from "#src/composables/pageBuilder/usePageBuilderClipboard";
import { usePageBuilderMoves } from "#src/composables/pageBuilder/usePageBuilderMoves";
import { PageBuilderEditor } from "#src/models/pageBuilder/PageBuilderEditor";
import { CANNOT_GO_HERE_MESSAGE } from "#src/services/pageBuilder/constants";
import { TEST_ROOT_TEXT_ID, TEST_TEXT_CONTENT } from "#src/services/pageBuilder/constants.test";
import { emailKind } from "#src/services/pageBuilder/emailKind";
import { serializeClipboardNodes } from "#src/services/pageBuilder/serializeClipboardNodes";
import { webpageKind } from "#src/services/pageBuilder/webpageKind";
import { usePageBuilderCanvasStore } from "#src/store/pageBuilder/canvas";
import { usePageBuilderDocumentStore } from "#src/store/pageBuilder/document";
import { createPinia, setActivePinia } from "pinia";
import { v7 } from "uuid";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const createTextNode = (id: string): TextNode => ({
  props: { content: TEST_TEXT_CONTENT, elementId: "", id },
  type: WebpageNodeType.Text,
});

// A clipboard held in memory, so the text a copy writes is what the next paste reads
const stubClipboard = () => {
  const clipboard = { text: "" };
  vi.stubGlobal("navigator", {
    clipboard: {
      readText: () => Promise.resolve(clipboard.text),
      writeText: (text: string) => {
        clipboard.text = text;
        return Promise.resolve();
      },
    },
  });
  return clipboard;
};

// The clipboard of an open webpage, read from the document store the way the shell reads it
const createClipboard = (
  resourceId: string,
  announce: (message: string) => void,
  deleteNode: (nodeId: string) => boolean,
) => {
  const pageBuilderDocumentStore = usePageBuilderDocumentStore();
  const { getDocument } = pageBuilderDocumentStore;
  return usePageBuilderClipboard(webpageKind, () => getDocument(resourceId), resourceId, announce, deleteNode);
};

const openResource = (content: WebpageDocument["content"]) => {
  const resourceId = v7();
  const pageBuilderDocumentStore = usePageBuilderDocumentStore();
  const { setDocument } = pageBuilderDocumentStore;
  setDocument(resourceId, webpageKind, { content, root: TEST_ROOT });
  return resourceId;
};

describe(usePageBuilderClipboard, () => {
  const REFUSAL_MESSAGE = "A webpage block cannot be pasted into an email";
  // A type name no webpage node holds, written over a copied text node's tag in the clipboard text
  const UNKNOWN_NODE_TYPE = "a";

  beforeEach(() => {
    setActivePinia(createPinia());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("a node pasted into another webpage appears as a copy", async () => {
    expect.hasAssertions();

    stubClipboard();
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument } = pageBuilderDocumentStore;
    const sourceId = openResource([createTextNode(TEST_ROOT_TEXT_ID)]);
    setSelectedNodeId(sourceId, TEST_ROOT_TEXT_ID);
    await createClipboard(
      sourceId,
      vi.fn<(message: string) => void>(),
      vi.fn<(nodeId: string) => boolean>(),
    ).copySelected();

    const targetId = openResource([]);
    await createClipboard(
      targetId,
      vi.fn<(message: string) => void>(),
      vi.fn<(nodeId: string) => boolean>(),
    ).pasteSelected();

    const pastedNode = getDocument(targetId)?.content[0];

    expect(pastedNode).toStrictEqual({
      props: { content: TEST_TEXT_CONTENT, elementId: "", id: pastedNode?.props.id },
      type: WebpageNodeType.Text,
    });
    expect(pastedNode?.props.id).not.toBe(TEST_ROOT_TEXT_ID);
  });

  test("a clipboard copied from the webpage editor is refused in an email", async () => {
    expect.hasAssertions();

    // A webpage's node types never parse as an email's, so the paste is refused on the editor the clipboard was copied
    // From
    const clipboard = stubClipboard();
    clipboard.text = serializeClipboardNodes({ editor: PageBuilderEditor.Webpage, nodes: [] });
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getEmailDocument, setEmailDocument } = pageBuilderDocumentStore;
    const targetId = v7();
    setEmailDocument(targetId, emailKind, { content: [], root: { props: { lang: "", title: "" } } });
    const announce = vi.fn<(message: string) => void>();
    await usePageBuilderClipboard(
      emailKind,
      () => getEmailDocument(targetId),
      targetId,
      announce,
      vi.fn<(nodeId: string) => boolean>(),
    ).pasteSelected();

    expect(announce.mock.calls).toStrictEqual([[REFUSAL_MESSAGE]]);
    expect(getEmailDocument(targetId)?.content).toStrictEqual([]);
  });

  test("empty clipboard text is announced as a block that cannot go here on paste", async () => {
    expect.hasAssertions();

    stubClipboard();
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument } = pageBuilderDocumentStore;
    const targetId = openResource([]);
    const announce = vi.fn<(message: string) => void>();
    await createClipboard(targetId, announce, vi.fn<(nodeId: string) => boolean>()).pasteSelected();

    expect(announce.mock.calls).toStrictEqual([[CANNOT_GO_HERE_MESSAGE]]);
    expect(getDocument(targetId)?.content).toStrictEqual([]);
  });

  test("a clipboard node of a type no webpage holds is announced as a block that cannot go here on paste", async () => {
    expect.hasAssertions();

    const clipboard = stubClipboard();
    clipboard.text = serializeClipboardNodes({
      editor: PageBuilderEditor.Webpage,
      nodes: [createTextNode(TEST_ROOT_TEXT_ID)],
    }).replace(`"type":"${WebpageNodeType.Text}"`, `"type":"${UNKNOWN_NODE_TYPE}"`);
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument } = pageBuilderDocumentStore;
    const targetId = openResource([]);
    const announce = vi.fn<(message: string) => void>();
    await createClipboard(targetId, announce, vi.fn<(nodeId: string) => boolean>()).pasteSelected();

    expect(announce.mock.calls).toStrictEqual([[CANNOT_GO_HERE_MESSAGE]]);
    expect(getDocument(targetId)?.content).toStrictEqual([]);
  });

  test("cut deletes the node it copied when the selection moves while the clipboard write waits", async () => {
    expect.hasAssertions();

    const writeGate = Promise.withResolvers<void>();
    vi.stubGlobal("navigator", { clipboard: { writeText: () => writeGate.promise } });
    const otherNodeId = v7();
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument } = pageBuilderDocumentStore;
    const resourceId = openResource([createTextNode(TEST_ROOT_TEXT_ID), createTextNode(otherNodeId)]);
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    const { deleteNode } = usePageBuilderMoves(
      webpageKind,
      () => getDocument(resourceId),
      resourceId,
      vi.fn<(message: string) => void>(),
    );
    const cut = createClipboard(resourceId, vi.fn<(message: string) => void>(), deleteNode).cutSelected();
    setSelectedNodeId(resourceId, otherNodeId);
    writeGate.resolve();
    await cut;

    expect(getDocument(resourceId)?.content).toStrictEqual([createTextNode(otherNodeId)]);
  });

  test("cut announces nothing when the node is deleted while the clipboard write waits", async () => {
    expect.hasAssertions();

    const writeGate = Promise.withResolvers<void>();
    vi.stubGlobal("navigator", { clipboard: { writeText: () => writeGate.promise } });
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument } = pageBuilderDocumentStore;
    const resourceId = openResource([createTextNode(TEST_ROOT_TEXT_ID)]);
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    const { deleteNode } = usePageBuilderMoves(
      webpageKind,
      () => getDocument(resourceId),
      resourceId,
      vi.fn<(message: string) => void>(),
    );
    const announce = vi.fn<(message: string) => void>();
    const cut = createClipboard(resourceId, announce, deleteNode).cutSelected();
    deleteNode(TEST_ROOT_TEXT_ID);
    writeGate.resolve();
    await cut;

    expect(announce.mock.calls).toStrictEqual([]);
  });

  test("copy with a denied clipboard changes nothing", async () => {
    expect.hasAssertions();

    vi.stubGlobal("navigator", { clipboard: { writeText: () => Promise.reject(new Error(" ")) } });
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument } = pageBuilderDocumentStore;
    const resourceId = openResource([createTextNode(TEST_ROOT_TEXT_ID)]);
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    const announce = vi.fn<(message: string) => void>();
    await createClipboard(resourceId, announce, vi.fn<(nodeId: string) => boolean>()).copySelected();

    expect(announce.mock.calls).toStrictEqual([["Could not copy block"]]);
    expect(getDocument(resourceId)?.content).toStrictEqual([createTextNode(TEST_ROOT_TEXT_ID)]);
  });
});
