<script setup lang="ts">
import { ImageStudioStatus } from "#src/models/imageStudio/ImageStudioStatus";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { MODEL_NAME } from "#src/services/imageStudio/constants";

interface Props {
  // The model the page holds, since its settings drawer is shown once the model is ready
  imageStudioModel: ReturnType<typeof useImageStudioModel>;
}

const { imageStudioModel } = defineProps<Props>();
const {
  cancelDownload,
  download,
  downloadProgress,
  failure,
  freeBytes,
  loadProgress,
  pendingBytes,
  retry,
  status: modelStatus,
  totalBytes,
} = imageStudioModel;
const {
  cancelGeneration,
  generate,
  generatedSize,
  generationError,
  generationProgress,
  generationSteps,
  isGenerating,
  previewUrl,
  saveImage,
} = useImageStudioGeneration();
// A generation the device stopped leaves the status Ready, so the prompt stays written for the next try
const status = computed(() => (isGenerating.value ? ImageStudioStatus.Generating : modelStatus.value));
// A device that gives no storage estimate leaves its room unknown, which must not block a download, so the room
// Reads as unbounded
const roomBytes = computed(() => freeBytes.value ?? Number.POSITIVE_INFINITY);
// Once the model is ready the page is a studio, and before that it says what the studio is
const isStudio = computed(
  () => status.value === ImageStudioStatus.Ready || status.value === ImageStudioStatus.Generating,
);
const features = [
  { description: "Your words and images stay on this device.", meaning: UiIconMeaning.Lock, title: "Private" },
  {
    description: "No account, no queue and no limit. Your graphics card does the work.",
    meaning: UiIconMeaning.Device,
    title: "Free",
  },
  { description: `${MODEL_NAME} is an open model under Apache-2.0.`, meaning: UiIconMeaning.Image, title: "Open" },
];
</script>

<!-- The studio fills the page, its image in the main column with the prompt under it. The landing page before the model
  is ready keeps its centred reading column -->
<template>
  <div p-4 flex flex-col gap-6 w-full ui-body :class="isStudio ? '' : 'mx-a max-w-3xl'">
    <AppDrawerButton v-if="isStudio" is-end label="Generation settings" :meaning="UiIconMeaning.Settings" self-end />
    <header :class="{ 'py-6': !isStudio }" text-center flex flex-col gap-3 items-center>
      <h1 :class="isStudio ? 'ui-heading' : 'ui-display'">
        {{ isStudio ? "Image Studio" : "Make images on your own graphics card" }}
      </h1>
      <p ui-lede>{{ MODEL_NAME }} runs in your browser. Nothing you type leaves this device.</p>
    </header>
    <UiAlert v-if="status === ImageStudioStatus.Unsupported" status="warning">
      Image Studio needs WebGPU, which Chrome and Edge run. It makes each image on your own graphics card, so a browser
      without WebGPU cannot make one here.
    </UiAlert>
    <p v-else-if="status === ImageStudioStatus.Checking" text-center text-muted>Checking this device.</p>
    <UiAlert v-else-if="status === ImageStudioStatus.Unavailable" status="warning">
      The model is not published yet, so there is nothing to download.
    </UiAlert>
    <template v-else-if="status === ImageStudioStatus.NeedsDownload || status === ImageStudioStatus.Downloading">
      <ImageStudioSteps :current-step="0" />
      <ImageStudioSetup
        :free-bytes="roomBytes"
        :is-downloading="status === ImageStudioStatus.Downloading || undefined"
        :pending-bytes="pendingBytes ?? 0"
        :total-bytes
        :value="downloadProgress"
        @cancel="cancelDownload()"
        @download="download()"
      />
    </template>
    <template v-else-if="status === ImageStudioStatus.Loading">
      <ImageStudioSteps :current-step="1" />
      <div text-center p-6 flex flex-col gap-3 items-center ui-frame>
        <p ui-heading>Loading the model onto your graphics card</p>
        <UiLoadingBar label="Loading the model" :value="loadProgress * 100" w-full />
        <p text-muted>This can take a minute or two. Nothing is downloaded again.</p>
      </div>
    </template>
    <template v-else-if="isStudio">
      <div flex flex-col gap-3 mx-a max-w-3xl w-full>
        <ImageStudioCanvas
          :is-generating="status === ImageStudioStatus.Generating || undefined"
          :preview-url
          :progress="generationProgress"
          :size="generatedSize"
          :steps="generationSteps"
          @save="saveImage()"
        />
        <ImageStudioPromptForm
          :is-generating="status === ImageStudioStatus.Generating || undefined"
          @cancel="cancelGeneration()"
          @generate="(settings) => generate(settings)"
        />
        <UiAlert v-if="generationError" status="error">{{ generationError }}</UiAlert>
      </div>
    </template>
    <template v-else-if="status === ImageStudioStatus.Failed">
      <UiAlert status="error">{{ failure }}</UiAlert>
      <UiButton :variant="UiButtonVariant.Quiet" @click="retry()">Try again</UiButton>
    </template>
    <ul v-if="!isStudio" gap-3 grid sm:cols-3>
      <li v-for="{ description, meaning, title } of features" :key="title" p-4 flex flex-col gap-2 ui-frame>
        <UiIcon :meaning />
        <h2 ui-heading>{{ title }}</h2>
        <p text-muted>{{ description }}</p>
      </li>
    </ul>
  </div>
</template>
