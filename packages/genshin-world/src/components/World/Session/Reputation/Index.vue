<script setup lang="ts">
import ReputationScreen from "#src/components/Reputation/Screen/Index.vue";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldReputationStore } from "#src/store/progression/reputation";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { storeToRefs } from "pinia";

interface Props {
  // The world's seeded random source, which a bounty taken draws its target from
  random: () => number;
}

defineProps<Props>();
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
const worldSessionStore = useWorldSessionStore();
const { gameText, materialDataMap, nameText } = storeToRefs(worldSessionStore);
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
    @accept="acceptReputationOffer(random)"
    @close="closeScreen()"
  />
</template>
