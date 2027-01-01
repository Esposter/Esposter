<script setup lang="ts">
import type { Achievement } from "#src/models/achievement/Achievement";
import type { AchievementCategory } from "#src/models/achievement/AchievementCategory";
import type { AchievementProgress } from "#src/models/achievement/AchievementProgress";
import type { GameText } from "genshin-text";

import AchievementScreenCategory from "#src/components/Achievement/Screen/Category/Index.vue";
import AchievementScreenEntry from "#src/components/Achievement/Screen/Entry/Index.vue";
import { useListScreenTabStep } from "#src/composables/useListScreenTabStep";
import { AchievementMark } from "#src/models/achievement/AchievementMark";
import { AchievementMarkPathMap } from "#src/services/achievement/AchievementMarkPathMap";
import { checkIsAchievementFinished } from "#src/services/achievement/checkIsAchievementFinished";
import { CloseButton, CloseButtonMark, GameScreen } from "genshin-interface";
import { fillGameTextValues, GameTextKey, splitGameTextColors } from "genshin-text";
import { computed, onMounted, ref, useTemplateRef, watch } from "vue";

interface Props {
  achievements: readonly Achievement[];
  categories: readonly AchievementCategory[];
  gameText: GameText;
  // The category the list opens on, the first category when absent
  initialCategoryId?: number | undefined;
  progressMap: ReadonlyMap<number, AchievementProgress>;
  // The achievements' and categories' words in the reader's language, by the game's text id
  textMap: Readonly<Record<string, string>>;
}

const { achievements, categories, gameText, initialCategoryId, progressMap } = defineProps<Props>();
const emit = defineEmits<{ close: [] }>();
const selectedCategoryId = ref(initialCategoryId ?? categories[0]?.id ?? 0);
const categoryAchievementsMap = computed(() => Map.groupBy(achievements, ({ categoryId }) => categoryId));
const checkIsFinished = (achievement: Achievement): boolean => checkIsAchievementFinished(achievement.id, progressMap);
// The header's count of every finished achievement, its number split out in the colour the game gives it
const completedCountSegments = computed(() =>
  splitGameTextColors(
    fillGameTextValues(
      gameText[GameTextKey.AchievementCompletedCount],
      achievements.filter((achievement) => checkIsFinished(achievement)).length,
    ),
  ),
);
// The finished achievements sit after the ones still to do, each group in its table order
const selectedAchievements = computed(() =>
  (categoryAchievementsMap.value.get(selectedCategoryId.value) ?? []).toSorted(
    (firstAchievement, secondAchievement) =>
      Number(checkIsFinished(firstAchievement)) - Number(checkIsFinished(secondAchievement)) ||
      firstAchievement.orderId - secondAchievement.orderId,
  ),
);
const finishedCount = (categoryId: number): number =>
  (categoryAchievementsMap.value.get(categoryId) ?? []).filter((achievement) => checkIsFinished(achievement)).length;
// The share of a category's achievements that are finished, as the list and the banner read it
const categoryPercent = (categoryId: number): number => {
  const total = categoryAchievementsMap.value.get(categoryId)?.length ?? 0;
  return total === 0 ? 0 : Math.round((finishedCount(categoryId) / total) * 100);
};
// Each category's share is read once for the list and the banner, not walked again by each row on every render
const categoryIdPercentMap = computed(
  () => new Map(categories.map((category): [number, number] => [category.id, categoryPercent(category.id)])),
);
// The list opens scrolled to the selected category, and follows it when Q or E steps to another
const list = useTemplateRef<HTMLElement>("list");
const scrollSelectedIntoView = (): void => {
  list.value?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
};
onMounted(scrollSelectedIntoView);
watch(selectedCategoryId, scrollSelectedIntoView, { flush: "post" });
// Q and E step between the categories, held at the first and the last
useListScreenTabStep(
  () => categories.findIndex(({ id }) => id === selectedCategoryId.value),
  () => categories.length,
  (categoryIndex) => {
    const category = categories[categoryIndex];
    if (category) selectedCategoryId.value = category.id;
  },
);
</script>

