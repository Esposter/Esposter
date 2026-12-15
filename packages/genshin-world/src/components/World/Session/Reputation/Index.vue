<script setup lang="ts">
import ReputationScreen from "#src/components/Reputation/Screen/Index.vue";
import { useWorldScreenContext } from "#src/composables/world/session/useWorldScreenContext";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldCombatStore } from "#src/store/encounters/combat";
import { useWorldReputationStore } from "#src/store/progression/reputation";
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
const { closeScreen, gameText, materialDataMap, nameText, screenKind } = useWorldScreenContext();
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
