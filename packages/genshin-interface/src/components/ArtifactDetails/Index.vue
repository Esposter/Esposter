<script setup lang="ts">
import type { ArtifactSlotStats } from "#src/models/ArtifactSlotStats";

interface Props {
  // The picked slot's stats, undefined where the character wears no artifact there
  selectedStats?: ArtifactSlotStats | undefined;
  // The picked slot's name, which the details name it by
  slotName?: string | undefined;
}

defineProps<Props>();
</script>

<template>
  <div>
    <p class="slot-name">{{ slotName }}</p>
    <ul v-if="selectedStats" class="stats">
      <li class="stat">
        <span>{{ selectedStats.mainStat.label }}</span>
        <span>{{ selectedStats.mainStat.value }}</span>
      </li>
      <li v-for="({ label, value }, index) in selectedStats.subStats" :key="index" class="stat">
        <span>{{ label }}</span>
        <span>{{ value }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.slot-name {
  margin: 0 0 calc(var(--unit) * 8);
  padding: 0 calc(var(--unit) * 28);
  font-size: calc(var(--unit) * 26);
  font-weight: 600;
  line-height: calc(var(--unit) * 30);
}
</style>

<style scoped src="../../styles/artifactStats.css"></style>