<template>
  <!-- The game's achievements screen over the blurred world: its title under a laurel and the back disc across the
    top, the count of finished achievements beside the disc, the search box, and the categories down the left, each
    with its share of finished achievements. The selected category's banner and its achievements sit on the cream
    panel to the right, each with its reward, its progress and a stamp once it is finished. The namecard and the
    Primogem are the game's art, so they are flat placeholders -->
  <GameScreen
    class="achievement-screen"
    role="dialog"
    aria-modal="true"
    :aria-label="gameText[GameTextKey.Achievements]"
  >
    <svg class="mark mark-laurel" viewBox="0 0 68 68" aria-hidden="true">
      <path fill-rule="evenodd" :d="AchievementMarkPathMap[AchievementMark.Laurel]" />
    </svg>
    <p class="heading" role="heading" aria-level="1">{{ gameText[GameTextKey.Achievements] }}</p>
    <p class="completed">
      <span v-for="({ color, text }, index) of completedCountSegments" :key="index" :style="{ color }">{{ text }}</span>
    </p>
    <CloseButton
      class="close"
      :label="gameText[GameTextKey.Back]"
      :mark="CloseButtonMark.Back"
      @click="emit('close')"
    />
    <span class="search">
      <svg class="magnifier" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="7.5" cy="7.5" r="6" />
        <path d="M12 12 17 17" />
      </svg>
      <span class="search-placeholder">{{ gameText[GameTextKey.AchievementSearch] }}</span>
    </span>
    <div ref="list" class="list" role="tablist" aria-orientation="vertical">
      <AchievementScreenCategory
        v-for="category of categories"
        :key="category.id"
        :category
        :is-selected="category.id === selectedCategoryId"
        :percent="categoryIdPercentMap.get(category.id) ?? 0"
        :text-map
        @select="selectedCategoryId = category.id"
      />
    </div>
    <div class="frame" />
    <svg class="mark mark-frame-corner-top-left" viewBox="0 0 30 37" aria-hidden="true">
      <path fill-rule="evenodd" :d="AchievementMarkPathMap[AchievementMark.FrameCornerTopLeft]" />
    </svg>
    <svg class="mark mark-frame-corner-top-right" viewBox="0 0 30 37" aria-hidden="true">
      <path fill-rule="evenodd" :d="AchievementMarkPathMap[AchievementMark.FrameCornerTopLeft]" />
    </svg>
    <svg class="mark mark-frame-corner-bottom-left" viewBox="0 0 38 46" aria-hidden="true">
      <path fill-rule="evenodd" :d="AchievementMarkPathMap[AchievementMark.FrameCornerBottomLeft]" />
    </svg>
    <svg class="mark mark-frame-corner-bottom-right" viewBox="0 0 22 32" aria-hidden="true">
      <path fill-rule="evenodd" :d="AchievementMarkPathMap[AchievementMark.FrameCornerBottomRight]" />
    </svg>
    <svg class="mark mark-frame-tab" viewBox="0 0 66 34" aria-hidden="true">
      <path fill-rule="evenodd" :d="AchievementMarkPathMap[AchievementMark.FrameTab]" />
    </svg>
    <div class="banner">
      <span class="namecard" />
      <p class="banner-title">{{ gameText[GameTextKey.AchievementProgress] }}</p>
      <p class="banner-hint">{{ gameText[GameTextKey.AchievementNamecardHint] }}</p>
      <span class="rate">{{ categoryIdPercentMap.get(selectedCategoryId) ?? 0 }} %</span>
      <span class="track"><span class="fill" /></span>
      <span class="status" />
    </div>
    <ul class="achievements">
      <AchievementScreenEntry
        v-for="achievement of selectedAchievements"
        :key="achievement.id"
        :achievement
        :game-text
        :progress-map
        :text-map
      />
    </ul>
  </GameScreen>
