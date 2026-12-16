<script setup lang="ts">
import type { UiIconMeaning } from "#src/models/ui/UiIconMeaning";

interface Props {
  // What a list with nothing in it says, as UiAsyncBody takes it
  emptyState: { description: string; meaning: UiIconMeaning; title: string };
  // The read has settled with nothing in it
  isEmpty?: true | undefined;
  // The read is out with nothing to show yet
  isPending?: true | undefined;
}

defineSlots<{ default: () => VNode }>();
defineProps<Props>();
</script>

<template>
  <UiAsyncBody :empty-state error="" :is-empty :is-pending>
    <template #loading>
      <PdfViewerSidebarListSkeleton />
    </template>
    <slot />
  </UiAsyncBody>
</template>
