<script setup lang="ts">
import type { ImageStudioGenerateSettings } from "#src/models/imageStudio/ImageStudioGenerateSettings";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { DETAILED_IMAGE_SIZE, EXAMPLE_PROMPTS, STANDARD_IMAGE_SIZE } from "#src/services/imageStudio/constants";
import { UiRules } from "#src/services/ui/UiRules";
import { checkIsBlankText } from "@esposter/shared";

interface Props {
  // Set while an image is being made, which takes the Create button's place with a cancel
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
    p-4
    flex
    flex-col
    gap-3
    ui-frame
    @submit="emit('generate', { prompt, size: isDetailed ? DETAILED_IMAGE_SIZE : STANDARD_IMAGE_SIZE })"
  >
    <UiTextField
      v-model="prompt"
      :rules="promptRules"
      is-autofocus
      label="Prompt"
      placeholder="Describe the image you want"
    />
    <div flex flex-wrap gap-2>
      <UiButton v-for="example of EXAMPLE_PROMPTS" :key="example" text-sm @click="prompt = example">
        {{ example }}
      </UiButton>
    </div>
    <div flex gap-3 items-center justify-between>
      <UiSwitch v-model="isDetailed" is-label-visible label="Detailed, about four times slower" />
      <UiButton v-if="isGenerating" :variant="UiButtonVariant.Quiet" @click="emit('cancel')"
      >Cancel generation</UiButton>
      <UiButton v-else type="submit" :disabled="!isValid || checkIsBlankText(prompt)" :variant="UiButtonVariant.Accent">
        Create
      </UiButton>
    </div>
  </UiForm>
</template>
