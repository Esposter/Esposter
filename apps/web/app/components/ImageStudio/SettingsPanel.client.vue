<script setup lang="ts">
// @TODO: https://github.com/unjs/env-runner/issues/110
// Drop the .client suffix once the dev server parses the JSON ajv requires
import { imageStudioSettingsFormSchema } from "#src/models/imageStudio/ImageStudioSettingsForm";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import {
  DETAILED_IMAGE_GRAPHICS_MEMORY_GB,
  GEMMA_PROHIBITED_USE_POLICY_URL,
  GEMMA_TERMS_URL,
  MODEL_NAME,
  STANDARD_IMAGE_GRAPHICS_MEMORY_GB,
} from "#src/services/imageStudio/constants";
import { formatBytes } from "#src/services/imageStudio/formatBytes";
import { useImageStudioSettingsStore } from "#src/store/imageStudioSettings";

interface Props {
  // The model's download size, which the panel names so a reader knows what it takes before downloading
  totalBytes: number;
}

defineProps<Props>();
const imageStudioSettingsStore = useImageStudioSettingsStore();
const { randomizeSeed } = imageStudioSettingsStore;
const { settings } = storeToRefs(imageStudioSettingsStore);
const isAdvancedOpen = ref(false);
// The drawer's fields are the one schema's, split into the ones a reader changes first and the advanced ones
const mainSchema = imageStudioSettingsFormSchema.pick({ seed: true, size: true, steps: true });
const advancedSchema = imageStudioSettingsFormSchema.pick({ guidanceScale: true, negativePrompt: true });
</script>

<template>
  <div p-4 flex flex-col gap-4 ui-body>
    <section flex flex-col gap-2>
      <h2 ui-title>{{ MODEL_NAME }}</h2>
      <p>Model size: {{ formatBytes(totalBytes) }}</p>
      <p text-sm text-muted>
        Standard images need a graphics card with about {{ STANDARD_IMAGE_GRAPHICS_MEMORY_GB }} GB of memory, Detailed
        about {{ DETAILED_IMAGE_GRAPHICS_MEMORY_GB }} GB.
      </p>
      <p text-sm text-muted>
        Licence:
        <NuxtLink :to="GEMMA_TERMS_URL" external target="_blank" text-info hover:underline>Gemma Terms of Use</NuxtLink>
        and
        <NuxtLink :to="GEMMA_PROHIBITED_USE_POLICY_URL" external target="_blank" text-info hover:underline
        >Prohibited Use Policy</NuxtLink>.
      </p>
    </section>
    <UiSchemaForm v-model="settings" :schema="mainSchema" />
    <UiButton :variant="UiButtonVariant.Quiet" @click="randomizeSeed()">New random seed</UiButton>
    <UiCollapsible v-model="isAdvancedOpen">
      <template #title>Advanced</template>
      <UiSchemaForm v-model="settings" :schema="advancedSchema" />
    </UiCollapsible>
  </div>
</template>
