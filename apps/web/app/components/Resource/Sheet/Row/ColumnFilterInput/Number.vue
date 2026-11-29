<script setup lang="ts">
import type { NumberColumn } from "#shared/models/resource/sheet/column/NumberColumn";
import type { NumberRangeColumnFilter } from "#src/models/resource/sheet/column/NumberRangeColumnFilter";

import { ColumnType } from "#shared/models/resource/sheet/column/ColumnType";
import { UiTextFieldType } from "#src/models/ui/UiTextFieldType";

interface Props {
  column: NumberColumn;
}

const modelValue = defineModel<NumberRangeColumnFilter | undefined>({ required: true });
const { column } = defineProps<Props>();
// A number range is one filter while either bound is set, and none once both are cleared
const setNumberRange = (minimum: string, maximum: string) => {
  // oxlint-disable-next-line selector-ban/no-restricted-syntax -- a number input's value is never whitespace
  modelValue.value = minimum !== "" || maximum !== "" ? { maximum, minimum, type: ColumnType.Number } : undefined;
};
const minimumValue = computed({
  get: () => modelValue.value?.minimum ?? "",
  set: (minimum) => {
    const maximum = modelValue.value?.maximum ?? "";
    setNumberRange(minimum, maximum);
  },
});
const maximumValue = computed({
  get: () => modelValue.value?.maximum ?? "",
  set: (maximum) => {
    const minimum = modelValue.value?.minimum ?? "";
    setNumberRange(minimum, maximum);
  },
});
</script>

<template>
  <div flex gap-1>
    <UiTextField
      v-model="minimumValue"
      is-label-hidden
      :label="`Minimum of ${column.name}`"
      placeholder="Minimum"
      :type="UiTextFieldType.Number"
    />
    <UiTextField
      v-model="maximumValue"
      is-label-hidden
      :label="`Maximum of ${column.name}`"
      placeholder="Maximum"
      :type="UiTextFieldType.Number"
    />
  </div>
</template>
