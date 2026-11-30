<script setup lang="ts">
import type { Quest } from "#src/models/quest/Quest";
import type { QuestMark } from "#src/models/quest/QuestMark";
import type { QuestProgress } from "#src/models/quest/QuestProgress";
import type { Input } from "genshin-engine";
import type { GameText } from "genshin-text";

import { QuestKind } from "#src/models/quest/QuestKind";
import { QUEST_MARK_MIN_HEIGHT } from "#src/services/quest/constants";
import { getQuestCounter } from "#src/services/quest/getQuestCounter";
import { tapActionKey } from "#src/services/shared/tapActionKey";
import { InputAction } from "genshin-engine";
import {
  GAME_ROW_HOVER,
  GAME_ROW_PRESS,
  INTERACTION_HOVER_DURATION,
  INTERACTION_REST_DURATION,
} from "genshin-interface/constants";
import { fillGameTextValues, GameTextKey } from "genshin-text";

interface Props {
  // The game's words in the reader's language
  gameText: GameText;
  input: Input;
  // Where the navigated objective stands from the character, none while the tracker's quest is not navigated to or no
  // Region in reach places its objective
  mark?: QuestMark | undefined;
  // The quest on the tracker, and how far it has come, none for a quest just started
  quest: Quest;
  questProgress?: QuestProgress | undefined;
  // The quests' own words in the reader's language, by the game's text id
  textMap: Readonly<Record<string, string>>;
}

const { quest, questProgress } = defineProps<Props>();
const step = computed(() => quest.steps[questProgress?.stepIndex ?? 0]);
// How far the step's counted objective has come, held here so a move of the mark, which redraws the tracker, does not
// Count the objectives again
const stepCounter = computed(() =>
  step.value ? getQuestCounter(step.value, questProgress?.objectiveCounts ?? []) : "",
);
</script>

<template>
  <!-- The HUD's quest tracker: the quest's title, the navigated objective's distance under it, named higher or lower
       With an arrow where it stands well above or below the character, and its step's line with how far its counted
       objective has come. Pressing it navigates to the quest, as V does -->
  <button class="quest-tracker" type="button" @click="tapActionKey(input, InputAction.QuestNavigation)">
    <span class="title">
      <svg v-if="quest.kind === QuestKind.World" class="kind" viewBox="0 0 22 27" aria-hidden="true">
        <path d="M11 0.5 L21.5 13.5 L11 26.5 L0.5 13.5 Z" fill="none" stroke="#d9b933" stroke-width="1" />
        <rect x="8.2" y="1.4" width="5.6" height="15.7" rx="1" fill="#f6ea00" />
        <circle cx="11" cy="22.7" r="2.8" fill="#f6ea00" />
      </svg>
      {{ textMap[quest.titleTextId] }}
    </span>
    <span v-if="mark" class="mark">
      <template v-if="Math.abs(mark.height) >= QUEST_MARK_MIN_HEIGHT">
        <svg class="arrow" :class="{ lower: mark.height < 0 }" viewBox="0 0 14 9" aria-hidden="true">
          <path d="M 0 9 L 7 0 L 14 9 L 7 6 Z" />
        </svg>
        {{ gameText[mark.height > 0 ? GameTextKey.QuestMarkUp : GameTextKey.QuestMarkDown] }}
      </template>
      {{ fillGameTextValues(gameText[GameTextKey.QuestDistance], Math.round(mark.distance)) }}
    </span>
    <span v-if="step" class="step">{{ textMap[step.textId] }} {{ stepCounter }}</span>
  </button>
</template>

<style scoped>
/* Provisional: the tracker's width and type, measured off a recording of the English PC client's world HUD with a quest
   Navigated */
.quest-tracker {
  position: relative;
  display: flex;
  width: calc(var(--unit) * 360);
  isolation: isolate;
  flex-direction: column;
  padding: 0;
  border: none;
  background: none;
  color: #fff;
  cursor: inherit;
  font: inherit;
  gap: calc(var(--unit) * 6);
  pointer-events: auto;
  text-align: start;
  text-shadow: 0 0 calc(var(--unit) * 4) rgb(0 0 0 / 0.6);
}

/* Lit as a Row is, a tint laid over the tracker's own box and behind its words: hovered or focused, and a stronger one
   pressed. Provisional, as the tracker is no list row and the HUD hover clip in the roadmap's References sought list has yet to show it lit */
.quest-tracker::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: calc(var(--unit) * 4);
  background-color: v-bind(GAME_ROW_HOVER);
  opacity: 0;
  pointer-events: none;
  transition: opacity v-bind(INTERACTION_REST_DURATION);
}

.quest-tracker:is(:focus-visible, [data-interaction-state="Hover"] *)::before {
  opacity: 1;
  transition-duration: v-bind(INTERACTION_HOVER_DURATION);
}

@media (hover: hover) {
  .quest-tracker:hover::before {
    opacity: 1;
    transition-duration: v-bind(INTERACTION_HOVER_DURATION);
  }
}

.quest-tracker:is(:active, [data-pressed], [data-interaction-state="Pressed"] *)::before {
  background-color: v-bind(GAME_ROW_PRESS);
  opacity: 1;
  transition-duration: 0s;
}

/* The title is white over a muted yellow underline the width of its words, its cap height 1.23 of the stand-in's at 22 */
.title {
  position: relative;
  width: fit-content;
  border-bottom: calc(var(--unit) * 2) solid rgb(255 230 120 / 0.5);
  color: #fff;
  font-size: calc(var(--unit) * 27);
  font-weight: 600;
  letter-spacing: calc(var(--unit) * 1.2);
}

/* The world quest's mark: a gold diamond outline with a yellow exclamation mark, its centre 25 units left of the title and
   level with its capitals, measured off `hud-world-pickup` at 934 high. Only a world quest carries this mark: the other
   kinds' marks are not measured. Provisional: the tracker's left is not a rect of the tree, so at a 16:9 window the mark
   reaches past the screen's left edge */
.kind {
  position: absolute;
  top: 0;
  left: calc(var(--unit) * -36);
  width: calc(var(--unit) * 22);
  height: calc(var(--unit) * 27);
}

.step {
  font-size: calc(var(--unit) * 20);
}

/* The navigated objective's line as the PC part of `world-pickup.mkv` shows it at 20 seconds and 1080 high, "Higher
   1523m": its letters 12 high to their capitals, so a size of 17.6 in the stand-in font, whose capitals are 0.683 of its
   size, in the brightest yellow of their pixels, after a white arrowhead 14 wide and 9 high, notched at its foot, 6 before
   the word and level with the title's start. The phone's frame at 70 seconds reads the same. Provisional: its place under
   the title, with the tracker's */
.mark {
  display: flex;
  margin-top: calc(var(--unit) * -13);
  align-items: center;
  color: #f9e14e;
  font-size: calc(var(--unit) * 17.6);
  font-weight: 600;
  gap: calc(var(--unit) * 6);
}

.arrow {
  width: calc(var(--unit) * 14);
  height: calc(var(--unit) * 9);
  fill: #fff;
}

.arrow.lower {
  scale: 1 -1;
}
</style>
