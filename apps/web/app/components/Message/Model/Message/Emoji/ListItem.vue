<script setup lang="ts">
import type { RoomReaction } from "@esposter/db-schema";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { useMessageDialogStore } from "#src/store/message/dialog";
import { useEmojiStore } from "#src/store/message/emoji";
import { mergeProps } from "vue";

interface Props {
  emoji: RoomReaction;
  roomId: string;
}

const { emoji, roomId } = defineProps<Props>();
// Rendered inside a `v-for`, so the bare form keeps this component synchronous rather than suspending the list
const session = useSessionData();
const messageDialogStore = useMessageDialogStore();
const { reactionsMessageId, reactionsRoomId } = storeToRefs(messageDialogStore);
const emojiStore = useEmojiStore();
const { checkIsEmojiPending, toggleEmoji } = emojiStore;
const { description } = useEmojiTag(() => emoji.emojiTag);
const { getContextMenuProps } = useContextMenu();
const isReacted = computed(() => {
  const userId = session.value?.user.id;
  return Boolean(userId && emoji.userIds.includes(userId));
});
// Everyone who reacted is a right-click, long press or menu key away, since the tooltip that names them cannot be
// Clicked through. The gestures stop at the reaction, so the message around it opens nothing of its own
const contextMenuProps = getContextMenuProps(emoji.emojiTag, () => [
  {
    meaning: UiIconMeaning.Group,
    onClick: () => {
      reactionsRoomId.value = roomId;
      reactionsMessageId.value = emoji.messageId;
    },
    title: "View Reactions",
  },
]);
</script>

<!-- A reaction is a toggle: pressed while the reader is among those who reacted, and pressing it adds or takes back
     theirs. Its tooltip is Discord's, the emoji large over who reacted with it -->
<template>
  <UiTooltip :label="description">
    <template #default="{ activatorProps }">
      <!-- oxlint-disable vue/scoped-event-names -- limit: the browser fires contextmenu on this element, and no component emits it, so the rule cannot tell the native listener from an emitted event -->
      <UiButton
        :="mergeProps(activatorProps, contextMenuProps)"
        :aria-pressed="isReacted"
        :is-pending="checkIsEmojiPending({ emojiTag: emoji.emojiTag, messageId: emoji.messageId, roomId })"
        :variant="UiButtonVariant.Field"
        ui-pill
        @click="toggleEmoji(roomId, emoji)"
        @contextmenu.stop
        @pointerdown.stop
      >
        <MessageModelMessageEmojiTag :emoji-tag="emoji.emojiTag" />
        {{ emoji.userIds.length }}
      </UiButton>
      <!-- oxlint-enable vue/scoped-event-names -->
    </template>
    <template #content>
      <MessageModelMessageEmojiListItemHoverCard :emoji :room-id />
    </template>
  </UiTooltip>
</template>
