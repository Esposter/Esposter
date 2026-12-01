<script setup lang="ts">
import { CardType, CardTypes } from "#src/models/visual/CardType";
import { SupporterCards } from "#src/services/about/SupporterCards";
import { TAB_QUERY_PARAMETER_KEY } from "#src/services/route/constants";
import { CardTypeComponentMap } from "#src/services/visual/CardTypeComponentMap";
import { CardTypeItems } from "#src/services/visual/CardTypeItems";

const cardType = useEnumRouteQuery(TAB_QUERY_PARAMETER_KEY, CardTypes, CardType.Marquee);
</script>

<template>
  <section flex flex-col gap-4 w-full>
    <h2 text-center ui-title>Thanks to all these lovely people for making this possible! 💖</h2>
    <UiTabs v-model="cardType" :items="CardTypeItems" label="How the supporters are shown">
      <template #default="{ value }">
        <component :is="CardTypeComponentMap[value]" :cards="SupporterCards" />
      </template>
    </UiTabs>
  </section>
</template>
