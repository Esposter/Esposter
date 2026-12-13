<script setup lang="ts">
import OfferChoice from "#src/components/Interaction/OfferChoice/Index.vue";
import { useWorldDomainsStore } from "#src/store/encounters/domains";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

const worldDomainsStore = useWorldDomainsStore();
const { domainClaimOffers } = storeToRefs(worldDomainsStore);
const { chooseDomainTreeClaim, closeDomainTreeClaim } = worldDomainsStore;
const worldSessionStore = useWorldSessionStore();
const { getWorldNow } = worldSessionStore;
const worldTablesStore = useWorldTablesStore();
const { gameText } = storeToRefs(worldTablesStore);
</script>

<template>
  <OfferChoice
    v-if="domainClaimOffers"
    :game-text
    :offers="domainClaimOffers"
    @choose="(offer) => chooseDomainTreeClaim(offer, getWorldNow())"
    @close="closeDomainTreeClaim()"
  />
</template>
