<script setup lang="ts">
import type { PointsLeaderboard } from "#shared/models/achievement/PointsLeaderboard";

import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";

interface Props {
  leaderboard: PointsLeaderboard;
}

const { leaderboard } = defineProps<Props>();
const isMyEntryAppended = computed(() => {
  const { myEntry } = leaderboard;
  if (!myEntry) return false;
  return !leaderboard.entries.some(({ user }) => user.id === myEntry.user.id);
});
</script>

<template>
  <section flex flex-col gap-2>
    <p text-sm text-muted>Ranked by total unlocked achievement points</p>
    <UiEmptyState
      v-if="leaderboard.entries.length === 0"
      :meaning="UiIconMeaning.Achievement"
      title="No ranked players yet"
      description="Unlock an achievement to claim a spot on the leaderboard."
    />
    <ol v-else flex flex-col>
      <AchievementLeaderboardItem
        v-for="entry in leaderboard.entries"
        :key="entry.user.id"
        :entry
        :is-my-entry="entry.user.id === leaderboard.myEntry?.user.id || undefined"
      />
      <template v-if="isMyEntryAppended && leaderboard.myEntry">
        <li aria-label="Your entry" role="separator" my-1 bg-divider h="[var(--ui-border-width)]" />
        <AchievementLeaderboardItem :entry="leaderboard.myEntry" is-my-entry />
      </template>
    </ol>
  </section>
</template>
