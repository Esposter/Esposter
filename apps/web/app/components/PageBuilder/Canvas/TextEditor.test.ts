// @vitest-environment nuxt
import { WebpageNodeType } from "#shared/models/pageBuilder/WebpageNodeType";
import { TEST_ID, TEST_ROOT } from "#shared/services/pageBuilder/constants.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PageBuilderCanvasTextEditor from "#src/components/PageBuilder/Canvas/TextEditor.vue";
import { TEST_ROOT_TEXT_ID, TEST_SECTION_ID, TEST_TEXT_CONTENT } from "#src/services/pageBuilder/constants.test";
import { emailKind } from "#src/services/pageBuilder/emailKind";
import { webpageKind } from "#src/services/pageBuilder/webpageKind";
import { usePageBuilderCanvasStore } from "#src/store/pageBuilder/canvas";
import { usePageBuilderDocumentStore } from "#src/store/pageBuilder/document";
import { usePageBuilderHistoryStore } from "#src/store/pageBuilder/history";
import { useRichTextSuggestionStore } from "#src/store/richTextEditor/suggestion";
import { Editor } from "@tiptap/core";
import { flushPromises } from "@vue/test-utils";
import { MjmlNodeType } from "mjml-blocks";
import { v7 } from "uuid";
import { afterEach, assert, beforeEach, describe, expect, test, vi } from "vitest";

