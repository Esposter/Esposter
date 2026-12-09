<script setup lang="ts">
import type { ClientMessage } from "#src/models/message/ClientMessage";

import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";

interface Props {
  messages: readonly ClientMessage[];
}

defineSlots<{ default: () => VNode; noData: () => VNode }>();
defineProps<Props>();
</script>

<template>
  <template v-if="messages.length > 0">
    <div p-2 flex flex-1 flex-col gap-2 of-y-auto ui-body>
      <MessageModelMessageSearchListItem v-for="message in messages" :key="message.id" :message />
      <slot />
    </div>
  </template>
  <slot v-else name="noData">
    <UiEmptyState description="Try different keywords or filters." :meaning="UiIconMeaning.Search" title="No results" />
  </slot>
</template>
