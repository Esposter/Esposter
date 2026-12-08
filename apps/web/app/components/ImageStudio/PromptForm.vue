<script setup lang="ts">
import type { ImageStudioGenerateSettings } from "#src/models/imageStudio/ImageStudioGenerateSettings";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { DETAILED_IMAGE_SIZE, STANDARD_IMAGE_SIZE } from "#src/services/imageStudio/constants";
import { UiRules } from "#src/services/ui/UiRules";
import { checkIsBlankText } from "@esposter/shared";

interface Props {
  // The share of the image made, from nothing to all of it, shown while one is being made
  generationProgress: number;
  // Set while an image is being made, which takes the Create button's place with its progress and a cancel
  isGenerating?: true | undefined;
}

defineProps<Props>();
const emit = defineEmits<{ cancel: []; generate: [settings: ImageStudioGenerateSettings] }>();
const prompt = ref("");
const isDetailed = ref(false);
const isValid = ref(true);
const promptRules = [UiRules.required()];
</script>

<template>
  <UiForm
    v-model:is-valid="isValid"
    p-3
    flex
    flex-col
    gap-3
    ui-card
    @submit="emit('generate', { prompt, size: isDetailed ? DETAILED_IMAGE_SIZE : STANDARD_IMAGE_SIZE })"
  >
    <UiTextField v-model="prompt" :rules="promptRules" label="Prompt" />
    <UiSwitch v-model="isDetailed" is-label-visible label="Detailed, about four times slower" />
    <template v-if="isGenerating">
      <UiLoadingBar label="Generating the image" :value="generationProgress * 100" />
      <UiButton :variant="UiButtonVariant.Quiet" @click="emit('cancel')">Cancel generation</UiButton>
    </template>
    <UiButton v-else type="submit" :disabled="!isValid || checkIsBlankText(prompt)" :variant="UiButtonVariant.Accent">
      Create
    </UiButton>
  </UiForm>
</template>
