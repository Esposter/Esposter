<script setup lang="ts">
import type { ResourceActivityInResource } from "@esposter/db-schema";

import { getResourceActivityDetail } from "#src/services/resource/activity/getResourceActivityDetail";
import { ResourceActivityDefinitionMap } from "#src/services/resource/activity/ResourceActivityDefinitionMap";

interface Props {
  activity: ResourceActivityInResource;
}

const { activity } = defineProps<Props>();
// What the entry's type spells out, then the API key an agent wrote it through, so an agent's change reads as its own
const detail = computed(() =>
  [getResourceActivityDetail(activity), activity.apiKeyName ? `Through the API key "${activity.apiKeyName}"` : ""]
    .filter(Boolean)
    .join(" · "),
);
</script>

<!-- One change as one row: its mark, what happened and the detail after it, and when at the row's end. A log entry goes
     nowhere, so the row is read rather than pressed -->
<template>
  <li ui-row>
    <UiItemContent
      :description="detail"
      :icon="ResourceActivityDefinitionMap[activity.resourceActivityType].icon"
      :title="ResourceActivityDefinitionMap[activity.resourceActivityType].title"
    >
      <template #append>
        <NuxtTime text-muted shrink-0 :datetime="activity.createdAt" relative />
      </template>
    </UiItemContent>
  </li>
</template>
