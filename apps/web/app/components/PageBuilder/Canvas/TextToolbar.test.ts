// @vitest-environment nuxt
import { getNoteExtensions } from "#shared/services/resource/note/getNoteExtensions";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PageBuilderCanvasTextToolbar from "#src/components/PageBuilder/Canvas/TextToolbar.vue";
import { Editor } from "@tiptap/core";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, onTestFinished, test } from "vitest";

// The buttons that act on a selection are enabled only while the editor is focused, so the editor's element is in the
// Document
const createFocusedEditor = (content: string, selection: { from: number; to: number } | number) => {
  const element = window.document.createElement("div");
  window.document.body.append(element);
  const editor = new Editor({ content, element, extensions: getNoteExtensions() });
  onTestFinished(() => {
    editor.destroy();
    element.remove();
  });
  editor.commands.setTextSelection(selection);
  editor.view.dom.focus();
  return editor;
};

describe("pageBuilderCanvasTextToolbar", () => {
  test("the bold control bolds the selected words", async () => {
    expect.hasAssertions();

    const editor = createFocusedEditor("<p>one two</p>", { from: 1, to: 4 });
    const component = await mountSuspendedInHost(PageBuilderCanvasTextToolbar, {
      props: { editor, position: { left: 0, top: 0 } },
    });

    await component.get("button[aria-label='Bold']").trigger("click");

    expect(editor.getHTML()).toBe("<p><strong>one</strong> two</p>");
  });

  test("the link control links the selected words", async () => {
    expect.hasAssertions();

    const editor = createFocusedEditor("<p>one two</p>", { from: 1, to: 4 });
    const component = await mountSuspendedInHost(PageBuilderCanvasTextToolbar, {
      props: { editor, position: { left: 0, top: 0 } },
    });

    await component.get("button[aria-label='Link']").trigger("click");
    await component.get("input").setValue("https://example.com");
    await component.get("form").trigger("submit");
    await flushPromises();

    expect(editor.getHTML()).toBe(
      '<p><a target="_blank" rel="noopener noreferrer nofollow" href="https://example.com">one</a> two</p>',
    );
  });

  test("clearing the link address removes the link", async () => {
    expect.hasAssertions();

    const editor = createFocusedEditor('<p><a href="https://example.com">one</a> two</p>', 2);
    // In the document, since the panel takes a toggle only while it is connected
    const component = await mountSuspendedInHost(PageBuilderCanvasTextToolbar, {
      attachTo: document.body,
      props: { editor, position: { left: 0, top: 0 } },
    });

    await component.get("button[aria-label='Link']").trigger("click");
    // The browser opens the panel on the click and reports it as a toggle, which the test environment never sends
    component
      .get('[role="dialog"][aria-label="Link"]')
      .element.dispatchEvent(Object.assign(new Event("toggle"), { newState: "open" }));
    await flushPromises();

    // The field opens on the address the words already link to, so clearing it is an edit of that link
    expect(component.get<HTMLInputElement>("input").element.value).toBe("https://example.com");

    await component.get("input").setValue("");
    await component.get("form").trigger("submit");
    await flushPromises();

    expect(editor.getHTML()).toBe("<p>one two</p>");
  });
});
