<script setup lang="ts">
import HandbookScreen from "#src/components/Handbook/Screen/Index.vue";
import { useWorldCommissionClaims } from "#src/composables/world/session/useWorldCommissionClaims";
import { useWorldScreenContext } from "#src/composables/world/session/useWorldScreenContext";
import { useWorldDomainsStore } from "#src/store/encounters/domains";
import { useWorldCommissionsStore } from "#src/store/progression/commissions";
import { storeToRefs } from "pinia";

const worldCommissionsStore = useWorldCommissionsStore();
const {
  commissionDay,
  commissionSlice,
  encounterPointLimit,
  encounterPoints,
  handbookDayCommissions,
  isAdventureEncountersUnlocked,
  longTermEncounterPoints,
  wholeEncounterPoints,
  wholeLongTermEncounterPoints,
} = storeToRefs(worldCommissionsStore);
const { claimCommission, convertLongTermPoint, isLongTermPointConvertible } = useWorldCommissionClaims({
  commissionDay,
  commissionSlice,
  encounterPoints,
  longTermEncounterPoints,
});
const worldDomainsStore = useWorldDomainsStore();
const { handbookDomains } = storeToRefs(worldDomainsStore);
const { challengeWeeklyBoss, claimWeeklyBossFirstClearReward } = worldDomainsStore;
const { closeScreen, gameText, nameText } = useWorldScreenContext();
</script>

<template>
  <!-- The world keeps no investigations yet, so the Experience page opens on an empty panel -->
  <HandbookScreen
    :commissions="[]"
    :completed-count="0"
    :is-long-term-encounter-point-usable="isAdventureEncountersUnlocked && isLongTermPointConvertible"
    :day-commissions="handbookDayCommissions"
    :domains="handbookDomains"
    :encounter-point-limit
    :encounter-points="wholeEncounterPoints"
    :game-text
    :investigation-rewards="[]"
    :is-adventure-encounters-unlocked
    :is-reward-claimed="false"
    :long-term-encounter-points="wholeLongTermEncounterPoints"
    :name-text
    :total-count="0"
    @challenge="(landmark) => challengeWeeklyBoss(landmark)"
    @claim-commission="(commissionId) => claimCommission(commissionId)"
    @claim-first-clear="(entryId) => claimWeeklyBossFirstClearReward(entryId)"
    @close="closeScreen()"
    @use-long-term-encounter-points="convertLongTermPoint()"
  />
</template>
