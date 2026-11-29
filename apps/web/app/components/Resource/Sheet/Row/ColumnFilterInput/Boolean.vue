<script setup lang="ts">
import type { BooleanColumn } from "#shared/models/resource/sheet/column/BooleanColumn";
import type { BooleanColumnFilter } from "#src/models/resource/sheet/column/BooleanColumnFilter";
import type { BooleanFilterValue } from "#src/models/resource/sheet/column/BooleanFilterValue";

import { ColumnType } from "#shared/models/resource/sheet/column/ColumnType";
import { BooleanFilterValueItemCategoryDefinitions } from "#src/services/resource/sheet/column/BooleanFilterValueItemCategoryDefinitions";

interface Props {
  column: BooleanColumn;
}

const modelValue = defineModel<BooleanColumnFilter | undefined>({ required: true });
const { column } = defineProps<Props>();
const booleanValue = computed<BooleanFilterValue>({
  get: () => modelValue.value?.value ?? "",
  set: (value) => {
    modelValue.value = value ? { type: ColumnType.Boolean, value } : undefined;
  },
});
</script>

<template>
  <UiSelect
    v-model="booleanValue"
    :items="BooleanFilterValueItemCategoryDefinitions"
    :label="`Filter ${column.name}`"
  />
</template>
