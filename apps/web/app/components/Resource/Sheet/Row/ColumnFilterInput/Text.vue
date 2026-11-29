<script setup lang="ts">
import type { DateColumn } from "#shared/models/resource/sheet/column/DateColumn";
import type { StringColumn } from "#shared/models/resource/sheet/column/StringColumn";
import type { StringColumnFilter } from "#src/models/resource/sheet/column/StringColumnFilter";

interface Props {
  column: DateColumn | StringColumn;
}

const modelValue = defineModel<StringColumnFilter | undefined>({ required: true });
const { column } = defineProps<Props>();
const stringValue = computed({
  get: () => modelValue.value?.value ?? "",
  set: (value) => {
    modelValue.value = value ? { type: column.type, value } : undefined;
  },
});
</script>

<template>
  <UiTextField v-model="stringValue" is-label-hidden :label="`Filter ${column.name}`" placeholder="Filter" />
</template>
