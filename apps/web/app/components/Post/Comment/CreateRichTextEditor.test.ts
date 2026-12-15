// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PostCommentCreateRichTextEditor from "#src/components/Post/Comment/CreateRichTextEditor.vue";
import { findButton } from "#src/services/shared/findButton.test";
import { pasteText } from "#src/services/shared/pasteText.test";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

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
