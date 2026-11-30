<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiDialogPlacement } from "#src/models/ui/UiDialogPlacement";
import { UiDialogSize } from "#src/models/ui/UiDialogSize";
import { formatBytes } from "#src/services/imageStudio/formatBytes";
import { pluralize } from "@esposter/shared";

interface Props {
  // The room left on this device; a browser that gives no estimate reads as unbounded, so the download is not blocked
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
      {{ formatBytes(pendingBytes) }} to download, about {{ minutes }} {{ pluralize("minute", minutes) }} at your
      connection's speed. It stays on this device, so a later visit loads it without downloading it again.
    </p>
    <UiAlert v-if="!hasRoom" status="error">
      Only {{ formatBytes(freeBytes) }} is free on this device, and the model needs {{ formatBytes(pendingBytes) }}.
    </UiAlert>
    <template #footer>
      <UiButton :variant="UiButtonVariant.Quiet" @click="isOpen = false">Cancel</UiButton>
      <UiButton :disabled="!hasRoom" :variant="UiButtonVariant.Accent" @click="emit('confirm')">Download</UiButton>
    </template>
  </UiDialog>
</template>
