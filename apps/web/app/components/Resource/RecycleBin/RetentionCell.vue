<script setup lang="ts">
import type { ResourceInResource } from "@esposter/db-schema";

import { RETENTION_ERROR_PERCENTAGE, RETENTION_WARNING_PERCENTAGE } from "#src/services/resource/constants";
import { getPurgesInText } from "#src/services/resource/getPurgesInText";
import { getRetentionElapsedPercentage } from "#src/services/resource/getRetentionElapsedPercentage";

interface Props {
  deletedAt: ResourceInResource["deletedAt"];
  name: string;
}

const { deletedAt } = defineProps<Props>();
const purgesInText = computed(() => getPurgesInText(deletedAt));
</script>

<template>
  <div flex gap-2 items-center>
    <UiMeter
      :high="RETENTION_ERROR_PERCENTAGE"
      :label="`Retention of ${name}`"
      :low="RETENTION_WARNING_PERCENTAGE"
      :value="getRetentionElapsedPercentage(deletedAt)"
      :value-text="purgesInText"
    />
    <span text-muted text-nowrap aria-hidden="true">{{ purgesInText }}</span>
  </div>
</template>
