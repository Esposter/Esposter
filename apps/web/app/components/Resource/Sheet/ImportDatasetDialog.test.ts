// @vitest-environment nuxt
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import ResourceSheetImportDatasetDialog from "#src/components/Resource/Sheet/ImportDatasetDialog.vue";
import UiSelect from "#src/components/Ui/Select/Index.vue";
import { setupWithDataSource } from "#src/composables/resource/sheet/commands/setupWithDataSource.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { TRPCError } from "@trpc/server";
import { flushPromises } from "@vue/test-utils";
import { assert, describe, expect, test, vi } from "vitest";

describe("resourceSheetImportDatasetDialog", () => {
  const { trpcMsw } = setupMswTrpc();

  // A failed import leaves the sheet as it was, so the dialog stays with the survey picked to try again
  test("stays open when the import fails", async () => {
    expect.hasAssertions();

    setupWithDataSource();
    trpcMsw.resource.saveResourceRevision.mutation(() => 1);
    trpcMsw.resource.readSnapshotHistory.query(() => []);
    const survey = createResourceListItem();
    const { promise: isSurveysRead, resolve: onSurveysRead } = Promise.withResolvers<void>();
    trpcMsw.survey.readResources.query(() => {
      onSurveysRead();
      return { items: [{ ...survey, favorite: null, publication: null }], nextCursor: "" };
    });
    const { promise: isDatasetRead, resolve: onDatasetRead } = Promise.withResolvers<void>();
    trpcMsw.dataset.readDataset.query(() => {
      onDatasetRead();
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: " " });
    });
    const wrapper = await mountSuspended(ResourceSheetImportDatasetDialog, { props: { modelValue: false } });
    await wrapper.setProps({ modelValue: true });
    // Opening issues the read a turn later than a flush started now would cover, so the read's arrival is awaited
    await isSurveysRead;
    await flushPromises();
    wrapper.findComponent(UiSelect).vm.$emit("update:modelValue", survey.id);
    await flushPromises();
    const importButton = wrapper.findAll("button").find((button) => button.text() === "Import");
    assert.exists(importButton);
    await importButton.trigger("click");
    await isDatasetRead;
    await flushPromises();

    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });

  // A Sheet import keeps the sheet's working copy as a revision first, so a revision that fails reads no survey and
  // Leaves the sheet as it was, the dialog open to try again
  test("reads no survey when the sheet's revision fails", async () => {
    expect.hasAssertions();

    setupWithDataSource();
    const survey = createResourceListItem();
    const { promise: isSurveysRead, resolve: onSurveysRead } = Promise.withResolvers<void>();
    trpcMsw.survey.readResources.query(() => {
      onSurveysRead();
      return { items: [{ ...survey, favorite: null, publication: null }], nextCursor: "" };
    });
    const { promise: isRevisionRejected, resolve: onRevisionRejected } = Promise.withResolvers<void>();
    trpcMsw.resource.saveResourceRevision.mutation(() => {
      onRevisionRejected();
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: " " });
    });
    const readDataset = vi.fn<() => never>();
    trpcMsw.dataset.readDataset.query(readDataset);
    const wrapper = await mountSuspended(ResourceSheetImportDatasetDialog, { props: { modelValue: false } });
    await wrapper.setProps({ modelValue: true });
    await isSurveysRead;
    await flushPromises();
    wrapper.findComponent(UiSelect).vm.$emit("update:modelValue", survey.id);
    await flushPromises();
    const importButton = wrapper.findAll("button").find((button) => button.text() === "Import");
    assert.exists(importButton);
    await importButton.trigger("click");
    await isRevisionRejected;
    await flushPromises();

    expect(readDataset).not.toHaveBeenCalled();
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });

  test("draws its actions in the footer", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspended(ResourceSheetImportDatasetDialog, { props: { modelValue: true } });
    const importButton = wrapper.findAll("button").find((button) => button.text() === "Import");
    assert.exists(importButton);

    expect(importButton.element.closest("[ui-region-footer]")).not.toBeNull();
  });

  // A survey deleted after it was picked leaves the list on the next open, so its choice is dropped rather than left to
  // Import nothing and close as though it had landed
  test("drops a picked survey the list no longer holds, so there is nothing left to import", async () => {
    expect.hasAssertions();

    const survey = createResourceListItem();
    const { promise: isSurveysRead, resolve: onSurveysRead } = Promise.withResolvers<void>();
    trpcMsw.survey.readResources.query(() => {
      onSurveysRead();
      return { items: [{ ...survey, favorite: null, publication: null }], nextCursor: "" };
    });
    const wrapper = await mountSuspended(ResourceSheetImportDatasetDialog, { props: { modelValue: false } });
    await wrapper.setProps({ modelValue: true });
    await isSurveysRead;
    await flushPromises();
    wrapper.findComponent(UiSelect).vm.$emit("update:modelValue", survey.id);
    await wrapper.setProps({ modelValue: false });
    const { promise: isSurveysReread, resolve: onSurveysReread } = Promise.withResolvers<void>();
    trpcMsw.survey.readResources.query(() => {
      onSurveysReread();
      return { items: [], nextCursor: "" };
    });
    await wrapper.setProps({ modelValue: true });
    await isSurveysReread;
    await flushPromises();
    const importButton = wrapper.findAll("button").find((button) => button.text() === "Import");
    assert.exists(importButton);

    expect(importButton.attributes("disabled")).toBeDefined();
  });
});
