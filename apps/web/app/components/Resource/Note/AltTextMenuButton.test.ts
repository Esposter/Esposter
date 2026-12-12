// @vitest-environment nuxt
import { getResourceAssetUrl } from "#shared/services/resource/getResourceAssetUrl";
import { getNoteExtensions } from "#shared/services/resource/note/getNoteExtensions";
import { renderNoteHtml } from "#shared/services/resource/note/renderNoteHtml";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceNoteAltTextMenuButton from "#src/components/Resource/Note/AltTextMenuButton.vue";
import { getResourceFileBlobName } from "@esposter/db-schema";
import { Editor } from "@tiptap/core";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("resourceNoteAltTextMenuButton", () => {
  const resourceId = v7();
  const hash = "a".repeat(64);
  const alt = "a";
  const assetUrl = getResourceAssetUrl(getResourceFileBlobName(resourceId, hash));

  // The popover is offered only with an image selected, so the selection is set before the button mounts
  test("setting alt text from the image popover", async () => {
    expect.hasAssertions();

    const editor = new Editor({
      content: { content: [{ attrs: { src: assetUrl }, type: "image" }], type: "doc" },
      extensions: getNoteExtensions(),
    });
    editor.commands.setNodeSelection(0);
    const wrapper = await mountSuspendedInHost(ResourceNoteAltTextMenuButton, { props: { editor } });
    await wrapper.get("button").trigger("click");
    await wrapper.get("input").setValue(alt);
    await wrapper.get("form").trigger("submit");
    await flushPromises();

    // The editor keeps an empty paragraph after the image, and the published copy keeps it too
    expect(renderNoteHtml(editor.getJSON())).toBe(`<img src="${assetUrl}" alt="${alt}"><p></p>`);
  });
});
