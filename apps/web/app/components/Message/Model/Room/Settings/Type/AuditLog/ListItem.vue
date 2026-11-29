<script setup lang="ts">
import type { ModerationLogInRoom } from "#shared/models/db/room/ModerationLogInRoom";

import { UNKNOWN_USER_NAME } from "#src/services/message/constants";
import { AdminActionColorMap } from "#src/services/message/moderation/AdminActionColorMap";
import { AdminActionIconMap } from "#src/services/message/moderation/AdminActionIconMap";
import { formatDuration } from "#src/util/date/formatDuration";
import { AUTOMOD_USER_ID } from "@esposter/db-schema";

interface Props {
  item: ModerationLogInRoom;
}

const { item } = defineProps<Props>();
// The actor may be the reserved AutoMod id (word-filter warn/timeout) — render it as "AutoMod". An account that was
// Deleted leaves its side empty, which reads as the unresolved user rather than as a blank name.
const actorLabel = computed(() => {
  if (item.actorUserId === AUTOMOD_USER_ID) return "AutoMod";
  return item.actorDisplayName || UNKNOWN_USER_NAME;
});
const targetLabel = computed(() => item.targetDisplayName || UNKNOWN_USER_NAME);
</script>

<template>
  <div role="listitem" ui-row>
    <UiItemContent
      :description="item.durationMs ? formatDuration(item.durationMs) : undefined"
      :title="`${item.type} — ${actorLabel} acted on ${targetLabel}`"
    >
      <!-- The action's own colour, so a glance down the log picks the bans out of the warnings -->
      <template #mark>
        <span
          :class="AdminActionIconMap[item.type]"
          :style="{ color: `var(--ui-${AdminActionColorMap[item.type]})` }"
          size-6
        />
      </template>
    </UiItemContent>
  </div>
</template>
