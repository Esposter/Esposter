<script setup lang="ts">
import type { DatasetQueryOrder } from "#shared/models/dataset/DatasetQueryOrder";
import type { DatasetQuerySeries } from "#shared/models/dataset/DatasetQuerySeries";

import { DatasetOrderDirection, DatasetOrderDirections } from "#shared/models/dataset/DatasetOrderDirection";
import { DASHBOARD_TABLE_CATEGORY_KEY, DASHBOARD_TABLE_CATEGORY_TITLE } from "#src/services/dashboard/constants";
import { getDatasetSeriesTitle } from "#src/services/dashboard/dataset/getDatasetSeriesTitle";

interface Props {
  series: DatasetQuerySeries[];
}
// Absent until a ranking is chosen, so the categories keep the order their rows first name them
const order = defineModel<DatasetQueryOrder | undefined>({ required: true });
const { series } = defineProps<Props>();
// The choices are the row order, the category, and each series by its place in the query
const orderByItems = computed(() => [
  { title: "Row order", value: "" },
  { title: DASHBOARD_TABLE_CATEGORY_TITLE, value: DASHBOARD_TABLE_CATEGORY_KEY },
  ...series.map(({ aggregation, column }, index) => ({
    title: getDatasetSeriesTitle(aggregation, column),
    value: String(index),
  })),
]);
const orderByValue = computed(() => {
  if (!order.value) return "";

  return order.value.seriesIndex === undefined ? DASHBOARD_TABLE_CATEGORY_KEY : String(order.value.seriesIndex);
});
const directionItems = DatasetOrderDirections.map((value) => ({ title: value, value }));
</script>

<template>
  <div flex flex-wrap gap-2 items-end>
    <div flex flex-col gap-1 w-64>
      <UiFieldLabel label="Order by" />
      <UiSelect
        :items="orderByItems"
        :model-value="orderByValue"
        label="Order by"
        @update:model-value="(choice) => {
          // Changing what the categories rank by keeps the direction the owner already chose
          if (!choice) {
            order = undefined;
            return;
          }

          const direction = order?.direction ?? DatasetOrderDirection.Ascending;
          order = choice === DASHBOARD_TABLE_CATEGORY_KEY ? { direction } : { direction, seriesIndex: Number(choice) };
        }"
      />
    </div>
    <div v-if="order" flex flex-col gap-1 w-48>
      <UiFieldLabel label="Direction" />
      <UiSelect
        :model-value="order.direction"
        :items="directionItems"
        label="Direction"
        @update:model-value="(direction) => {
          if (!order) return;

          order.direction = direction;
        }"
      />
    </div>
  </div>
</template>
