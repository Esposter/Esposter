<script setup lang="ts">
import type { ClientMessage } from "#src/models/message/ClientMessage";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiToken } from "#src/models/ui/UiToken";
import { useAlertStore } from "#src/store/alert";
import { useForwardStore } from "#src/store/message/input/forward";
import { useRoomStore } from "#src/store/message/room/index";
import { getSynchronizedFunction, RoutePath, takeOne } from "@esposter/shared";

interface Props {
  forward: ClientMessage;
}

const { forward } = defineProps<Props>();
const alertStore = useAlertStore();
const { createAlert } = alertStore;
const forwardStore = useForwardStore();
const { sendForward } = forwardStore;
const { isForwardPending, messageInput, roomIds } = storeToRefs(forwardStore);
const roomStore = useRoomStore();
const { currentRoomId } = storeToRefs(roomStore);
const navigateToDestination = getSynchronizedFunction(async (roomId: string) => {
  await navigateTo(RoutePath.Messages(roomId));
});
</script>

<!-- The panel empties and a single destination opens once the server has the forward, so a refused forward keeps
  its draft -->
<template>
  <UiButton
    :disabled="roomIds.length === 0"
    :is-pending="isForwardPending"
    :variant="UiButtonVariant.Accent"
    @click="async () => {
      const destinationRoomId = roomIds.length === 1 ? takeOne(roomIds) : '';
      const isSent = await sendForward(currentRoomId, forward, { message: messageInput, roomIds: [...roomIds] });
      if (!isSent || !destinationRoomId) return;

      createAlert('Message forwarded!', UiToken.Success, { icon: 'i-mdi:share' });
      navigateToDestination(destinationRoomId);
    }"
  >
    Send{{ roomIds.length > 1 ? ` (${roomIds.length})` : "" }}
  </UiButton>
</template>
