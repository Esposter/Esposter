// @vitest-environment nuxt
import { createDataSource } from "#shared/models/resource/sheet/datasource/createDataSource.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSheetDialogs from "#src/components/Resource/Sheet/Dialogs.vue";
import { findImportButton } from "#src/components/Resource/Sheet/findImportButton.test";
import { setupWithDataSource } from "#src/composables/resource/sheet/commands/setupWithDataSource.test";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useResourceStore } from "#src/store/resource/index";
import { useSheetPortableDialogStore } from "#src/store/resource/sheet/portableDialog";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test } from "vitest";

// Mounts the dialogs over a loaded sheet and opens the import preview of its data source
const mountPreview = async () => {
  setupWithDataSource();
  const resourceStore = useResourceStore();
  const { currentResourceId } = storeToRefs(resourceStore);
  const sheetPortableDialogStore = useSheetPortableDialogStore();
  const { openPreview } = sheetPortableDialogStore;
  const wrapper = await mountSuspendedInHost(ResourceSheetDialogs);
  openPreview(currentResourceId.value, createDataSource(), "");
  await flushPromises();
  return wrapper;
};

describe("resourceSheetDialogs", () => {
  const { trpcMsw } = setupMswTrpc();

  // The revision is the import's undo, so an import whose revision did not land does not proceed — and its preview
  // Stays for the reader to try again rather than closing over a sheet that was never replaced
  test("keeps the import preview open when its revision fails", async () => {
    expect.hasAssertions();

    const { promise: revisionRejected, resolve: onRevisionRejected } = Promise.withResolvers<void>();
    trpcMsw.resource.saveResourceRevision.mutation(() => {
      onRevisionRejected();
      throw TEST_TRPC_ERROR;
    });
    const wrapper = await mountPreview();
    const sheetPortableDialogStore = useSheetPortableDialogStore();
    const { isPreviewOpen } = storeToRefs(sheetPortableDialogStore);
    await findImportButton(wrapper).trigger("click");
    await revisionRejected;
    await flushPromises();

    expect(isPreviewOpen.value).toBe(true);
  });

  // The preview's table is the body, and the import's actions are the footer beneath it
  test("draws the preview in the body and its actions in the footer", async () => {
    expect.hasAssertions();

    const wrapper = await mountPreview();

    expect(wrapper.get("[ui-region-body]").find("table").exists()).toBe(true);
    expect(findImportButton(wrapper).element.closest("[ui-region-footer]")).not.toBeNull();
  });
});
