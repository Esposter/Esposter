<script setup lang="ts">
// @TODO: https://github.com/unjs/env-runner/issues/110
// Drop the .client suffix once the dev server parses the JSON ajv requires
import { imageStudioSettingsFormSchema } from "#src/models/imageStudio/ImageStudioSettingsForm";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { useImageStudioSettingsStore } from "#src/store/imageStudioSettings";

const imageStudioSettingsStore = useImageStudioSettingsStore();
const { randomizeSeed } = imageStudioSettingsStore;
const { settings } = storeToRefs(imageStudioSettingsStore);
</script>

<!-- The drawer's fields come from its schema, and the one button the schema cannot draw, which picks a new seed, sits
  beneath them -->
<template>
  <div p-4 flex flex-col gap-4 ui-body>
    <UiSchemaForm v-model="settings" :schema="imageStudioSettingsFormSchema" />
    <UiButton :variant="UiButtonVariant.Quiet" @click="randomizeSeed()">New random seed</UiButton>
  </div>
</template>
