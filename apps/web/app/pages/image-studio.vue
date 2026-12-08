<script setup lang="ts">
import { ImageStudioStatus } from "#src/models/imageStudio/ImageStudioStatus";

// The page holds the model, since the settings drawer is shown only once the model is ready
// And the studio draws with that same model
const imageStudioModel = useImageStudioModel();
const isStudioReady = computed(() => imageStudioModel.status.value === ImageStudioStatus.Ready);
</script>

<!-- The layout reads its drawers once, as it mounts, so the settings drawer appearing when the model is ready remounts
  the layout rather than being left out of it -->
<template>
  <NuxtLayout :key="isStudioReady ? 'studio' : 'landing'" right-title="Settings">
    <template #default>
      <ImageStudio :image-studio-model />
    </template>
    <template v-if="isStudioReady" #right>
      <ImageStudioSettingsPanel />
    </template>
  </NuxtLayout>
</template>
