<script setup lang="ts">
// @TODO: https://github.com/unjs/env-runner/issues/110
// Drop the .client suffix once the dev server parses the JSON ajv requires
import { imageStudioSettingsFormSchema } from "#src/models/imageStudio/ImageStudioSettingsForm";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import {
  DETAILED_IMAGE_GRAPHICS_MEMORY_GB,
  GEMMA_PROHIBITED_USE_POLICY_URL,
  GEMMA_TERMS_URL,
  MODEL_NAME,
  STANDARD_IMAGE_GRAPHICS_MEMORY_GB,
} from "#src/services/imageStudio/constants";
import { formatBytes } from "#src/services/imageStudio/formatBytes";
import { useImageStudioPictureStore } from "#src/store/imageStudioPicture";
import { useImageStudioSettingsStore } from "#src/store/imageStudioSettings";

interface Props {
  // The model's download size, which the panel names so a reader knows what it takes before downloading
  totalBytes: number;
}

defineProps<Props>();
const imageStudioSettingsStore = useImageStudioSettingsStore();
const { randomizeSeed } = imageStudioSettingsStore;
const { settings } = storeToRefs(imageStudioSettingsStore);
const imageStudioPictureStore = useImageStudioPictureStore();
const { files: pictureFiles } = storeToRefs(imageStudioPictureStore);
const isAdvancedOpen = ref(false);
// The drawer's fields are the one schema's, split into the ones a reader changes first and the advanced ones.
// The seed's dice sits inside its field, so the form is handed it by path. The strength is asked only once a picture is
// Chosen, since it sets how far the picture is kept
const pictureSchema = imageStudioSettingsFormSchema.pick({ pictureStrength: true });
const mainSchema = imageStudioSettingsFormSchema.pick({ seed: true, size: true, steps: true });
const advancedSchema = imageStudioSettingsFormSchema.pick({ guidanceScale: true, negativePrompt: true });
const trailingActions = { seed: { label: "New random seed", meaning: UiIconMeaning.Dice, onClick: randomizeSeed } };
</script>

<template>
  <div p-4 flex flex-col gap-4 ui-body>
    <section flex flex-col gap-1 text-sm>
      <h2 ui-title>{{ MODEL_NAME }}</h2>
      <p text-muted>Download size: {{ formatBytes(totalBytes) }}</p>
      <p text-muted>
        Standard images need about {{ STANDARD_IMAGE_GRAPHICS_MEMORY_GB }} GB of graphics memory, Detailed about
        {{ DETAILED_IMAGE_GRAPHICS_MEMORY_GB }} GB
      </p>
      <p text-muted>
        Licence:
        <NuxtLink :to="GEMMA_TERMS_URL" external target="_blank" text-info hover:underline>Gemma Terms of Use</NuxtLink>
        and
        <NuxtLink :to="GEMMA_PROHIBITED_USE_POLICY_URL" external target="_blank" text-info hover:underline
        >Prohibited Use Policy</NuxtLink>.
      </p>
    </section>
    <section flex flex-col gap-2>
      <UiFileField v-model="pictureFiles" accept="image/*" label="Picture to start from" />
      <p text-muted text-sm>The picture is read on this device and never uploaded.</p>
      <UiSchemaForm v-if="pictureFiles.length > 0" v-model="settings" :schema="pictureSchema" />
    </section>
    <UiSchemaForm v-model="settings" :schema="mainSchema" :trailing-actions />
    <UiCollapsible v-model="isAdvancedOpen">
      <template #title>Advanced</template>
      <UiSchemaForm v-model="settings" :schema="advancedSchema" />
    </UiCollapsible>
  </div>
</template>
