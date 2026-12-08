<script setup lang="ts">
import type { ImageStudioGenerateSettings } from "#src/models/imageStudio/ImageStudioGenerateSettings";

import { imageStudioSettingsFormSchema } from "#src/models/imageStudio/ImageStudioSettingsForm";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { EXAMPLE_PROMPTS } from "#src/services/imageStudio/constants";
import { UiRules } from "#src/services/ui/UiRules";
import { useImageStudioSettingsStore } from "#src/store/imageStudioSettings";
import { checkIsBlankText } from "@esposter/shared";

interface Props {
  // Set while an image is being made, which takes the Create button's place with a cancel
  isGenerating?: true | undefined;
}

defineProps<Props>();
const emit = defineEmits<{ cancel: []; generate: [settings: ImageStudioGenerateSettings] }>();
const imageStudioSettingsStore = useImageStudioSettingsStore();
const { settings } = storeToRefs(imageStudioSettingsStore);
const prompt = ref("");
const isValid = ref(true);
const promptRules = [UiRules.required()];
// The drawer's values are checked by the schema they are drawn by, so Create waits until every one holds a valid value
const isSettingsValid = computed(() => imageStudioSettingsFormSchema.safeParse(settings.value).success);
const submit = () => {
  if (isSettingsValid.value) emit("generate", { ...settings.value, prompt: prompt.value });
};
</script>

<template>
  <UiForm v-model:is-valid="isValid" p-4 flex flex-col gap-3 ui-frame @submit="submit()">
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
    <div flex gap-3 items-center justify-end>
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
  </UiForm>
</template>
