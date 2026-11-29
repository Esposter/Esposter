<script setup lang="ts">
import type { RoomInMessage } from "@esposter/db-schema";

import { DEFAULT_WEBHOOK_NAME, MAX_ROOM_WEBHOOKS } from "#shared/services/message/constants";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiToken } from "#src/models/ui/UiToken";
import { useWebhookStore } from "#src/store/message/room/webhook";
import { pluralize } from "@esposter/shared";

interface Props {
  room: RoomInMessage;
}

const { room } = defineProps<Props>();
const webhookStore = useWebhookStore();
const { createWebhook, readWebhooks } = webhookStore;
const { isCreateWebhookPending, items } = storeToRefs(webhookStore);
await readWebhooks(room.id);
</script>

<!-- Discord's arrangement: one button creates the webhook and every field of it is edited on its own row, so the
     name is asked for where it is also changed rather than twice -->
<template>
  <div flex flex-col gap-4>
    <div flex gap-2 items-center>
      <p text-muted flex-1 min-w-0>Webhooks let other services post messages into this room.</p>
      <UiButton
        :disabled="items.length >= MAX_ROOM_WEBHOOKS"
        :is-pending="isCreateWebhookPending"
        :variant="UiButtonVariant.Accent"
        @click="createWebhook({ name: DEFAULT_WEBHOOK_NAME, roomId: room.id })"
      >
        New webhook
      </UiButton>
    </div>
    <UiAlert v-if="items.length >= MAX_ROOM_WEBHOOKS" :status="UiToken.Warning">
      You can only create up to {{ MAX_ROOM_WEBHOOKS }} {{ pluralize("webhook", MAX_ROOM_WEBHOOKS) }}.
    </UiAlert>
    <MessageModelRoomSettingsTypeWebhookList :room-id="room.id" />
    <MessageModelRoomSettingsTypeWebhookIssuedDialog />
  </div>
</template>
