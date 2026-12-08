<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { DOWNLOAD_CLOCK_INTERVAL_MS, REFERENCE_DOWNLINK_MBPS } from "#src/services/imageStudio/constants";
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
  <div p-3 flex flex-col gap-2 ui-card>
    <template v-if="isDownloading">
      <UiLoadingBar label="Downloading the image model" :value="percentage" />
      <div flex items-center justify-between gap-2>
        <span>
          {{ formatBytes(heldBytes) }} of {{ formatBytes(totalBytes) }}, about {{ minutesLeft }}
          {{ pluralize("minute", minutesLeft) }} left
        </span>
        <UiButton :variant="UiButtonVariant.Quiet" @click="emit('cancel')">Cancel download</UiButton>
      </div>
    </template>
    <template v-else>
      <p>
        {{ formatBytes(pendingBytes) }} to download, about {{ minutes }} {{ pluralize("minute", minutes) }} at
        {{ REFERENCE_DOWNLINK_MBPS }} Mbps. It stays on this device, so a later visit loads it without downloading it
        again.
      </p>
      <p v-if="Number.isFinite(freeBytes)">{{ formatBytes(freeBytes) }} is free on this device.</p>
      <p v-else>Your browser does not say how much space is free, so check that the model fits.</p>
      <UiAlert v-if="!hasRoom" status="error">
        Only {{ formatBytes(freeBytes) }} is free on this device, and the model needs {{ formatBytes(pendingBytes) }}, so
        free {{ formatBytes(pendingBytes - freeBytes) }} more.
      </UiAlert>
      <UiButton :disabled="!hasRoom" :variant="UiButtonVariant.Accent" @click="download()">
        Download {{ formatBytes(pendingBytes) }}
      </UiButton>
    </template>
  </div>
</template>
