<script setup lang="ts">
import type { Character } from "#src/models/character/Character";
import type { CharacterData } from "#src/models/character/CharacterData";
import type { CharacterPackReader } from "#src/models/character/CharacterPackReader";
import type { Party } from "#src/models/party/Party";
import type { PartySetupSlot } from "genshin-interface";
import type { GameText } from "genshin-text";

import { ElementMarkPathMap } from "#src/services/loading/ElementMarkPathMap";
import { DEFAULT_PARTY_TEAM_NAME_GAME_TEXT_KEYS } from "#src/services/party/constants";
import { deployPartyTeam } from "#src/services/party/deployPartyTeam";
import { ElementMarkColorMap } from "#src/services/party/ElementMarkColorMap";
import { getPartyTeamSlots } from "#src/services/party/getPartyTeamSlots";
import { getSelectableCharacterIds } from "#src/services/party/getSelectableCharacterIds";
import { quickSetupPartyTeam } from "#src/services/party/quickSetupPartyTeam";
import { GameScreen, PartySetupScreen } from "genshin-interface";
import { fillGameTextValues, GameTextKey } from "genshin-text";
import { computed, ref } from "vue";

interface Props {
  // The character data by id, whose element and name text id each slot shows
  characterDataMap: ReadonlyMap<number, CharacterData>;
  // The readers of the published character packs by the character each is of. Quick Setup offers only the characters
  // That have one, since a party member with none is drawn as the Traveler
  characterIdPackReaderMap: ReadonlyMap<number, CharacterPackReader>;
  // The characters the player holds, in the order they are listed, which Quick Setup picks from
  characters: Character[];
  gameText: GameText;
  // The names of the characters in the reader's language, by their game text ids
  nameText: Readonly<Record<string, string>>;
  // The party Party Setup edits; Deploy and Quick Setup change it in place
  party: Party;
  // The name the player chose for the Traveler, shown on the Traveler's slot while one is chosen
  travelerName: string;
}

const { characterDataMap, characters, gameText, nameText, party, travelerName } = defineProps<Props>();
const emit = defineEmits<{ close: [] }>();
// Party Setup opens on the deployed team, and the arrows step from there
const teamIndex = ref(party.deployedTeamIndex);
// The name a team shows: its own, else the game's name for it, Party 1 to 4 for a default team and the standing-by name
// For an added one
const teamNameAt = (index: number) => {
  const name = party.teams[index]?.name;
  if (name) return name;
  return gameText[DEFAULT_PARTY_TEAM_NAME_GAME_TEXT_KEYS[index] ?? GameTextKey.PartyAddedName];
};
const slots = computed<PartySetupSlot[]>(() => {
  const team = party.teams[teamIndex.value];
  if (!team) return [];
  return getPartyTeamSlots(team, characters, characterDataMap, nameText, travelerName).map((slot) => ({
    elementColor: slot.element === undefined ? "" : (ElementMarkColorMap[slot.element] ?? ""),
    elementMarkPath: slot.element === undefined ? "" : ElementMarkPathMap[slot.element],
    levelText: slot.level ? fillGameTextValues(gameText[GameTextKey.LevelFormat], slot.level) : "",
    name: slot.name,
  }));
});
// The team a step from the one shown lands on, the arrows going round the teams from the last back to the first
const stepTeamIndex = (step: number) => (teamIndex.value + step + party.teams.length) % party.teams.length;
const stepTeam = (step: number) => {
  teamIndex.value = stepTeamIndex(step);
};
</script>

<template>
  <GameScreen role="dialog" aria-modal="true" :aria-label="gameText[GameTextKey.PartySetup]">
    <!-- Each arrow is named by the team it steps to, the name the foot gives that team once it is shown -->
    <PartySetupScreen
      :back-label="gameText[GameTextKey.Back]"
      :configure-team-label="gameText[GameTextKey.ConfigureTeam]"
      :deploy-label="
        teamIndex === party.deployedTeamIndex ? gameText[GameTextKey.PartyDeployed] : gameText[GameTextKey.Deploy]
      "
      :next-label="teamNameAt(stepTeamIndex(1))"
      :previous-label="teamNameAt(stepTeamIndex(-1))"
      :quick-setup-label="gameText[GameTextKey.QuickSetup]"
      :resonance-label="gameText[GameTextKey.PartyElementalResonance]"
      :slots
      :team-name="teamNameAt(teamIndex)"
      :title="gameText[GameTextKey.PartySetup]"
      @close="emit('close')"
      @deploy="deployPartyTeam(party, teamIndex)"
      @next="stepTeam(1)"
      @previous="stepTeam(-1)"
      @quick-setup="
        quickSetupPartyTeam(party, teamIndex, getSelectableCharacterIds(characters, characterIdPackReaderMap))
      "
    />
  </GameScreen>
</template>
