<script setup lang="ts">
import type { ImageStudioGenerateSettings } from "#src/models/imageStudio/ImageStudioGenerateSettings";

import { imageStudioSettingsSchema } from "#src/models/imageStudio/ImageStudioSettingsForm";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { EXAMPLE_PROMPTS } from "#src/services/imageStudio/constants";
import { UiRules } from "#src/services/ui/UiRules";
import { useImageStudioSettingsStore } from "#src/store/imageStudioSettings";
import { checkIsBlankText } from "@esposter/shared";

interface Props {
  // The reason the last generation failed, which the composer shows until the next one starts, or "" for none
  error: string;
  // Set while an image is being made, which takes the Create button's place with a cancel
  isGenerating?: true | undefined;
}

const prompt = defineModel<string>({ required: true });
withDefaults(defineProps<Props>(), { error: "" });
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
  <UiForm v-model:is-valid="isValid" flex flex-col gap-2 w-full @submit="submit()">
    <UiAlert v-if="error" status="error">{{ error }}</UiAlert>
    <!-- The box is the one field: its text is borderless inside it, and the button that makes the image sits in its
      corner, as a chat composer's does. Focus makes the box active on its fill, as any text field is -->
    <div ui-field flex flex-col gap-1 p-2>
      <UiTextField
        v-model="prompt"
        is-borderless
        is-label-hidden
        :rows="1"
        :rules="promptRules"
        is-autofocus
        label="Prompt"
        placeholder="Describe the image you want"
        @keydown.enter.exact="(event: KeyboardEvent) => {
          if (event.isComposing) return;
          event.preventDefault();
          submit();
        }"
      />
      <div flex justify-end>
        <UiButton v-if="isGenerating" :variant="UiButtonVariant.Quiet" @click="emit('cancel')"
        >Cancel generation</UiButton>
        <UiButton
          v-else
          type="submit"
          :disabled="!isValid || !isSettingsValid || checkIsBlankText(prompt)"
          :variant="UiButtonVariant.Accent"
        >
          <UiIcon :meaning="UiIconMeaning.Create" />
          Create
        </UiButton>
      </div>
    </div>
    <div v-if="!prompt && !isGenerating" flex flex-wrap gap-1>
      <UiButton v-for="example of EXAMPLE_PROMPTS" :key="example" text-xs @click="prompt = example">
        {{ example }}
      </UiButton>
    </div>
  </UiForm>
</template>
