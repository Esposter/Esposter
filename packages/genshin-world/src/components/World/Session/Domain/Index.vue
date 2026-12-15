<script setup lang="ts">
import DomainScreen from "#src/components/Domain/Screen/Index.vue";
import { useWorldScreenContext } from "#src/composables/world/session/useWorldScreenContext";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldDomainsStore } from "#src/store/encounters/domains";
import { storeToRefs } from "pinia";

const worldDomainsStore = useWorldDomainsStore();
const { domainArena, domainLevelRows } = storeToRefs(worldDomainsStore);
const { enterDomainLevel, leaveDomain } = worldDomainsStore;
const { closeScreen, gameText, records, screenKind } = useWorldScreenContext();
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
