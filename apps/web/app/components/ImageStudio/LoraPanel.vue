<script setup lang="ts">
import type { ImageStudioLora } from "#src/models/imageStudio/ImageStudioLora";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";

interface Props {
  // Whether the LoRAs' combined ranks went over a slot's rank, so the combination was truncated to the largest parts
  isTruncated: boolean;
  // The LoRAs applied to the next image, in the order they were added
  loras: ImageStudioLora[];
  // Why the last file the reader added was refused, or empty where none was
  refusal: string;
}

defineProps<Props>();
const emit = defineEmits<{
  add: [files: File[]];
  remove: [index: number];
  setStrength: [index: number, strength: number];
}>();
</script>

<template>
  <UiFrame title="LoRAs">
    <div flex flex-col gap-3>
      <!-- oxlint-disable-next-line vue/no-restricted-syntax -- runtime: a picked LoRA is read in the browser -->
      <UiFileField
        :model-value="[]"
        accept=".safetensors"
        is-multiple
        label="Add a LoRA"
        @update:model-value="(files) => emit('add', files)"
      />
      <UiAlert v-if="refusal" status="error">{{ refusal }}</UiAlert>
      <UiAlert v-if="isTruncated" status="warning">
        A combination over the slot's rank was truncated, so each slot keeps only its largest components.
      </UiAlert>
      <div v-for="(lora, index) in loras" :key="lora.id" flex flex-col gap-2>
        <div flex items-center justify-between gap-2>
          <span truncate>{{ lora.name }}</span>
          <UiButton :variant="UiButtonVariant.Quiet" @click="emit('remove', index)">Remove</UiButton>
        </div>
        <UiSlider
          :model-value="lora.strength"
          :label="`Strength of ${lora.name}`"
          :max="1"
          :min="0"
          :step="0.05"
          :value-text="`${Math.round(lora.strength * 100)}%`"
          @update:model-value="(strength) => emit('setStrength', index, strength)"
        />
        <p v-if="lora.skipped.length > 0" ui-lede text-muted>
          Not applied, since the model has no slot for {{ lora.skipped.join(", ") }}
        </p>
      </div>
    </div>
  </UiFrame>
</template>
