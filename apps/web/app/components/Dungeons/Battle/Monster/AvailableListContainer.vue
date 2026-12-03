<script setup lang="ts">
import { DungeonsKeys } from "#shared/generated/hostedAssetKeys/dungeonsKeys";
import { checkIsMonsterFainted } from "#src/services/dungeons/monster/checkIsMonsterFainted";
import { useBattleSceneStore } from "#src/store/dungeons/battle/scene";
import { useMonsterPartySceneStore } from "#src/store/dungeons/monsterParty/scene";
import { Container, Image, onCreate } from "vue-phaserjs";

const monsterPartySceneStore = useMonsterPartySceneStore();
const { monsters } = storeToRefs(monsterPartySceneStore);
const battleSceneStore = useBattleSceneStore();
const { isAvailableMonsterListVisible } = storeToRefs(battleSceneStore);
const x = ref<number>();

onCreate((scene) => {
  x.value = scene.scale.width - 24;
});

onUnmounted(() => {
  isAvailableMonsterListVisible.value = false;
});
</script>

<template>
  <Container :configuration="{ x, y: 304 }">
    <Image
      v-for="(monster, index) of monsters"
      :key="monster.id"
      :configuration="{
        visible: isAvailableMonsterListVisible,
        x: -30 * index,
        texture: DungeonsKeys.UIBallsCosmoBall,
        scale: 0.8,
        alpha: checkIsMonsterFainted(monster) ? 0.4 : 1,
      }"
    />
  </Container>
</template>
