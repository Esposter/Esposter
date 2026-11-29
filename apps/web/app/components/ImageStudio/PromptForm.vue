<script setup lang="ts">
import type { ImageStudioGenerateSettings } from "#src/models/imageStudio/ImageStudioGenerateSettings";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiTextFieldType } from "#src/models/ui/UiTextFieldType";
import { checkIsBlankText } from "@esposter/shared";

interface Props {
  // Held where the model is not yet on the device or a generation is running, so no prompt can be sent
  isDisabled?: boolean | undefined;
}

defineProps<Props>();
const emit = defineEmits<{ generate: [settings: ImageStudioGenerateSettings] }>();
const prompt = ref("");
const seed = ref("0");
const size = ref("512");
const steps = ref("8");
// A size or step count that is not a positive whole number cannot be made, so it holds the button rather than
// Reaching the GPU
const checkPositiveWhole = (value: string) => Number.isInteger(Number(value)) && Number(value) > 0;
const isReadyToGenerate = computed(
  () =>
    !checkIsBlankText(prompt.value) &&
    checkPositiveWhole(size.value) &&
    checkPositiveWhole(steps.value) &&
    Number.isInteger(Number(seed.value)),
);
const generate = () => {
  emit("generate", {
    prompt: prompt.value,
    seed: Number(seed.value),
    size: Number(size.value),
    steps: Number(steps.value),
  });
};
</script>

<template>
  <div p-3 flex flex-col gap-3 ui-card>
    <UiTextField v-model="prompt" label="Prompt" />
    <div flex gap-2>
      <UiTextField v-model="seed" :type="UiTextFieldType.Number" label="Seed" />
      <UiTextField v-model="size" :type="UiTextFieldType.Number" label="Size in pixels" />
      <UiTextField v-model="steps" :type="UiTextFieldType.Number" label="Steps" />
    </div>
    <UiButton :disabled="isDisabled || !isReadyToGenerate" :variant="UiButtonVariant.Accent" @click="generate">
      Generate
    </UiButton>
  </div>
</template>