const mountEditingText = async () => {
  const resourceId = v7();
  const pageBuilderDocumentStore = usePageBuilderDocumentStore();
  const { setDocument } = pageBuilderDocumentStore;
  setDocument(resourceId, webpageKind, {
    content: [
      { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
    ],
    root: TEST_ROOT,
  });
  const component = await mountSuspendedInHost(PageBuilderCanvasTextEditor, {
    props: { kind: webpageKind, nodeId: TEST_ROOT_TEXT_ID, resourceId },
  });
  await vi.advanceTimersByTimeAsync(0);
  const editor = vi.mocked(Editor.prototype.mount).mock.contexts.at(-1) as Editor;
  assert.exists(editor);
  return { component, editor };
};

describe("pageBuilderCanvasTextEditor", () => {
  // An editor takes its focus, and its caret at the end of the text, on a timer it sets as it mounts; only `setTimeout`
  // Is faked, so the promises the suite flushes keep running
  // The host mounts no component the suite can read the editor from, so each mount's editor is read off the mount call
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    vi.spyOn(Editor.prototype, "mount");
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.mocked(Editor.prototype.mount).mockRestore();
  });

  test("begins editing at the end of its text", async () => {
    expect.hasAssertions();

    const { component, editor } = await mountEditingText();

    expect(editor.state.selection.head).toBe(editor.state.doc.content.size - 1);

    component.unmount();
  });

  test("leaves a reader who is typing elsewhere alone", async () => {
    expect.hasAssertions();

    const typing = window.document.createElement("textarea");
    window.document.body.append(typing);
    typing.focus();
    const { component, editor } = await mountEditingText();

    expect(window.document.activeElement).toBe(typing);
    expect(editor.state.selection.head).toBe(1);

    typing.remove();
    component.unmount();
  });

  test("a text node being edited shows its own text in the editor", async () => {
    expect.hasAssertions();

    const resourceId = v7();
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });

    const component = await mountSuspendedInHost(PageBuilderCanvasTextEditor, {
      props: { kind: webpageKind, nodeId: TEST_ROOT_TEXT_ID, resourceId },
    });
    await nextTick();

    expect(component.get(".ProseMirror").text()).toBe(TEST_ID);

    component.unmount();
  });

  test("escape leaves a text node being edited", async () => {
    expect.hasAssertions();

    const resourceId = v7();
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { getEditingNodeId, setEditingNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument, setDocument } = pageBuilderDocumentStore;
    const pageBuilderHistoryStore = usePageBuilderHistoryStore();
    const { getUndoLabel, undo } = pageBuilderHistoryStore;
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setEditingNodeId(resourceId, TEST_ROOT_TEXT_ID);
    const component = await mountSuspendedInHost(PageBuilderCanvasTextEditor, {
      props: { kind: webpageKind, nodeId: TEST_ROOT_TEXT_ID, resourceId },
    });
    await nextTick();
    const editor = vi.mocked(Editor.prototype.mount).mock.contexts.at(-1) as Editor;
    assert.exists(editor);

    // Two updates in one session are one history entry
    editor.commands.insertContent("a");
    editor.commands.insertContent("b");
    await component.get("[data-text-editor]").trigger("keydown", { key: "Escape" });

    expect(getEditingNodeId(resourceId)).toBe("");
    expect(getDocument(resourceId)?.content).toStrictEqual([
      { props: { content: editor.getJSON(), elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
    ]);
    expect(getUndoLabel(resourceId)).toBe("Edit text");

    undo(resourceId);

    expect(getUndoLabel(resourceId)).toBe("");

    component.unmount();
  });

  test("each edit session is its own history entry", async () => {
    expect.hasAssertions();

    const resourceId = v7();
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;
    const pageBuilderHistoryStore = usePageBuilderHistoryStore();
    const { getUndoLabel, undo } = pageBuilderHistoryStore;
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    const editSession = async (text: string) => {
      const component = await mountSuspendedInHost(PageBuilderCanvasTextEditor, {
        props: { kind: webpageKind, nodeId: TEST_ROOT_TEXT_ID, resourceId },
      });
      await nextTick();
      const editor = vi.mocked(Editor.prototype.mount).mock.contexts.at(-1) as Editor;
      assert.exists(editor);

      editor.commands.insertContent(text);
      await component.get("[data-text-editor]").trigger("keydown", { key: "Escape" });
      component.unmount();
    };

    await editSession("a");
    await editSession("b");
    // Each session is its own entry, so two undos take both back and no third is left
    undo(resourceId);

    expect(getUndoLabel(resourceId)).toBe("Edit text");

    undo(resourceId);

    expect(getUndoLabel(resourceId)).toBe("");
  });

  test("typing two braces offers the dataset's columns", async () => {
    expect.hasAssertions();

    const columnId = v7();
    const resourceId = v7();
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(resourceId, emailKind, {
      content: [
        {
          props: {
            children: [
              {
                props: {
                  children: [{ props: { content: TEST_TEXT_CONTENT, id: TEST_ROOT_TEXT_ID }, type: MjmlNodeType.Text }],
                  id: columnId,
                },
                type: MjmlNodeType.Column,
              },
            ],
            id: TEST_SECTION_ID,
          },
          type: MjmlNodeType.Section,
        },
      ],
      root: { props: { lang: "", title: "" } },
    });
    const { setMergeFieldColumns } = pageBuilderDocumentStore;
    setMergeFieldColumns(resourceId, ["a", "b"]);
    const component = await mountSuspendedInHost(PageBuilderCanvasTextEditor, {
      props: { kind: emailKind, nodeId: TEST_ROOT_TEXT_ID, resourceId },
    });
    await vi.advanceTimersByTimeAsync(0);
    const editor = vi.mocked(Editor.prototype.mount).mock.contexts.at(-1) as Editor;
    assert.exists(editor);

    // The braces open after a space, as the suggestion only opens where a word begins
    editor.commands.insertContent(" {{");
    // The suggestion's items resolve after the keystroke, so the list is read once the promises it waits on have
    // Settled
    await flushPromises();
    const richTextSuggestionStore = useRichTextSuggestionStore();
    const { suggestion } = storeToRefs(richTextSuggestionStore);

    expect(suggestion.value?.props.items).toStrictEqual(["a", "b"]);

    suggestion.value?.props.command("b");

    expect(editor.getText()).toBe(`${TEST_ID} {{b}}`);

    component.unmount();
  });
});
