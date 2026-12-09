<script setup lang="ts">
import type { ImageStudioGenerateSettings } from "#src/models/imageStudio/ImageStudioGenerateSettings";

import { imageStudioSettingsSchema } from "#src/models/imageStudio/ImageStudioSettingsForm";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { EXAMPLE_PROMPTS } from "#src/services/imageStudio/constants";
import { UiRules } from "#src/services/ui/UiRules";
import { useImageStudioSettingsStore } from "#src/store/imageStudioSettings";
import { checkIsBlankText } from "@esposter/shared";

interface Props {
  // The reason the last generation failed, which the composer shows until the next one starts
  error?: string | undefined;
  // Set while an image is being made, which takes the Create button's place with a cancel
  isGenerating?: true | undefined;
}

const prompt = defineModel<string>({ required: true });
defineProps<Props>();
const emit = defineEmits<{ cancel: []; generate: [settings: ImageStudioGenerateSettings] }>();
const imageStudioSettingsStore = useImageStudioSettingsStore();
const { settings } = storeToRefs(imageStudioSettingsStore);
const isValid = ref(true);
const promptRules = [UiRules.required()];
// The drawer's values are checked without their defaults, so Create waits until every one holds a valid value
const isSettingsValid = computed(() => imageStudioSettingsSchema.safeParse(settings.value).success);
const submit = () => {
  if (isValid.value && isSettingsValid.value && !checkIsBlankText(prompt.value))
    emit("generate", { ...settings.value, prompt: prompt.value });
};
</script>

<!-- Enter creates and Shift+Enter starts a new line, so the box is the one place a prompt is written -->
<template>
  <UiForm v-model:is-valid="isValid" flex flex-col gap-2 @submit="submit()">
    <UiAlert v-if="error" status="error">{{ error }}</UiAlert>
    <div flex gap-2 items-end>
      <UiTextField
        v-model="prompt"
        :rows="3"
        :rules="promptRules"
        is-autofocus
        is-label-hidden
        label="Prompt"
        placeholder="Describe the image you want"
        flex-1
        @keydown.enter.exact="(event: KeyboardEvent) => {
          if (event.isComposing) return;
          event.preventDefault();
          submit();
        }"
      />
      <UiButton v-if="isGenerating" :variant="UiButtonVariant.Quiet" @click="emit('cancel')"
      >Cancel generation</UiButton>
      <UiButton
        v-else
        type="submit"
        :disabled="!isValid || !isSettingsValid || checkIsBlankText(prompt)"
        :variant="UiButtonVariant.Accent"
      >
        Create
      </UiButton>
    </div>
    <div v-if="!prompt" flex flex-wrap gap-1>
      <UiButton v-for="example of EXAMPLE_PROMPTS" :key="example" text-xs @click="prompt = example">
        {{ example }}
      </UiButton>
    </div>
  </UiForm>
</template>
