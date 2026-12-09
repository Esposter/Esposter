<script setup lang="ts">
import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgActionRefusalGameTextKeyMap } from "#src/services/gcg/GcgActionRefusalGameTextKeyMap";
import type { GameLanguage, GameText } from "genshin-text";

import GcgScreen from "#src/components/Gcg/Screen/Index.vue";
import { useGcgSkill } from "#src/composables/gcg/useGcgSkill";
import { GcgActionResult } from "#src/models/gcg/GcgActionResult";
import { advanceGcgOpponent } from "#src/services/gcg/advanceGcgOpponent";
import { GCG_OPPONENT_SIDE_INDEX, GCG_PLAYER_SIDE_INDEX } from "#src/services/gcg/constants";
import { createGcgDuel } from "#src/services/gcg/createGcgDuel";
import { declareGcgRoundEnd } from "#src/services/gcg/declareGcgRoundEnd";
import { GcgTextLoaderMap } from "#src/services/gcg/GcgTextLoaderMap";
import { playGcgCard } from "#src/services/gcg/playGcgCard";
import { prepareGcgSide } from "#src/services/gcg/prepareGcgSide";
import { readGcgDeck } from "#src/services/gcg/readGcgDeck";
import { readGcgGame } from "#src/services/gcg/readGcgGame";
import { readGcgStandardRule } from "#src/services/gcg/readGcgStandardRule";
import { replaceGcgCharacter } from "#src/services/gcg/replaceGcgCharacter";
import { rerollGcgDice } from "#src/services/gcg/rerollGcgDice";
import { switchGcgCharacter } from "#src/services/gcg/switchGcgCharacter";
import { tuneGcgDie } from "#src/services/gcg/tuneGcgDie";
import { getResultAsync } from "@esposter/shared";
import { ref, shallowRef } from "vue";

interface Props {
  // Where the host serves the game's tables and words
  gameDataBaseUrl: string;
  // The duel of the card game's own table the resident offers, by its game id there
  gameId: number;
  gameText: GameText;
  // The reader's game language, whose card game words the duel loads
  language: GameLanguage;
}

const { gameDataBaseUrl, gameId, language } = defineProps<Props>();
const emit = defineEmits<{ leave: [won: boolean] }>();
const duel = ref<GcgDuel>();
const textMap = shallowRef<Readonly<Record<string, string>>>({});
// Why the duel refused the player's last action, kept until the player's next one
const refusal = ref<keyof typeof GcgActionRefusalGameTextKeyMap>();
// Sets a duel up from its game: both decks and the rule read, the duel opened with the player's first, and the opponent
// Brought through its preparation before the player is asked for its own
const createSessionDuel = async (): Promise<GcgDuel> => {
  const game = await readGcgGame(gameDataBaseUrl, gameId);
  const [playerDeck, opponentDeck, rule] = await Promise.all([
    readGcgDeck(gameDataBaseUrl, game.playerDeckId),
    readGcgDeck(gameDataBaseUrl, game.enemyDeckId),
    readGcgStandardRule(gameDataBaseUrl),
  ]);
  const newDuel = createGcgDuel([playerDeck, opponentDeck], Math.random, rule);
  advanceGcgOpponent(newDuel, GCG_OPPONENT_SIDE_INDEX);
  return newDuel;
};
// A duel that fails to load leaves to the world, since nothing is drawn without one, and only the duel's own end
// Closes it
getResultAsync(createSessionDuel).match(
  (newDuel) => {
    duel.value = newDuel;
  },
  (error) => {
    console.error(error);
    emit("leave", false);
  },
);
getResultAsync(() => GcgTextLoaderMap[language](gameDataBaseUrl)).match(
  (newTextMap) => {
    textMap.value = newTextMap;
  },
  (error) => {
    console.error(error);
  },
);
// A player's action on the duel, its refusal kept for the board, then the opponent's turns the scripted policy takes
// Until the player is asked again
const playerAction = (action: (currentDuel: GcgDuel) => GcgActionResult) => {
  const duelValue = duel.value;
  if (!duelValue) return;
  const result = action(duelValue);
  refusal.value = result === GcgActionResult.Done ? undefined : result;
  advanceGcgOpponent(duelValue, GCG_OPPONENT_SIDE_INDEX);
};
</script>

<template>
  <!-- A duel of the card game at a resident's table: the player's choices are the board's events, each played by the
       engine and then the opponent's turns taken by the scripted policy. The duel leaves to the world when the board
       leaves it, its outcome shown on the board until then -->
  <GcgScreen
    v-if="duel"
    :battle-number="1"
    :battle-total="1"
    :duel
    :game-text
    :player-side-index="GCG_PLAYER_SIDE_INDEX"
    :refusal
    :text-map
    @declare-round-end="
      playerAction((currentDuel) => declareGcgRoundEnd(currentDuel, GCG_PLAYER_SIDE_INDEX, currentDuel.rule))
    "
    @leave="(won) => emit('leave', won)"
    @play-card="(handIndex, targetIndex, dieIndices, choice) =>
      playerAction((currentDuel) =>
        playGcgCard(currentDuel, GCG_PLAYER_SIDE_INDEX, handIndex, targetIndex, dieIndices, choice),
      )"
    @prepare="(switchedHandIndices, activeIndex) =>
      playerAction((currentDuel) => prepareGcgSide(currentDuel, GCG_PLAYER_SIDE_INDEX, switchedHandIndices, activeIndex))"
    @reroll="
      (dieIndices) => playerAction((currentDuel) => rerollGcgDice(currentDuel, GCG_PLAYER_SIDE_INDEX, dieIndices))
    "
    @replace-character="(characterIndex) =>
      playerAction((currentDuel) => replaceGcgCharacter(currentDuel, GCG_PLAYER_SIDE_INDEX, characterIndex))"
    @switch-character="(characterIndex, dieIndices) =>
      playerAction((currentDuel) => switchGcgCharacter(currentDuel, GCG_PLAYER_SIDE_INDEX, characterIndex, dieIndices))"
    @tune-die="(handIndex, dieIndex) =>
      playerAction((currentDuel) => tuneGcgDie(currentDuel, GCG_PLAYER_SIDE_INDEX, handIndex, dieIndex))"
    @use-skill="(skillId, dieIndices) =>
      playerAction((currentDuel) => useGcgSkill(currentDuel, GCG_PLAYER_SIDE_INDEX, skillId, dieIndices))"
  />
</template>
