<script setup lang="ts">
import type { CharacterPackReader } from "#src/models/character/CharacterPackReader";
import type { StatTables } from "#src/models/character/StatTables";

import PartyScreen from "#src/components/Party/Screen/Index.vue";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { storeToRefs } from "pinia";

interface Props {
  // The character packs each character's model is read from, by the character's id
  characterIdPackReaderMap: ReadonlyMap<number, CharacterPackReader>;
  // The game's tables the characters' data is read from
  statTables: StatTables;
  // The Traveler's name, which the party's screen shows
  travelerName: string;
}

defineProps<Props>();
// The roster the player holds and the team it fields, which the store holds
const worldPartyStore = useWorldPartyStore();
const { characters, party } = storeToRefs(worldPartyStore);
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const worldSessionStore = useWorldSessionStore();
const { gameText, nameText } = storeToRefs(worldSessionStore);
</script>

<template>
  <PartyScreen
    :character-data-map="statTables.characterDataMap"
    :character-id-pack-reader-map
    :characters
    :game-text
    :name-text
    :party
    :traveler-name
    @close="closeScreen()"
  />
</template>
