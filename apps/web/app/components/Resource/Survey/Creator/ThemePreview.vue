<script setup lang="ts">
import type { SurveyRootProps } from "vue-survey-engine-headless";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";

interface Props {
  // The survey's root props, whose colours and picture the preview draws with
  rootProps: SurveyRootProps;
}

const { rootProps } = defineProps<Props>();
const themeStyle = useSurveyTheme(() => rootProps);
</script>

<template>
  <section
    :style="themeStyle"
    aria-label="Preview"
    text-text
    p-4
    bg-background
    flex
    flex-col
    gap-4
    relative
    isolate
    ui-body
  >
    <ResourceSurveyBackgroundPicture :src="rootProps.backgroundImage" />
    <p ui-heading>{{ rootProps.title }}</p>
    <UiButton :variant="UiButtonVariant.Accent">Next</UiButton>
  </section>
</template>
