<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";

interface Props {
  // The share of the model held, from nothing to all of it
  value: number;
}

const { value } = defineProps<Props>();
const emit = defineEmits<{ cancel: [] }>();
const percentage = computed(() => Math.trunc(value * 100));
</script>

<template>
  <div p-3 flex flex-col gap-2 ui-card>
    <UiLoadingBar label="Downloading the image model" :value="percentage" />
    <div flex items-center justify-between gap-2>
      <span>{{ percentage }}%</span>
      <UiButton :variant="UiButtonVariant.Quiet" @click="emit('cancel')">Cancel download</UiButton>
    </div>
  </div>
</template>