</template>

<style scoped src="../../../styles/tracedMark.css"></style>

<style scoped>
/* The unit is a pixel of the game's 1920 by 1080 screen, so every value is measured from the reference frame, its left
   edge at 96 and the screen drawn from there, and written as the canvas's own pixels */
.achievement-screen {
  color: #fff;
}

/* The traced laurel at the header's left, placed at the reference's pixel 132 by 11, which is 36 and 11 in from the
   screen's corner */
.mark-laurel {
  top: calc(var(--unit) * 11);
  left: calc(var(--unit) * 36);
  width: calc(var(--unit) * 68);
  height: calc(var(--unit) * 68);
  fill: rgb(206 188 142);
}

.heading {
  position: absolute;
  top: calc(var(--unit) * 27);
  left: calc(var(--unit) * 129);
  margin: 0;
  color: #e2c486;
  font-size: calc(var(--unit) * 24);
  font-weight: 400;
  line-height: calc(var(--unit) * 30);
}

/* The count sits at the heading's line, its left edge measured off the reference's header, the number drawn in its
   own colour */
.completed {
  position: absolute;
  top: calc(var(--unit) * 27);
  left: calc(var(--unit) * 1264);
  margin: 0;
  color: #e2c486;
  font-size: calc(var(--unit) * 24);
  line-height: calc(var(--unit) * 30);
}

/* The back disc, placed at the reference's top right: its right edge 232 from the window's and its top 14 down */
.close {
  top: calc(var(--unit) * 14);
  right: calc(var(--unit) * 232);
}

.search {
  position: absolute;
  top: calc(var(--unit) * 100);
  left: calc(var(--unit) * 56);
  box-sizing: border-box;
  width: calc(var(--unit) * 534);
  height: calc(var(--unit) * 41);
  border: calc(var(--unit) * 2) solid rgb(200 200 206 / 0.85);
  border-radius: calc(var(--unit) * 21);
  background: #2f3345;
}

.magnifier {
  position: absolute;
  top: calc(var(--unit) * 11);
  left: calc(var(--unit) * 15);
  width: calc(var(--unit) * 18);
  height: calc(var(--unit) * 18);
  fill: none;
  stroke: #fff;
  stroke-width: 2;
  stroke-linecap: round;
}

/* The placeholder starts 43 units in from the box's left edge, where the magnifier's space ends, and is centred on
   its height */
.search-placeholder {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(var(--unit) * 43);
  display: flex;
  color: rgb(200 200 206 / 0.85);
  font-size: calc(var(--unit) * 22);
  align-items: center;
}

/* The list is scrolled to the selected category, its rows 534 wide and its bar at the right edge; its left padding
   holds the pointer that marks the selected row */
.list {
  position: absolute;
  top: calc(var(--unit) * 143);
  left: calc(var(--unit) * 34);
  box-sizing: border-box;
  display: flex;
  width: calc(var(--unit) * 578);
  height: calc(var(--unit) * 879);
  padding-left: calc(var(--unit) * 22);
  flex-direction: column;
  overflow-y: auto;
  scroll-padding-bottom: calc(var(--unit) * 19);
  gap: calc(var(--unit) * 9.75);
  scrollbar-color: rgb(190 190 195) transparent;
  scrollbar-width: thin;
}

/* The cream panel with its dark slate frame, and the frame's ornaments traced over it: the top right bracket is the top
   left one mirrored across the frame's axis, which is x 1249.5 in the reference, so one trace serves both */
.frame {
  position: absolute;
  top: calc(var(--unit) * 95);
  left: calc(var(--unit) * 626);
  width: calc(var(--unit) * 1054);
  height: calc(var(--unit) * 927);
  background: #444854;
}

.frame::after {
  position: absolute;
  top: calc(var(--unit) * 15);
  left: calc(var(--unit) * 16);
  width: calc(var(--unit) * 1022);
  height: calc(var(--unit) * 898);
  background: #f1ebe6;
  content: "";
}

