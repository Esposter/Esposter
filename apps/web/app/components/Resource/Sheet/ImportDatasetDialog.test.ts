// @vitest-environment nuxt
import type { ResourceListItem } from "#shared/models/resource/ResourceListItem";
import type { ResourceListPage } from "#shared/models/resource/ResourceListPage";
import type { PageCursor } from "@esposter/db-schema";

import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { findImportButton } from "#src/components/Resource/Sheet/findImportButton.test";
import ResourceSheetImportDatasetDialog from "#src/components/Resource/Sheet/ImportDatasetDialog.vue";
import { chooseOption } from "#src/components/Ui/driveFields.test";
import UiSelect from "#src/components/Ui/Select/Index.vue";
import { setupWithDataSource } from "#src/composables/resource/sheet/commands/setupWithDataSource.test";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { encodePageCursor } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";

describe("resourceSheetImportDatasetDialog", () => {
  const { trpcMsw } = setupMswTrpc();

  // The survey list answers its read with the given surveys, and the promise it returns settles once it has answered
  const answerSurveysRead = (surveys: ResourceListItem[]) => {
    const { promise, resolve } = Promise.withResolvers<void>();
    trpcMsw.survey.readResources.query(() => {
      resolve();
      return { items: surveys.map((survey) => ({ ...survey, favorite: null, publication: null })), nextCursor: "" };
    });
    return promise;
  };
  // Opens the dialog over the survey list once it is read, then picks the survey
  const openAndPick = async (survey: ResourceListItem, attrs: Record<string, unknown> = {}) => {
    const surveysRead = answerSurveysRead([survey]);
    const wrapper = await mountSuspendedInHost(ResourceSheetImportDatasetDialog, {
      attrs,
      props: { modelValue: false },
    });
    await wrapper.setProps({ modelValue: true });
    await surveysRead;
    await flushPromises();
    await chooseOption(wrapper.getComponent(UiSelect), survey.id);
    return wrapper;
  };

  // A failed import leaves the sheet as it was, so the dialog stays with the survey picked to try again
  test("stays open when the import fails", async () => {
    expect.hasAssertions();

    setupWithDataSource();
    trpcMsw.resource.saveResourceRevision.mutation(() => 1);
    trpcMsw.resource.readSnapshotHistory.query(() => []);
    const { promise: datasetRead, resolve: onDatasetRead } = Promise.withResolvers<void>();
    trpcMsw.dataset.readDataset.query(() => {
      onDatasetRead();
      throw TEST_TRPC_ERROR;
    });
    const onUpdateModelValue = vi.fn<(isOpen: boolean) => void>();
    const wrapper = await openAndPick(createResourceListItem(), { "onUpdate:modelValue": onUpdateModelValue });
    await findImportButton(wrapper).trigger("click");
    await datasetRead;
    await flushPromises();

    expect(onUpdateModelValue).not.toHaveBeenCalled();
  });

  // A Sheet import keeps the sheet's working copy as a revision first, so a revision that fails reads no survey and
  // Leaves the sheet as it was, the dialog open to try again
  test("reads no survey when the sheet's revision fails", async () => {
    expect.hasAssertions();

    setupWithDataSource();
    const { promise: revisionRejected, resolve: onRevisionRejected } = Promise.withResolvers<void>();
    trpcMsw.resource.saveResourceRevision.mutation(() => {
      onRevisionRejected();
      throw TEST_TRPC_ERROR;
    });
    const readDataset = vi.fn<() => never>();
    trpcMsw.dataset.readDataset.query(readDataset);
    const onUpdateModelValue = vi.fn<(isOpen: boolean) => void>();
    const wrapper = await openAndPick(createResourceListItem(), { "onUpdate:modelValue": onUpdateModelValue });
    await findImportButton(wrapper).trigger("click");
    await revisionRejected;
    await flushPromises();

    expect(readDataset).not.toHaveBeenCalled();
    expect(onUpdateModelValue).not.toHaveBeenCalled();
  });

  // The survey list is read to its end, so a survey past the first page is still offered to import
  test("offers the surveys on every page, not only the first", async () => {
    expect.hasAssertions();

    const nextPageCursor: PageCursor = { isBackward: false, values: [0, v7()] };
    const [firstSurvey, lastSurvey] = [createResourceListItem(), createResourceListItem()];
    const { promise: lastPageRead, resolve: onLastPageRead } = Promise.withResolvers<void>();
    trpcMsw.survey.readResources.query(
      vi
        .fn<() => ResourceListPage>()
        .mockReturnValueOnce({
          items: [{ ...firstSurvey, favorite: null }],
          nextCursor: encodePageCursor(nextPageCursor),
        })
        .mockImplementationOnce(() => {
          onLastPageRead();
          return { items: [{ ...lastSurvey, favorite: null }], nextCursor: "" };
        }),
    );
    const wrapper = await mountSuspendedInHost(ResourceSheetImportDatasetDialog, { props: { modelValue: false } });
    await wrapper.setProps({ modelValue: true });
    await lastPageRead;
    await flushPromises();

    expect(wrapper.findComponent({ name: "UiSelect" }).props("items")).toStrictEqual([
      { meaning: UiIconMeaning.Survey, title: firstSurvey.name, value: firstSurvey.id },
      { meaning: UiIconMeaning.Survey, title: lastSurvey.name, value: lastSurvey.id },
    ]);
  });

  test("draws its actions in the footer", async () => {
    expect.hasAssertions();

    const wrapper = await mountSuspendedInHost(ResourceSheetImportDatasetDialog, { props: { modelValue: true } });

    expect(findImportButton(wrapper).element.closest("[ui-region-footer]")).not.toBeNull();
  });

  // A survey deleted after it was picked leaves the list on the next open, so its choice is dropped rather than left to
  // Import nothing and close as though it had landed
  test("drops a picked survey the list no longer holds, so there is nothing left to import", async () => {
    expect.hasAssertions();

    const wrapper = await openAndPick(createResourceListItem());
    await wrapper.setProps({ modelValue: false });
    const surveysReread = answerSurveysRead([]);
    await wrapper.setProps({ modelValue: true });
    await surveysReread;
    await flushPromises();

    expect(findImportButton(wrapper).attributes("disabled")).toBeDefined();
  });
});
