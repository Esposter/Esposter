<script setup lang="ts">
import type { CharacterPackReader } from "#src/models/character/CharacterPackReader";

import CharacterScreenContainer from "#src/components/Character/Screen/Index.vue";
import CharacterTerms from "#src/components/Character/Terms/Index.vue";

interface Props {
  characterIdPackReaderMap: ReadonlyMap<number, CharacterPackReader>;
  screenProps: InstanceType<typeof CharacterScreenContainer>["$props"];
}

defineProps<Props>();
</script>

<template>
  <CharacterScreenContainer :="screenProps">
    <template #default="{ characterId }">
      <CharacterTerms :character-id :character-id-pack-reader-map />
    </template>
  </CharacterScreenContainer>
</template>
