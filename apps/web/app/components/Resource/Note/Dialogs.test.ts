// @vitest-environment nuxt
import type { JSONContent } from "@tiptap/core";

import { EMPTY_NOTE_DOC } from "#shared/services/resource/constants";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceNoteDialogs from "#src/components/Resource/Note/Dialogs.vue";
import { useReadOpenResource } from "#src/composables/resource/useReadOpenResource";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useNoteStore } from "#src/store/resource/note/index";
import { useNotePortableDialogStore } from "#src/store/resource/note/portableDialog";
import { ResourceType } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { assert, beforeEach, describe, expect, test } from "vitest";

describe("resourceNoteDialogs", () => {
  const { trpcMsw } = setupMswTrpc();
  const resourceId = v7();
  const importedDoc: JSONContent = {
    content: [{ content: [{ text: "a", type: "text" }], type: "paragraph" }],
    type: "doc",
  };

  beforeEach(() => {
    Object.assign(useRouter().currentRoute.value.params, { id: resourceId });
    trpcMsw.resource.readResource.query(() => ({
      ...createResourceListItem({ id: resourceId, resourceType: ResourceType.Note }),
      favorite: null,
      publication: null,
    }));
    trpcMsw.note.readResourceContent.query(() => ({ doc: EMPTY_NOTE_DOC }));
    trpcMsw.note.readResourcePublication.query(() => undefined);
  });

  // The preview shows what the file holds, and the note keeps what it held until the reader confirms
  test("an import previews the content it will replace", async () => {
    expect.hasAssertions();

    await useReadOpenResource().readResource();
    const noteStore = useNoteStore();
    const { note } = storeToRefs(noteStore);
    const { loadContent } = noteStore;
    await loadContent();
    const notePortableDialogStore = useNotePortableDialogStore();
    const { openPreview } = notePortableDialogStore;
    const wrapper = await mountSuspendedInHost(ResourceNoteDialogs);
    openPreview(resourceId, importedDoc);
    await flushPromises();

    expect(wrapper.get(".rich-text-content").text()).toBe("a");
    expect(note.value.doc).toStrictEqual(EMPTY_NOTE_DOC);
  });

  // The preview is the body, and the import's actions are the footer beneath it.
  // The confirm stays in view on a long note.
  test("an import's preview sits in the body and its actions in the footer", async () => {
    expect.hasAssertions();

    await useReadOpenResource().readResource();
    const noteStore = useNoteStore();
    const { loadContent } = noteStore;
    await loadContent();
    const notePortableDialogStore = useNotePortableDialogStore();
    const { openPreview } = notePortableDialogStore;
    const wrapper = await mountSuspendedInHost(ResourceNoteDialogs);
    openPreview(resourceId, importedDoc);
    await flushPromises();
    const importButton = wrapper.findAll("button").find((button) => button.text() === "Import");
    assert.exists(importButton);

    expect(wrapper.get("[ui-region-body]").text()).toBe("a");
    expect(importButton.element.closest("[ui-region-footer]")).not.toBeNull();
  });

  test("cancelling an import keeps the note as it was", async () => {
    expect.hasAssertions();

    await useReadOpenResource().readResource();
    const noteStore = useNoteStore();
    const { note } = storeToRefs(noteStore);
    const { loadContent } = noteStore;
    await loadContent();
    const notePortableDialogStore = useNotePortableDialogStore();
    const { openPreview } = notePortableDialogStore;
    const { isPreviewOpen } = storeToRefs(notePortableDialogStore);
    const wrapper = await mountSuspendedInHost(ResourceNoteDialogs);
    openPreview(resourceId, importedDoc);
    await flushPromises();
    const cancelButton = wrapper.findAll("button").find((button) => button.text() === "Cancel");
    assert.exists(cancelButton);
    await cancelButton.trigger("click");
    await flushPromises();

    expect(isPreviewOpen.value).toBe(false);
    expect(note.value.doc).toStrictEqual(EMPTY_NOTE_DOC);
  });

  // The replaced content is saved as a revision before the import writes, so the reader can restore it
  test("an imported note keeps its previous content in history", async () => {
    expect.hasAssertions();

    const revisionSaves: string[] = [];
    const { promise: isRevisionSaved, resolve: onRevisionSaved } = Promise.withResolvers<void>();
    trpcMsw.resource.saveResourceRevision.mutation(() => {
      revisionSaves.push(resourceId);
      onRevisionSaved();
      return 1;
    });
    const { promise: isContentSaved, resolve: onContentSaved } = Promise.withResolvers<void>();
    trpcMsw.note.saveResourceContent.mutation(() => {
      onContentSaved();
      return createResourceListItem({ id: resourceId, resourceType: ResourceType.Note });
    });
    trpcMsw.resource.readSnapshotHistory.query(() => []);
    await useReadOpenResource().readResource();
    const noteStore = useNoteStore();
    const { note } = storeToRefs(noteStore);
    const { loadContent } = noteStore;
    await loadContent();
    const notePortableDialogStore = useNotePortableDialogStore();
    const { openPreview } = notePortableDialogStore;
    const wrapper = await mountSuspendedInHost(ResourceNoteDialogs);
    openPreview(resourceId, importedDoc);
    await flushPromises();
    const importButton = wrapper.findAll("button").find((button) => button.text() === "Import");
    assert.exists(importButton);
    await importButton.trigger("click");
    await isRevisionSaved;
    await isContentSaved;
    await flushPromises();

    expect(revisionSaves).toStrictEqual([resourceId]);
    expect(note.value.doc).toStrictEqual(importedDoc);
  });
});
