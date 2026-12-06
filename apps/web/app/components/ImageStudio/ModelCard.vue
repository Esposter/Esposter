<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { formatBytes } from "#src/services/imageStudio/formatBytes";

interface Props {
  // Whether a download is running, which holds the download button until it ends
  isDownloading?: true | undefined;
  // Whether the lock names the model's files at all, which an empty lock does not
  isUnavailable?: true | undefined;
  // The bytes the cache lacks, which is the whole model before any of it is held
  pendingBytes: number;
}

defineProps<Props>();
const emit = defineEmits<{ download: [] }>();
</script>

<template>
  <UiFrame title="Image model">
    <div flex flex-col gap-2>
      <UiAlert v-if="isUnavailable" status="warning"
      >The model is not published yet, so there is nothing to download.</UiAlert>
      <p v-else-if="pendingBytes === 0">Kept on this device, so a visit loads it without downloading it again.</p>
      <template v-else>
        <p>The model is kept on this device once it is downloaded.</p>
        <UiButton :disabled="isDownloading" :variant="UiButtonVariant.Accent" @click="emit('download')">
          Download {{ formatBytes(pendingBytes) }}
        </UiButton>
      </template>
    </div>
  </UiFrame>
</template>