/* The frame's ornaments, each placed at its reference pixel, measured from the frame's own corners: the top left
   bracket at 719 by 94, its mirror at 1750 by 94, the bottom left tab at 736 by 1004, the bottom right joint at 1760
   by 1000, and the bottom tab at 1662 by 1022 */
.mark-frame-corner-top-left {
  top: calc(var(--unit) * 94);
  left: calc(var(--unit) * 623);
  width: calc(var(--unit) * 30);
  height: calc(var(--unit) * 37);
  fill: rgb(141 122 93);
}

.mark-frame-corner-top-right {
  top: calc(var(--unit) * 94);
  left: calc(var(--unit) * 1654);
  width: calc(var(--unit) * 30);
  height: calc(var(--unit) * 37);
  fill: rgb(141 122 93);
  transform: scaleX(-1);
}

.mark-frame-corner-bottom-left {
  top: calc(var(--unit) * 1004);
  left: calc(var(--unit) * 640);
  width: calc(var(--unit) * 38);
  height: calc(var(--unit) * 46);
  fill: rgb(75 111 139);
}

.mark-frame-corner-bottom-right {
  top: calc(var(--unit) * 1000);
  left: calc(var(--unit) * 1664);
  width: calc(var(--unit) * 22);
  height: calc(var(--unit) * 32);
  fill: rgb(64 84 112);
}

.mark-frame-tab {
  top: calc(var(--unit) * 1022);
  left: calc(var(--unit) * 1566);
  width: calc(var(--unit) * 66);
  height: calc(var(--unit) * 34);
  fill: rgb(51 55 74);
}

.banner {
  position: absolute;
  top: calc(var(--unit) * 130);
  left: calc(var(--unit) * 656);
  width: calc(var(--unit) * 990);
  height: calc(var(--unit) * 110);
  background: #fbf7f1;
}

.namecard {
  position: absolute;
  top: calc(var(--unit) * 13);
  left: calc(var(--unit) * 21);
  width: calc(var(--unit) * 87);
  height: calc(var(--unit) * 85);
  background: #889cc0;
}

.rate {
  position: absolute;
  top: calc(var(--unit) * 20);
  right: calc(var(--unit) * 160);
  color: #3a3328;
  font-size: calc(var(--unit) * 26);
  line-height: calc(var(--unit) * 26);
}

/* The title sits over the bar and the line under it beneath, both starting where the bar starts */
.banner-title {
  position: absolute;
  top: calc(var(--unit) * 18);
  left: calc(var(--unit) * 131);
  margin: 0;
  color: #3a3328;
  font-size: calc(var(--unit) * 26);
  line-height: calc(var(--unit) * 30);
}

.banner-hint {
  position: absolute;
  top: calc(var(--unit) * 70);
  left: calc(var(--unit) * 131);
  margin: 0;
  color: #8a8275;
  font-size: calc(var(--unit) * 20);
  line-height: calc(var(--unit) * 24);
}

.track {
  position: absolute;
  top: calc(var(--unit) * 54);
  left: calc(var(--unit) * 131);
  width: calc(var(--unit) * 697);
  height: calc(var(--unit) * 9);
  background: #87857f;
}

.fill {
  display: block;
  width: 33.3%;
  height: 100%;
  background: #eeb84c;
}

/* The tail of the banner, its own ground, where the game shows the progress's state */
.status {
  position: absolute;
  top: 0;
  left: calc(var(--unit) * 845);
  width: calc(var(--unit) * 145);
  height: 100%;
  background: #f0e9de;
}

.achievements {
  position: absolute;
  top: calc(var(--unit) * 260);
  left: calc(var(--unit) * 664);
  display: flex;
  width: calc(var(--unit) * 972);
  margin: 0;
  padding: 0;
  flex-direction: column;
  gap: calc(var(--unit) * 6);
  list-style: none;
}
</style>
