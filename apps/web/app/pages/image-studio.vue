<script setup lang="ts">
import ImageStudioIndex from "#src/components/ImageStudio/Index.vue";
import { ImageStudioStatus } from "#src/models/imageStudio/ImageStudioStatus";

// The studio is imported under its own name, since this file's name would otherwise make its tag the page itself
// The page holds the model, since the settings drawer is shown only once the model is ready
// And the studio draws with that same model
const imageStudioModel = useImageStudioModel();
const isStudioReady = computed(() => imageStudioModel.status.value === ImageStudioStatus.Ready);
const { totalBytes } = imageStudioModel;
</script>

<!-- The layout reads its drawers once, as it mounts, so the settings drawer appearing when the model is ready remounts
  the layout rather than being left out of it -->
<template>
  <NuxtLayout :key="isStudioReady ? 'studio' : 'landing'" is-viewport-height right-title="Settings">
    <template #default>
      <ImageStudioIndex :image-studio-model />
    </template>
    <template v-if="isStudioReady" #right>
      <ImageStudioSettingsPanel :total-bytes />
    </template>
  </NuxtLayout>
</template>
