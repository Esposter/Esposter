<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiDialogPlacement } from "#src/models/ui/UiDialogPlacement";
import { UiDialogSize } from "#src/models/ui/UiDialogSize";
import { REFERENCE_DOWNLINK_MBPS } from "#src/services/imageStudio/constants";
import { formatBytes } from "#src/services/imageStudio/formatBytes";
import { pluralize } from "@esposter/shared";

interface Props {
  // The room left on this device; one the browser does not say reads as unbounded, so the download is not blocked
  freeBytes: number;
  minutes: number;
  // The bytes the download fetches, which is the model less what the cache already holds
  pendingBytes: number;
}

const isOpen = defineModel<boolean>({ default: false });
const { freeBytes, pendingBytes } = defineProps<Props>();
const emit = defineEmits<{ confirm: [] }>();
const hasRoom = computed(() => freeBytes >= pendingBytes);
</script>

<template>
  <UiDialog
    v-model="isOpen"
    :placement="UiDialogPlacement.Middle"
    :size="UiDialogSize.Medium"
    is-size-fixed
    role="alertdialog"
    title="Download the image model?"
  >
    <p>
      {{ formatBytes(pendingBytes) }} to download, about {{ minutes }} {{ pluralize("minute", minutes) }} at
      {{ REFERENCE_DOWNLINK_MBPS }} Mbps. It stays on this device, so a later visit loads it without downloading it
      again.
    </p>
    <p v-if="Number.isFinite(freeBytes)">{{ formatBytes(freeBytes) }} is free on this device.</p>
    <p v-else>Your browser does not say how much space is free, so check that the model fits.</p>
    <p>The model is Z-Image Turbo, shared under the Apache-2.0 licence.</p>
    <UiAlert v-if="!hasRoom" status="error">
      Only {{ formatBytes(freeBytes) }} is free on this device, and the model needs {{ formatBytes(pendingBytes) }}, so free
      {{ formatBytes(pendingBytes - freeBytes) }} more.
    </UiAlert>
    <template #footer>
      <UiButton :variant="UiButtonVariant.Quiet" @click="isOpen = false">Cancel</UiButton>
      <UiButton :disabled="!hasRoom" :variant="UiButtonVariant.Accent" @click="emit('confirm')">Download</UiButton>
    </template>
  </UiDialog>
</template>
