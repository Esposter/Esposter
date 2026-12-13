<script setup lang="ts">
import DomainScreen from "#src/components/Domain/Screen/Index.vue";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldDomainsStore } from "#src/store/encounters/domains";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

const worldDomainsStore = useWorldDomainsStore();
const { domainArena, domainLevelRows } = storeToRefs(worldDomainsStore);
const { enterDomainLevel, leaveDomain } = worldDomainsStore;
const worldRecordsStore = useWorldRecordsStore();
const { records } = storeToRefs(worldRecordsStore);
const worldScreenStore = useWorldScreenStore();
const { screenKind } = storeToRefs(worldScreenStore);
const { closeScreen } = worldScreenStore;
const worldTablesStore = useWorldTablesStore();
const { gameText } = storeToRefs(worldTablesStore);
</script>

<template>
  <DomainScreen
    v-if="screenKind === ScreenKind.Domain && records.domainChallengeLevels"
    :game-text
    :is-in-domain="domainArena !== undefined"
    :levels="domainLevelRows"
    @close="closeScreen()"
    @enter="(dungeonId) => enterDomainLevel(dungeonId)"
    @leave="
      leaveDomain();
      closeScreen();
    "
  />
</template>
