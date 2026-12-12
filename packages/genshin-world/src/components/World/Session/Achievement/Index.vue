<script setup lang="ts">
import AchievementScreen from "#src/components/Achievement/Screen/Index.vue";
import { useWorldAchievementsStore } from "#src/store/progression/achievements";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { storeToRefs } from "pinia";

// The achievements the finished steps and quests move, and their data, which the store reads as the screen opens
const worldAchievementsStore = useWorldAchievementsStore();
const { achievementData, achievementProgressMap } = storeToRefs(worldAchievementsStore);
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const worldSessionStore = useWorldSessionStore();
const { gameText } = storeToRefs(worldSessionStore);
</script>

<template>
  <AchievementScreen
    v-if="achievementData"
    :achievements="achievementData.achievements"
    :categories="achievementData.categories"
    :game-text
    :progress-map="achievementProgressMap"
    :text-map="achievementData.textMap"
    @close="closeScreen()"
  />
</template>
