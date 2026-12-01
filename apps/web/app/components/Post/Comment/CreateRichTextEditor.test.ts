// @vitest-environment nuxt
import PostCommentCreateRichTextEditor from "#src/components/Post/Comment/CreateRichTextEditor.vue";
import PostDescriptionEditor from "#src/components/Post/Description/Editor.vue";
import { findButton } from "#src/services/shared/findButton.test";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("postCommentCreateRichTextEditor", () => {
  // A typed space is a paragraph the reader sees as nothing, so Comment stays disabled for it, where a check on the
  // Empty markup would let it through
  test("disables Comment while the comment shows no text", async () => {
    expect.hasAssertions();

    const component = await mountSuspended(PostCommentCreateRichTextEditor, { props: { parentId: v7() } });
    component.findComponent(PostDescriptionEditor).vm.$emit("update:modelValue", "<p> </p>");
    await flushPromises();

    expect(findButton(component, "Comment").disabled).toBe(true);

    component.findComponent(PostDescriptionEditor).vm.$emit("update:modelValue", "<p>a</p>");
    await flushPromises();

    expect(findButton(component, "Comment").disabled).toBe(false);
  });
});
