<script setup lang="ts">
import { checkWebGpuSupport } from "#src/services/imageStudio/checkWebGpuSupport";

// Read on the client, since the browser's GPU is not there to read on the server
const isWebGpuSupported = ref<boolean>();

onMounted(async () => {
  isWebGpuSupported.value = await checkWebGpuSupport();
});
</script>

<template>
  <div p-3 flex flex-col gap-3 ui-body>
    <UiAlert v-if="isWebGpuSupported === false" status="warning">
      Image Studio needs WebGPU, which Chrome and Edge run. It makes each image on your own graphics card, so a browser
      without WebGPU cannot make one here.
    </UiAlert>
  </div>
</template>
