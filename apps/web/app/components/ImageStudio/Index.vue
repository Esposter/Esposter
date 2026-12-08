<script setup lang="ts">
import { ImageStudioStatus } from "#src/models/imageStudio/ImageStudioStatus";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";

const {
  cancelDownload,
  download,
  downloadProgress,
  failure,
  freeBytes,
  pendingBytes,
  retry,
  status: modelStatus,
  totalBytes,
} = useImageStudioModel();
const {
  cancelGeneration,
  generate,
  generatedSize,
  generationError,
  generationProgress,
  isGenerating,
  previewUrl,
  saveImage,
} = useImageStudioGeneration();
// A generation the device stopped leaves the status Ready, so the prompt stays written for the next try
const status = computed(() => (isGenerating.value ? ImageStudioStatus.Generating : modelStatus.value));
// A device that gives no storage estimate leaves its room unknown, which must not block a download, so the room
// Reads as unbounded
const roomBytes = computed(() => freeBytes.value ?? Number.POSITIVE_INFINITY);
</script>

<template>
  <div mx-a p-3 flex flex-col gap-3 max-w-2xl w-full ui-body>
    <header flex flex-col gap-1>
      <h1 ui-heading>Z-Image Turbo</h1>
      <p ui-lede>Makes images on your own graphics card. Nothing you type leaves this device.</p>
      <p text-muted>Licensed under Apache-2.0.</p>
    </header>
    <UiAlert v-if="status === ImageStudioStatus.Unsupported" status="warning">
      Image Studio needs WebGPU, which Chrome and Edge run. It makes each image on your own graphics card, so a browser
      without WebGPU cannot make one here.
    </UiAlert>
    <p v-else-if="status === ImageStudioStatus.Checking">Checking this device.</p>
    <UiAlert v-else-if="status === ImageStudioStatus.Unavailable" status="warning">
      The model is not published yet, so there is nothing to download.
    </UiAlert>
    <ImageStudioSetup
      v-else-if="status === ImageStudioStatus.NeedsDownload || status === ImageStudioStatus.Downloading"
      :free-bytes="roomBytes"
      :is-downloading="status === ImageStudioStatus.Downloading || undefined"
      :pending-bytes="pendingBytes ?? 0"
      :total-bytes
      :value="downloadProgress"
      @cancel="cancelDownload()"
      @download="download()"
    />
    <p v-else-if="status === ImageStudioStatus.Loading">Loading the model onto this device.</p>
    <template v-else-if="status === ImageStudioStatus.Ready || status === ImageStudioStatus.Generating">
      <ImageStudioPromptForm
        :generation-progress
        :is-generating="status === ImageStudioStatus.Generating || undefined"
        @cancel="cancelGeneration()"
        @generate="(settings) => generate(settings)"
      />
      <UiAlert v-if="generationError" status="error">{{ generationError }}</UiAlert>
      <ImageStudioResult v-if="previewUrl" :preview-url :size="generatedSize" @save="saveImage()" />
    </template>
    <template v-else-if="status === ImageStudioStatus.Failed">
      <UiAlert status="error">{{ failure }}</UiAlert>
      <UiButton :variant="UiButtonVariant.Quiet" @click="retry()">Try again</UiButton>
    </template>
  </div>
</template>
