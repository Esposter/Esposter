<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";

interface Props {
  // Set while an image is being made, which draws the work in the image's place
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
const emit = defineEmits<{ save: [] }>();
const step = computed(() => Math.round(progress * steps));
</script>

<template>
  <figure mx-a p-3 flex flex-col gap-3 w-full ui-frame>
    <div :aria-busy="isGenerating" aspect-square w-full relative>
      <template v-if="isGenerating">
        <UiSkeleton size-full />
        <div p-6 flex flex-col gap-3 items-center inset-0 justify-center absolute>
          <p ui-heading>{{ step ? `Step ${step} of ${steps}` : "Reading your prompt" }}</p>
          <UiLoadingBar label="Generating the image" :value="progress * 100" w-full />
        </div>
      </template>
      <NuxtImg
        v-else-if="previewUrl"
        :src="previewUrl"
        :width="size"
        :height="size"
        :alt="`A generated image, ${size} by ${size} pixels`"
        size-full
        object-contain
      />
      <div v-else text-muted flex flex-col gap-2 size-full items-center justify-center ui-field>
        <UiIcon :meaning="UiIconMeaning.Image" />
        <p>Your image appears here.</p>
      </div>
    </div>
    <UiButton v-if="previewUrl && !isGenerating" :variant="UiButtonVariant.Accent" @click="emit('save')">
      Save PNG
    </UiButton>
  </figure>
</template>
