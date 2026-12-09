<script setup lang="ts">
import type { Promisable } from "type-fest";
import type { z } from "zod";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";

interface Props {
  editedValue: unknown;
  schema: z.ZodType;
  submit: () => Promisable<unknown>;
  title: string;
  tooltipText: string;
  value: unknown;
}

defineSlots<{ default: () => VNode; prependActions?: () => VNode }>();
defineProps<Props>();
const emit = defineEmits<{ reset: [] }>();
const isOpen = ref(false);
</script>

<template>
  <UiIconButton
    :label="tooltipText"
    :meaning="UiIconMeaning.Create"
    :variant="UiButtonVariant.Quiet"
    @click="isOpen = true"
  />
  <ResourceSheetEditDialog
    v-model="isOpen"
    :edited-value
    :schema
    :submit
    :title
    :value
    is-create
    @reset="emit('reset')"
  >
    <template v-if="$slots.prependActions" #prependActions>
      <slot name="prependActions" />
    </template>
    <slot />
  </ResourceSheetEditDialog>
</template>
