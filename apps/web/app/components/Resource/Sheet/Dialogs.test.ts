// @vitest-environment nuxt
import { createDataSource } from "#shared/models/resource/sheet/datasource/createDataSource.test";
import ResourceSheetDialogs from "#src/components/Resource/Sheet/Dialogs.vue";
import { setupWithDataSource } from "#src/composables/resource/sheet/commands/setupWithDataSource.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useResourceStore } from "#src/store/resource/index";
import { useSheetPortableDialogStore } from "#src/store/resource/sheet/portableDialog";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { TRPCError } from "@trpc/server";
import { flushPromises } from "@vue/test-utils";
import { assert, describe, expect, test } from "vitest";

describe("resourceSheetDialogs", () => {
  const { trpcMsw } = setupMswTrpc();

  // The revision is the import's undo, so an import whose revision did not land does not proceed — and its preview
  // Stays for the reader to try again rather than closing over a sheet that was never replaced
  test("keeps the import preview open when its revision fails", async () => {
    expect.hasAssertions();

    const { promise: isRevisionRejected, resolve: onRevisionRejected } = Promise.withResolvers<void>();
    trpcMsw.resource.saveResourceRevision.mutation(() => {
      onRevisionRejected();
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: " " });
    });
    setupWithDataSource();
    const resourceStore = useResourceStore();
    const { currentResourceId } = storeToRefs(resourceStore);
    const sheetPortableDialogStore = useSheetPortableDialogStore();
    const { isPreviewOpen } = storeToRefs(sheetPortableDialogStore);
    const { openPreview } = sheetPortableDialogStore;
    const wrapper = await mountSuspended(ResourceSheetDialogs);
    openPreview(currentResourceId.value, createDataSource(), "");
    await flushPromises();
    const importButton = wrapper.findAll("button").find((button) => button.text() === "Import");
    assert.exists(importButton);
    await importButton.trigger("click");
    await isRevisionRejected;
    await flushPromises();

    expect(isPreviewOpen.value).toBe(true);
  });

  // The preview's table is the body, and the import's actions are the footer beneath it
  test("draws the preview in the body and its actions in the footer", async () => {
    expect.hasAssertions();

    setupWithDataSource();
    const resourceStore = useResourceStore();
    const { currentResourceId } = storeToRefs(resourceStore);
    const sheetPortableDialogStore = useSheetPortableDialogStore();
    const { openPreview } = sheetPortableDialogStore;
    const wrapper = await mountSuspended(ResourceSheetDialogs);
    openPreview(currentResourceId.value, createDataSource(), "");
    await flushPromises();
    const importButton = wrapper.findAll("button").find((button) => button.text() === "Import");
    assert.exists(importButton);

    expect(wrapper.get("[ui-region-body]").find("table").exists()).toBe(true);
    expect(importButton.element.closest("[ui-region-footer]")).not.toBeNull();
  });
});
