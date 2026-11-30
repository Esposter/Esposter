<script setup lang="ts">
import type { UiSelectItem } from "#src/models/ui/UiSelectItem";
import type { ResourceInResource } from "@esposter/db-schema";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiDialogPlacement } from "#src/models/ui/UiDialogPlacement";
import { UiDialogSize } from "#src/models/ui/UiDialogSize";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { getShareMessage } from "#src/services/resource/getShareMessage";
import { useNotificationStore } from "#src/store/notification";
import { MESSAGE_MAX_LENGTH, NotificationSeverity } from "@esposter/db-schema";
import { getResultAsync, MAX_READ_LIMIT, RoutePath } from "@esposter/shared";

interface Props {
  resource: ResourceInResource;
}

const isOpen = defineModel<boolean>({ default: false });
const { resource } = defineProps<Props>();
const { $trpc } = useNuxtApp();
const notificationStore = useNotificationStore();
const { createErrorNotification, createNotification } = notificationStore;
const { answer, isPending } = useDialogAnswer(isOpen);
// The caller mounts this only while open, so the rooms are read once per open rather than watched. The picker draws
// Every room at once, so every page of them is read before it draws, not only the first page of MAX_READ_LIMIT rooms
const {
  data: rooms,
  error: roomsError,
  isPending: isLoadingRooms,
  refresh: refreshRooms,
} = useQuery(
  async () => {
    const roomPages = [];
    let cursor: string | undefined;
    do {
      // oxlint-disable-next-line no-await-in-loop -- Pagination: the next page's cursor is the last page's nextCursor
      const page = await $trpc.room.readRooms.query({ cursor, limit: MAX_READ_LIMIT });
      roomPages.push(...page.items);
      cursor = page.nextCursor || undefined;
    } while (cursor);
    return roomPages;
  },
  { isInlineError: true },
);
const roomItems = computed<UiSelectItem<string>[]>(() =>
  (rooms.value ?? []).map(({ id, image, name }) => ({ image: image ?? "", title: name, value: id })),
);
const roomId = ref("");
const note = ref("");
const { origin } = useRequestURL();
const shareMessage = computed(() =>
  getShareMessage(note.value, `${origin}${RoutePath.View(resource.resourceType, resource.id)}`),
);
// A template expression cannot reach Temporal, which the template does not expose, so the zone is read in script
const getTimeZone = () => Temporal.Now.timeZoneId();
const isValid = ref(true);
const noteRules = computed(() => [
  () =>
    shareMessage.value.length <= MESSAGE_MAX_LENGTH ||
    "The note and link together exceed the message limit, so the note needs to be shorter",
]);
</script>

<template>
  <UiDialog
    v-model="isOpen"
    :placement="UiDialogPlacement.Middle"
    :size="UiDialogSize.Medium"
    :title="`Share “${resource.name}”`"
  >
    <template #default="{ formId }">
      <!--
        The message is the room's to accept, so the notice shows once the server has accepted it. A refused share shows
        its error. The caller's own message goes into their own room: RBAC, rate limits and the message pipeline apply
        unchanged
      -->
      <div v-if="isLoadingRooms" flex flex-col gap-2>
        <UiSkeleton h-8 shrink-0 />
        <UiSkeleton h-20 shrink-0 />
      </div>
      <UiErrorState v-else-if="roomsError" :error="roomsError" @retry="refreshRooms()" />
      <!-- Nothing to pick from is a reason to go make a room, not a disabled button with no explanation -->
      <UiEmptyState
        v-else-if="roomItems.length === 0"
        description="Join or create a room in esbabbler and the public link can go straight there."
        :meaning="UiIconMeaning.Comment"
        title="You're not in any rooms yet"
      >
        <UiButtonLink :to="RoutePath.MessagesIndex">Go to esbabbler</UiButtonLink>
      </UiEmptyState>
      <UiForm
        v-else
        :id="formId"
        v-model:is-valid="isValid"
        flex
        flex-col
        gap-3
        @submit="
          answer(() => {
            const room = roomItems.find(({ value }) => value === roomId);
            if (!room) return;

            return getResultAsync(() =>
              $trpc.message.createMessage.mutate({ message: shareMessage, roomId, timeZone: getTimeZone() }),
            ).match(() => {
              createNotification({
                action: { title: 'Open room', to: RoutePath.Messages(room.value) },
                severity: NotificationSeverity.Success,
                title: `Shared to ${room.title}`,
              });
            }, createErrorNotification);
          })
        "
      >
        <div flex flex-col gap-1>
          <span text-muted>Room</span>
          <UiSelect v-model="roomId" :items="roomItems" label="Room" />
        </div>
        <UiTextField
          v-model="note"
          :counter="MESSAGE_MAX_LENGTH"
          label="Message (optional)"
          :rows="3"
          :rules="noteRules"
        />
        <p text-muted>The public link is posted as your own message in the room.</p>
      </UiForm>
    </template>
    <template v-if="!isLoadingRooms && roomItems.length > 0" #footer="{ formId }">
      <UiButton :variant="UiButtonVariant.Quiet" @click="isOpen = false">Cancel</UiButton>
      <UiButton
        :disabled="!roomId || !isValid"
        :form="formId"
        :is-pending
        type="submit"
        :variant="UiButtonVariant.Accent"
      >
        Share
      </UiButton>
    </template>
  </UiDialog>
</template>
