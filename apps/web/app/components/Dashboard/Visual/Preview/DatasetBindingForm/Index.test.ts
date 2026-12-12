// @vitest-environment nuxt
import type { VisualDatasetBinding } from "#shared/models/dashboard/data/VisualDatasetBinding";
import type { DatasetReference } from "#shared/models/dataset/DatasetReference";

import { DatasetAggregationType } from "#shared/models/dataset/DatasetAggregationType";
import { DatasetOrderDirection } from "#shared/models/dataset/DatasetOrderDirection";
import { DatasetProviderType } from "#shared/models/dataset/DatasetProviderType";
import { ColumnType } from "#shared/models/resource/sheet/column/ColumnType";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import DashboardVisualPreviewDatasetBindingForm from "#src/components/Dashboard/Visual/Preview/DatasetBindingForm/Index.vue";
import DatasetReferencePicker from "#src/components/Dataset/ReferencePicker.vue";
import { chooseOption } from "#src/components/Ui/driveFields.test";
import UiSelect from "#src/components/Ui/Select/Index.vue";
import { useSession } from "#src/services/auth/authClient.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { assert, beforeEach, describe, expect, test, vi } from "vitest";

describe("dashboardVisualPreviewDatasetBindingForm", () => {
  const { trpcMsw } = setupMswTrpc();
  const emptyDataset = { columns: [{ name: "", type: ColumnType.String }], rows: [] };

  beforeEach(() => {
    useSession.mockReturnValue(ref({ data: { user: { id: v7() } } }));
  });

  // The Sheet source list answers with the references given, so the picker offers each one to pick. The picker opens on
  // The Survey type, whose list is empty here
  const answerSheetsRead = (references: DatasetReference[]) => {
    trpcMsw.survey.readResources.query(() => ({ items: [], nextCursor: "" }));
    trpcMsw.sheet.readResources.query(() => ({
      items: references.map(({ id }) => ({ ...createResourceListItem({ id }), favorite: null, publication: null })),
      nextCursor: "",
    }));
  };

  // Picking a source reads it once, and that read is the one the bound source's columns come from. A slow read of the
  // Source picked first can land after the one picked second, and must not bind over it
  test("reads a picked source once and binds the source picked last when an earlier read lands after it", async () => {
    expect.hasAssertions();

    const { promise: readGate, resolve: releaseRead } = Promise.withResolvers<void>();
    const { promise: firstReadReached, resolve: onFirstReadReached } = Promise.withResolvers<void>();
    const firstReference = { id: v7(), type: DatasetProviderType.Sheet };
    const secondReference = { id: v7(), type: DatasetProviderType.Sheet };
    let secondReferenceReadCount = 0;
    answerSheetsRead([firstReference, secondReference]);
    trpcMsw.dataset.readDataset.query(async ({ input }) => {
      if (input.id === firstReference.id) {
        onFirstReadReached();
        await readGate;
      } else secondReferenceReadCount += 1;
      return emptyDataset;
    });
    const onUpdateModelValue = vi.fn<(binding: undefined | VisualDatasetBinding) => void>();
    const wrapper = await mountSuspendedInHost(DashboardVisualPreviewDatasetBindingForm, {
      attrs: { "onUpdate:modelValue": onUpdateModelValue },
      props: { modelValue: undefined },
    });
    const [typeSelect, sourceSelect] = wrapper.getComponent(DatasetReferencePicker).findAllComponents(UiSelect);
    assert.exists(typeSelect);
    assert.exists(sourceSelect);
    await chooseOption(typeSelect, DatasetProviderType.Sheet);
    await chooseOption(sourceSelect, firstReference.id);
    await firstReadReached;
    await chooseOption(sourceSelect, secondReference.id);
    await flushPromises();
    releaseRead();
    await flushPromises();

    expect(onUpdateModelValue.mock.calls.map(([binding]) => binding?.reference)).toStrictEqual([secondReference]);
    expect(secondReferenceReadCount).toBe(1);
  });

  // A pick is a run of its own read, so the source picked before it is aborted rather than left to land and be dropped
  test("aborts the read of a source once a second source is picked", async () => {
    expect.hasAssertions();

    const { promise: readGate, resolve: releaseRead } = Promise.withResolvers<void>();
    const { promise: firstReadReached, resolve: onFirstReadReached } = Promise.withResolvers<void>();
    const firstReference = { id: v7(), type: DatasetProviderType.Sheet };
    const secondReference = { id: v7(), type: DatasetProviderType.Sheet };
    answerSheetsRead([firstReference, secondReference]);
    trpcMsw.dataset.readDataset.query(async ({ input }) => {
      if (input.id === firstReference.id) {
        onFirstReadReached();
        await readGate;
      }
      return emptyDataset;
    });
    // The read's request carries the signal its call was given, which is what an abort reaches
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const wrapper = await mountSuspendedInHost(DashboardVisualPreviewDatasetBindingForm, {
      props: { modelValue: undefined },
    });
    const [typeSelect, sourceSelect] = wrapper.getComponent(DatasetReferencePicker).findAllComponents(UiSelect);
    assert.exists(typeSelect);
    assert.exists(sourceSelect);
    await chooseOption(typeSelect, DatasetProviderType.Sheet);
    await chooseOption(sourceSelect, firstReference.id);
    await firstReadReached;
    await chooseOption(sourceSelect, secondReference.id);
    await flushPromises();

    const [, firstReadInit] =
      fetchSpy.mock.calls.find(([url]) =>
        (typeof url === "string" ? url : url instanceof URL ? url.href : url.url).includes(firstReference.id),
      ) ?? [];

    expect(firstReadInit?.signal?.aborted).toBe(true);

    releaseRead();
    await flushPromises();
    fetchSpy.mockRestore();
  });

  // The Order control ranks the categories by one of the query's series, and the Direction control sets how it runs.
  test("the owner orders a bar chart by its series", async () => {
    expect.hasAssertions();

    trpcMsw.dataset.readDataset.query(() => ({
      columns: [
        { name: "a", type: ColumnType.String },
        { name: "b", type: ColumnType.Number },
      ],
      rows: [],
    }));
    // Reactive, as the store holds a visual's binding, so an order written into it re-renders the form that shows it
    const binding: VisualDatasetBinding = reactive({
      query: {
        series: [
          { aggregation: DatasetAggregationType.Count, column: "a" },
          { aggregation: DatasetAggregationType.Sum, column: "b" },
        ],
        xColumn: "a",
      },
      reference: { id: v7(), type: DatasetProviderType.Sheet },
    });
    const wrapper = await mountSuspendedInHost(DashboardVisualPreviewDatasetBindingForm, {
      global: { stubs: { DatasetReferencePicker: true } },
      props: { modelValue: binding },
    });
    await flushPromises();
    const orderBy = wrapper
      .findAllComponents({ name: "UiSelect" })
      .find((select) => select.props("label") === "Order by");
    assert.exists(orderBy);
    await chooseOption(orderBy, "1");
    const direction = wrapper
      .findAllComponents({ name: "UiSelect" })
      .find((select) => select.props("label") === "Direction");
    assert.exists(direction);
    await chooseOption(direction, DatasetOrderDirection.Descending);

    expect(binding.query.order).toStrictEqual({ direction: DatasetOrderDirection.Descending, seriesIndex: 1 });
  });
});
