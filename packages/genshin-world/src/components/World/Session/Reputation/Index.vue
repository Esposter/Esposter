<script setup lang="ts">
import ReputationScreen from "#src/components/Reputation/Screen/Index.vue";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldCombatStore } from "#src/store/encounters/combat";
import { useWorldReputationStore } from "#src/store/progression/reputation";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

// The world's seeded random source, which a bounty taken draws its target from, is the combat kit's random
const worldCombatStore = useWorldCombatStore();
const { kitContext } = worldCombatStore;
const worldReputationStore = useWorldReputationStore();
const {
  reputation,
  reputationBountyOffer,
  reputationCity,
  reputationFunctionTextIds,
  reputationLevel,
  reputationOfferTitle,
} = storeToRefs(worldReputationStore);
const { acceptReputationOffer } = worldReputationStore;
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const { screenKind } = storeToRefs(worldScreenStore);
const worldTablesStore = useWorldTablesStore();
const { gameText, materialDataMap, nameText } = storeToRefs(worldTablesStore);
</script>

<template>
  <ReputationScreen
    v-if="screenKind === ScreenKind.Reputation && reputationCity"
    v-model:level="reputationLevel"
    :game-text
    :material-data-map
    :name-text
    :bounty-offer="reputationBountyOffer"
    :function-text-ids="reputationFunctionTextIds"
    :offer-title="reputationOfferTitle"
    :progress="reputation"
    :reputation="reputationCity"
    @accept="acceptReputationOffer(kitContext.random)"
    @close="closeScreen()"
  />
</template>
