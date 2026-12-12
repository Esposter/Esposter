// @vitest-environment nuxt
import type { VueWrapper } from "@vue/test-utils";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PostCommentCreateRichTextEditor from "#src/components/Post/Comment/CreateRichTextEditor.vue";
import { findButton } from "#src/services/shared/findButton.test";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

// The text is pasted into the editor, which takes it at the caret as a reader's paste does
const pasteText = async (component: Pick<VueWrapper, "get">, text: string) => {
  const paste = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(paste, "clipboardData", {
    value: { files: [], getData: (format: string) => (format === "text/plain" ? text : "") },
  });
  component.get(".ProseMirror").element.dispatchEvent(paste);
  await flushPromises();
};

describe("postCommentCreateRichTextEditor", () => {
  // A typed space is a paragraph the reader sees as nothing, so Comment stays disabled for it, where a check on the
  // Empty markup would let it through
  test("disables Comment while the comment shows no text", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(PostCommentCreateRichTextEditor, { props: { parentId: v7() } });
    await pasteText(component, " ");

    expect(findButton(component, "Comment").disabled).toBe(true);

    await pasteText(component, "a");

    expect(findButton(component, "Comment").disabled).toBe(false);
  });
});
