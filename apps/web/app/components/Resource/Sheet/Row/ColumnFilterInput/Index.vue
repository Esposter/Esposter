<script setup lang="ts">
import type { EditableColumnValue } from "#shared/models/resource/sheet/column/EditableColumnValue";
import type { ColumnFilter } from "#src/models/resource/sheet/column/ColumnFilter";

import { ColumnType } from "#shared/models/resource/sheet/column/ColumnType";

interface Props {
  column: EditableColumnValue;
}

const modelValue = defineModel<ColumnFilter | undefined>({ required: true });
const { column } = defineProps<Props>();
</script>

<template>
  <ResourceSheetRowColumnFilterInputBoolean
    v-if="column.type === ColumnType.Boolean"
    :column
    :model-value="modelValue?.type === ColumnType.Boolean ? modelValue : undefined"
    @update:model-value="modelValue = $event"
  />
  <ResourceSheetRowColumnFilterInputNumber
    v-else-if="column.type === ColumnType.Number"
    :column
    :model-value="modelValue?.type === ColumnType.Number ? modelValue : undefined"
    @update:model-value="modelValue = $event"
  />
  <ResourceSheetRowColumnFilterInputText
    v-else
    :column
    :model-value="
      modelValue?.type === ColumnType.Date || modelValue?.type === ColumnType.String ? modelValue : undefined
    "
    @update:model-value="modelValue = $event"
  />
</template>
