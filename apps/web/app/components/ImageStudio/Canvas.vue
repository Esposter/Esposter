<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";

interface Props {
  // Set while an image is being made, which draws the progress over the frame
  isGenerating?: true | undefined;
  // The image as an object URL the page revokes when it leaves, once one has been made
  previewUrl?: string | undefined;
  // The share of the image made, from nothing to all of it
  progress: number;
  // The image's side in pixels, since the image is square
  size: number;
  // The denoising steps the image is made in, which the progress is counted against
  steps: number;
}

const { progress, steps } = defineProps<Props>();
const emit = defineEmits<{ reuse: []; save: [] }>();
const step = computed(() => Math.round(progress * steps));
</script>

<!-- The middle is the image alone. Its frame is as large as the space the composer leaves allows, square, so the image
  fills it and the frame's own actions sit on the image's corner -->
<template>
  <div class="canvas" flex-1 min-h-0 min-w-0 flex items-center justify-center>
    <div class="frame" relative aspect-square ui-field :aria-busy="isGenerating">
      <div v-if="isGenerating" p-6 flex flex-col gap-3 items-center absolute inset-0 justify-center>
        <p ui-heading>{{ step ? `Step ${step} of ${steps}` : "Reading your prompt" }}</p>
        <UiLoadingBar label="Generating the image" :value="progress * 100" max-w-sm w-full />
      </div>
      <template v-else-if="previewUrl">
        <NuxtImg
          :src="previewUrl"
          :width="size"
          :height="size"
          :alt="`A generated image, ${size} by ${size} pixels`"
          absolute
          inset-0
          size-full
          object-contain
        />
        <div absolute top-2 right-2 flex gap-1 p-1 bg-background rd>
          <UiIconButton
            label="Save PNG"
            :meaning="UiIconMeaning.Save"
            :variant="UiButtonVariant.Quiet"
            @click="emit('save')"
          />
          <UiIconButton
            label="Reuse this image's seed"
            :meaning="UiIconMeaning.Refresh"
            :variant="UiButtonVariant.Quiet"
            @click="emit('reuse')"
          />
        </div>
      </template>
      <div v-else flex items-center justify-center size-full>
        <UiIcon :meaning="UiIconMeaning.Image" text-muted />
        <span sr-only>Your image appears here</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.canvas {
  container-type: size;
}

.frame {
  width: min(100cqw, 100cqh);
}
</style>
