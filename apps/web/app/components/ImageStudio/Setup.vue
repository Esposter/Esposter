<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import {
  DOWNLOAD_CLOCK_INTERVAL_MS,
  GEMMA_PROHIBITED_USE_POLICY_URL,
  GEMMA_TERMS_URL,
  REFERENCE_DOWNLINK_MBPS,
  STANDARD_IMAGE_GRAPHICS_MEMORY_GB,
} from "#src/services/imageStudio/constants";
import { estimateDownloadMinutes } from "#src/services/imageStudio/estimateDownloadMinutes";
import { formatBytes } from "#src/services/imageStudio/formatBytes";
import { pluralize } from "@esposter/shared";

interface Props {
  // The room left on this device; one the browser does not say reads as unbounded, so the download is not blocked
  freeBytes: number;
  // Whether the download is running, which shows its progress and a cancel in place of the download button
  isDownloading?: true | undefined;
  // The bytes the cache lacks, which is the whole model before any of it is held
  pendingBytes: number;
  totalBytes: number;
  // The share of the pending bytes fetched, from nothing to all of them
  value: number;
}

const { freeBytes, pendingBytes, totalBytes, value } = defineProps<Props>();
const emit = defineEmits<{ cancel: []; download: [] }>();
// The download's start is read when the reader presses Download, so its speed is measured from then
const startedAt = ref(Date.now());
// Read as time passes, so a download that stalls reads as taking longer rather than keeping its last estimate
const now = useTimestamp({ scheduler: (callback) => useIntervalFn(callback, DOWNLOAD_CLOCK_INTERVAL_MS) });
const hasRoom = computed(() => freeBytes >= pendingBytes);
const minutes = computed(() => estimateDownloadMinutes(pendingBytes));
const percentage = computed(() => Math.trunc(value * 100));
const heldBytes = computed(() => totalBytes - pendingBytes * (1 - value));
// The speed this download has shown so far, or the quoted reference speed before any byte has arrived
const minutesLeft = computed(() => {
  const remainingBytes = pendingBytes * (1 - value);
  if (value === 0) return estimateDownloadMinutes(remainingBytes);

  const elapsedMinutes = Temporal.Duration.from({ milliseconds: Math.max(0, now.value - startedAt.value) }).total(
    "minutes",
  );
  return Math.max(1, Math.ceil((elapsedMinutes * (1 - value)) / value));
});

const download = () => {
  startedAt.value = Date.now();
  emit("download");
};
</script>

<template>
  <div text-center p-6 flex flex-col gap-4 items-center ui-frame>
    <template v-if="isDownloading">
      <p ui-display>{{ percentage }}%</p>
      <UiLoadingBar label="Downloading the image model" :value="percentage" w-full />
      <p>
        {{ formatBytes(heldBytes) }} of {{ formatBytes(totalBytes) }}, about {{ minutesLeft }}
        {{ pluralize("minute", minutesLeft) }} left
      </p>
      <p text-sm text-muted>Keep this tab open. What has arrived is kept, so a later try takes only the rest.</p>
      <UiButton :variant="UiButtonVariant.Quiet" @click="emit('cancel')">Cancel download</UiButton>
    </template>
    <template v-else>
      <div>
        <p ui-display>{{ formatBytes(pendingBytes) }}</p>
        <p text-muted>to download, one time</p>
      </div>
      <p>
        About {{ minutes }} {{ pluralize("minute", minutes) }} at {{ REFERENCE_DOWNLINK_MBPS }} Mbps. Every later visit
        loads it from this device.
      </p>
      <p>Standard images need a graphics card with about {{ STANDARD_IMAGE_GRAPHICS_MEMORY_GB }} GB of memory.</p>
      <p v-if="Number.isFinite(freeBytes)" text-sm text-muted>{{ formatBytes(freeBytes) }} is free on this device.</p>
      <p v-else text-sm text-muted>Your browser does not say how much space is free, so check that the model fits.</p>
      <UiAlert v-if="!hasRoom" status="error">
        Only {{ formatBytes(freeBytes) }} is free on this device, and the model needs {{ formatBytes(pendingBytes) }}, so
        free {{ formatBytes(pendingBytes - freeBytes) }} more.
      </UiAlert>
      <p text-sm text-muted>
        Downloading accepts the
        <NuxtLink :to="GEMMA_TERMS_URL" external target="_blank" text-info hover:underline>Gemma Terms of Use</NuxtLink>
        and the
        <NuxtLink :to="GEMMA_PROHIBITED_USE_POLICY_URL" external target="_blank" text-info hover:underline
        >Gemma Prohibited Use Policy</NuxtLink
        >, which forbids sexually explicit content. The model's text encoder is Gemma 2, under those terms.
      </p>
      <UiButton :disabled="!hasRoom" :variant="UiButtonVariant.Accent" w-full @click="download()">
        Download {{ formatBytes(pendingBytes) }}
      </UiButton>
    </template>
  </div>
</template>
