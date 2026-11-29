<script setup lang="ts">
import { PageMarkType } from "#shared/models/app/PageMarkType";
import { checkIsUuidRouteId } from "#src/services/router/checkIsUuidRouteId";
import { useUserToRoomStore } from "#src/store/message/room/userToRoom";

definePageMeta({ middleware: "auth", validate: checkIsUuidRouteId });

const route = useRoute();
const { $trpc } = useNuxtApp();
const roomId = route.params.id;
usePageMark(() => ({ id: roomId, type: PageMarkType.Room }));
// The room leaves the list when its membership is tombstoned, and the reader is taken off it from here
useNavigateFromRemovedRoom();
// Marking the room read is a write nothing on the page waits for, so it is sent without holding up the render
const { executeBackgroundMutation } = useMutation();
executeBackgroundMutation(() => $trpc.userToRoom.updateUserToRoom.mutate({ lastReadAt: new Date(), roomId }), {
  key: roomId,
});
// The mention count clears as a store write, which applies at once, so the zero shows on this render
const userToRoomStore = useUserToRoomStore();
const { clearMentionCount } = userToRoomStore;
clearMentionCount(roomId);
</script>

<template>
  <NuxtLayout name="messages" />
</template>
