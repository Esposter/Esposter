<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { EXAMPLE_PROMPTS } from "#src/services/imageStudio/constants";

interface Props {
  // Set while an image is being made, which draws the progress over the canvas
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
const emit = defineEmits<{ pick: [prompt: string]; reuse: []; save: [] }>();
const step = computed(() => Math.round(progress * steps));
</script>

<!-- The output alone, its image fitted to the space the composer leaves. The progress of a generation sits over it, and
  the image's own actions sit on its corner -->
<template>
  <div relative flex flex-1 min-h-0 min-w-0 items-center justify-center :aria-busy="isGenerating">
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
    <div v-else text-center text-muted flex flex-col gap-3 items-center>
      <p>Your image appears here.</p>
      <div flex flex-wrap gap-2 justify-center>
        <UiButton v-for="example of EXAMPLE_PROMPTS" :key="example" text-xs @click="emit('pick', example)">
          {{ example }}
        </UiButton>
      </div>
    </div>
  </div>
</template>
