<script setup lang="ts">
import type { UiSchemaFormRendererProps } from "#src/models/ui/schemaForm/UiSchemaFormRendererProps";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiTextFieldType } from "#src/models/ui/UiTextFieldType";
import { unsetRendererState } from "#src/services/ui/schemaForm/unsetRendererState";

interface Props extends UiSchemaFormRendererProps {}
// oxlint-disable-next-line selector-ban/no-restricted-syntax -- limit: JSON Forms takes all renderer props
const props = withDefaults(defineProps<Props>(), unsetRendererState);
const { change, control, issue, layout } = useSchemaFormControl(props);
const isNumber = computed(() => control.value.schema.type === "number" || control.value.schema.type === "integer");
// The action the form's owner gave this field, drawn inside its box
const trailingAction = computed(() => props.form.trailingActions[control.value.path]);
</script>

<!-- A string or a number of a schema form, one line or several as its layout says; a read-only one is disabled -->
<template>
  <!-- A schema's length limit is counted under the field, so the reader sees what the schema allows before a save
    is refused -->
  <!-- oxlint-disable vue/no-restricted-syntax -- runtime: a number input's value is never whitespace -->
  <UiTextField
    :counter="control.schema.maxLength"
    :error="issue"
    :is-disabled="!control.enabled || undefined"
    :label="control.label"
    :model-value="String(control.data ?? '')"
    :rows="layout.isMultiline ? 3 : undefined"
    :type="isNumber ? UiTextFieldType.Number : undefined"
    @update:model-value="(value) => change(isNumber ? (value === '' ? undefined : Number(value)) : value)"
  >
    <template v-if="trailingAction" #trailingInner>
      <UiIconButton
        :disabled="!control.enabled || undefined"
        :label="trailingAction.label"
        :meaning="trailingAction.meaning"
        :variant="UiButtonVariant.Quiet"
        @click="trailingAction.onClick()"
      />
    </template>
  </UiTextField>
  <!-- oxlint-enable vue/no-restricted-syntax -->
</template>
