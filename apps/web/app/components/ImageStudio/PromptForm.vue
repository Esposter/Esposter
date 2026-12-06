<script setup lang="ts">
import type { ImageStudioGenerateSettings } from "#src/models/imageStudio/ImageStudioGenerateSettings";
import type { UiRule } from "#src/models/ui/UiRule";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiTextFieldType } from "#src/models/ui/UiTextFieldType";
import { UiRules } from "#src/services/ui/UiRules";
import { checkIsBlankText } from "@esposter/shared";
import { IMAGE_SIZE_STEP } from "image-diffusion";

interface Props {
  // Held where the model is not yet on the device or a generation is running, so no prompt can be sent
  isDisabled?: true | undefined;
}

defineProps<Props>();
const emit = defineEmits<{ generate: [settings: ImageStudioGenerateSettings] }>();
const prompt = ref("");
const seed = ref("0");
const size = ref("512");
const steps = ref("8");
const isValid = ref(true);
// A size or step count that is not a positive whole number cannot be made, so the form refuses it rather than
// Reaching the GPU
const wholeRule: UiRule = (value) => Number.isInteger(Number(value)) || "You must enter a whole number";
const promptRules = [UiRules.required()];
const seedRules = [wholeRule];
const positiveRules = [UiRules.required(), wholeRule, UiRules.minValue(1)];
// The model makes only images whose sides are whole patches of its latent
const sizeRules = [
  ...positiveRules,
  (value: string) => Number(value) % IMAGE_SIZE_STEP === 0 || `You must enter a multiple of ${IMAGE_SIZE_STEP}`,
];
</script>

<template>
  <UiForm
    v-model:is-valid="isValid"
    p-3
    flex
    flex-col
    gap-3
    ui-card
    @submit="emit('generate', { prompt, seed: Number(seed), size: Number(size), steps: Number(steps) })"
  >
    <UiTextField v-model="prompt" :rules="promptRules" label="Prompt" />
    <div flex gap-2>
      <UiTextField v-model="seed" :rules="seedRules" :type="UiTextFieldType.Number" label="Seed" />
      <UiTextField v-model="size" :rules="sizeRules" :type="UiTextFieldType.Number" label="Size in pixels" />
      <UiTextField v-model="steps" :rules="positiveRules" :type="UiTextFieldType.Number" label="Steps" />
    </div>
    <UiButton
      type="submit"
      :disabled="isDisabled || !isValid || checkIsBlankText(prompt)"
      :variant="UiButtonVariant.Accent"
    >
      Generate
    </UiButton>
  </UiForm>
</template>
