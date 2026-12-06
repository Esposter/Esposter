<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { DOWNLOAD_CLOCK_INTERVAL_MS } from "#src/services/imageStudio/constants";
import { estimateDownloadMinutes } from "#src/services/imageStudio/estimateDownloadMinutes";
import { formatBytes } from "#src/services/imageStudio/formatBytes";
import { pluralize } from "@esposter/shared";

interface Props {
  // What this download had left to fetch when it began, and the whole model's size
  pendingBytes: number;
  totalBytes: number;
  // The share of the pending bytes fetched, from nothing to all of them
  value: number;
}

const { pendingBytes, totalBytes, value } = defineProps<Props>();
const emit = defineEmits<{ cancel: [] }>();
const startedAt = Date.now();
// Read as time passes, so a download that stalls reads as taking longer rather than keeping its last estimate
const now = useTimestamp({ scheduler: (callback) => useIntervalFn(callback, DOWNLOAD_CLOCK_INTERVAL_MS) });
const percentage = computed(() => Math.trunc(value * 100));
const heldBytes = computed(() => totalBytes - pendingBytes * (1 - value));
// The speed this download has shown so far, or the quoted reference speed before any byte has arrived
const minutesLeft = computed(() => {
  const remainingBytes = pendingBytes * (1 - value);
  if (value === 0) return estimateDownloadMinutes(remainingBytes);

  const elapsedMinutes = Temporal.Duration.from({ milliseconds: Math.max(0, now.value - startedAt) }).total("minutes");
  return Math.max(1, Math.ceil((elapsedMinutes * (1 - value)) / value));
});
</script>

<template>
  <div p-3 flex flex-col gap-2 ui-card>
    <UiLoadingBar label="Downloading the image model" :value="percentage" />
    <div flex items-center justify-between gap-2>
      <span>
        {{ formatBytes(heldBytes) }} of {{ formatBytes(totalBytes) }}, about {{ minutesLeft }}
        {{ pluralize("minute", minutesLeft) }} left
      </span>
      <UiButton :variant="UiButtonVariant.Quiet" @click="emit('cancel')">Cancel download</UiButton>
    </div>
  </div>
</template>
