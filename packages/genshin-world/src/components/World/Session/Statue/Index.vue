<script setup lang="ts">
import StatueScreen from "#src/components/Statue/Screen/Index.vue";
import StatueWorshipScreen from "#src/components/Statue/Worship/Index.vue";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldPartyStore } from "#src/store/party";
import { useWorldRestorativePowerStore } from "#src/store/restorativePower";
import { useWorldScreenStore } from "#src/store/screen";
import { useWorldSessionStore } from "#src/store/session";
import { useWorldStatuesStore } from "#src/store/statues";
import { storeToRefs } from "pinia";

interface Props {
  // The maximum health a member is healed up to, zero while the member has no combatant built
  getMaxHealth: (characterId: number) => number;
  // A character's name in the reader's language
  getName: (characterId: number) => string;
}

const { getMaxHealth, getName } = defineProps<Props>();
// The Blessing's Restorative Power and auto-recover, which the session's combat and frame read too, and the statues
// Resonated with, which the Blessing counts
const worldRestorativePowerStore = useWorldRestorativePowerStore();
const { autoRecoverSetting, resonatedRegionIds, restorativePower } = storeToRefs(worldRestorativePowerStore);
// The statues' worship, which the worship screen shows once a statue is opened
const worldStatuesStore = useWorldStatuesStore();
const { worshipLevels, worshipRegionId } = storeToRefs(worldStatuesStore);
const { claimWorship, getRegionProgress, getWorshipItemName, offerWorship } = worldStatuesStore;
const worldPartyStore = useWorldPartyStore();
const { characters, party } = storeToRefs(worldPartyStore);
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const { screenKind } = storeToRefs(worldScreenStore);
const worldSessionStore = useWorldSessionStore();
const { getWorldNow } = worldSessionStore;
const { gameText, worldNow } = storeToRefs(worldSessionStore);
// A character's level in the roster the player holds, which the Blessing's member cards show
const getLevel = (characterId: number) => characters.value.find(({ id }) => id === characterId)?.level;
</script>

<template>
  <StatueScreen
    v-if="screenKind === ScreenKind.Blessing"
    v-model:auto-recover="autoRecoverSetting"
    v-model:power="restorativePower"
    :game-text
    :get-level="getLevel"
    :get-max-health="getMaxHealth"
    :get-name="getName"
    :get-now="getWorldNow"
    :now="worldNow"
    :party
    :statue-count="resonatedRegionIds.length"
    @close="closeScreen()"
    @worship="screenKind = ScreenKind.Worship"
  />
  <StatueWorshipScreen
    v-if="screenKind === ScreenKind.Worship && worshipRegionId"
    :game-text
    :get-item-name="getWorshipItemName"
    :levels="worshipLevels"
    :progress="getRegionProgress(worshipRegionId)"
    @blessing="screenKind = ScreenKind.Blessing"
    @claim="claimWorship()"
    @close="closeScreen()"
    @offer="offerWorship()"
  />
</template>
