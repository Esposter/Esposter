<script setup lang="ts">
import type { FooterBarSlotProps } from "#src/components/RichTextEditor/FooterBarSlotProps";

import { POST_DESCRIPTION_MAX_LENGTH } from "@esposter/db-schema";

interface Props {
  height?: string | undefined;
  placeholder?: string | undefined;
}

defineSlots<{ appendFooter?: (props: FooterBarSlotProps) => VNode }>();
const modelValue = defineModel<string>({ required: true });
const { height = "15rem" } = defineProps<Props>();
</script>

<template>
  <RichTextEditor v-model="modelValue" :height :placeholder :limit="POST_DESCRIPTION_MAX_LENGTH">
    <template #appendFooter="{ editor }">
      <slot name="appendFooter" :editor />
    </template>
  </RichTextEditor>
</template>
