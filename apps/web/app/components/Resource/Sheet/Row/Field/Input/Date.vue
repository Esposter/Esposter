<script setup lang="ts">
import type { DateColumn } from "#shared/models/resource/sheet/column/DateColumn";

import { formatDate } from "#shared/util/date/formatDate";
import { parseDate } from "#shared/util/date/parseDate";

interface Props {
  column: DateColumn;
  isInline?: true | undefined;
}

const modelValue = defineModel<null | string>({ required: true });
const { column, isInline } = defineProps<Props>();
// The cell stores its day as text in the column's own format, which the field reads and writes as the instant it names
const date = computed({
  get: () => (modelValue.value ? parseDate(modelValue.value, column.format) : undefined),
  set: (newDate) => {
    /* oxlint-disable-next-line selector-ban/no-restricted-syntax -- runtime: writes the cell's value in the column's
       own format */
    modelValue.value = newDate ? formatDate(newDate, column.format) : null;
  },
});
const dateField = useTemplateRef("dateField");
// A cell opens its editor in place of its text, which the reader goes on to at once
useAutofocus(
  () => dateField.value?.element,
  () => isInline,
);
</script>

<template>
  <UiDateField ref="dateField" v-model="date" is-clearable :is-label-hidden="isInline" :label="column.name" />
</template>
