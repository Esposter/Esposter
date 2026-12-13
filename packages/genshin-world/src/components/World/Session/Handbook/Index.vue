<script setup lang="ts">
import HandbookScreen from "#src/components/Handbook/Screen/Index.vue";
import { useWorldCommissionClaims } from "#src/composables/useWorldCommissionClaims";
import { useWorldDomainsStore } from "#src/store/encounters/domains";
import { useWorldCommissionsStore } from "#src/store/progression/commissions";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldTablesStore } from "#src/store/session/tables";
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
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const worldTablesStore = useWorldTablesStore();
const { gameText, nameText } = storeToRefs(worldTablesStore);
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
