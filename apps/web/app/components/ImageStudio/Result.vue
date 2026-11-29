<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";

interface Props {
  // The image as an object URL the page revokes when it leaves
  previewUrl: string;
  // The image's side in pixels, since the image is square
  size: number;
}

defineProps<Props>();
const emit = defineEmits<{ save: [] }>();
</script>

<template>
  <div p-3 flex flex-col gap-3 ui-card>
    <NuxtImg
      :src="previewUrl"
      :width="size"
      :height="size"
      :alt="`A generated image, ${size} by ${size} pixels`"
      w-full
    />
    <UiButton :variant="UiButtonVariant.Accent" @click="emit('save')">Save PNG</UiButton>
  </div>
</template>
