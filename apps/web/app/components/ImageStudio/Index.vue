<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { estimateDownloadMinutes } from "#src/services/imageStudio/estimateDownloadMinutes";
import { HostedAssetPreloadStatus } from "hosted-assets";

const {
  cancelDownload,
  download,
  downloadProgress,
  freeBytes,
  hasFailed,
  isDownloading,
  isModelLoaded,
  isUnavailable,
  isWebGpuSupported,
  pendingBytes,
  start,
  status,
  totalBytes,
} = useImageStudioModel();
const isConfirmOpen = ref(false);
// A browser that gives no storage estimate leaves its room unknown, which must not block a download, so the room
// Reads as unbounded
const roomBytes = computed(() => freeBytes.value ?? Number.POSITIVE_INFINITY);
const { add, isTruncated, loras, refusal, remove, setStrength } = useImageStudioLoras();
const {
  cancelGeneration,
  generate,
  generatedSize,
  generationError,
  generationProgress,
  isGenerating,
  previewUrl,
  saveImage,
} = useImageStudioGeneration(loras);
</script>

<template>
  <div p-3 flex flex-col gap-3 ui-body>
    <UiAlert v-if="isWebGpuSupported === false" status="warning">
      Image Studio needs WebGPU, which Chrome and Edge run. It makes each image on your own graphics card, so a browser
      without WebGPU cannot make one here.
    </UiAlert>
    <template v-else-if="isWebGpuSupported">
      <ImageStudioLoraPanel
        :is-truncated
        :loras
        :refusal
        @add="(files) => add(files)"
        @remove="(index) => remove(index)"
        @set-strength="(index, strength) => setStrength(index, strength)"
      />
      <ImageStudioDownloadProgress
        v-if="isDownloading && pendingBytes"
        :pending-bytes
        :total-bytes
        :value="downloadProgress"
        @cancel="cancelDownload()"
      />
      <template v-if="pendingBytes !== undefined">
        <ImageStudioModelCard
          :is-downloading="isDownloading || undefined"
          :is-unavailable="isUnavailable || undefined"
          :pending-bytes
          @download="isConfirmOpen = true"
        />
        <ImageStudioDownloadConfirmDialog
          v-model="isConfirmOpen"
          :free-bytes="roomBytes"
          :minutes="estimateDownloadMinutes(pendingBytes)"
          :pending-bytes
          @confirm="() => {
            isConfirmOpen = false;
            download();
          }"
        />
        <ImageStudioPromptForm
          :is-disabled="pendingBytes > 0 || isGenerating || !isModelLoaded || undefined"
          @generate="(settings) => generate(settings)"
        />
        <template v-if="isGenerating">
          <UiLoadingBar label="Generating the image" :value="generationProgress * 100" />
          <UiButton :variant="UiButtonVariant.Quiet" @click="cancelGeneration()">Cancel generation</UiButton>
        </template>
        <ImageStudioResult v-if="previewUrl" :preview-url :size="generatedSize" @save="saveImage()" />
      </template>
      <UiAlert v-if="generationError" status="error">{{ generationError }}</UiAlert>
      <template v-if="hasFailed">
        <UiAlert status="error">The model could not be loaded on this device.</UiAlert>
        <UiButton :variant="UiButtonVariant.Quiet" @click="start()">Try again</UiButton>
      </template>
      <UiAlert v-if="status === HostedAssetPreloadStatus.Failed" status="error">
        The download failed. Check the connection, then try again.
      </UiAlert>
    </template>
  </div>
</template>
