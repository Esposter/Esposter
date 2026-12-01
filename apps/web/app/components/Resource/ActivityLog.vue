<script setup lang="ts">
import type { ResourceInResource } from "@esposter/db-schema";

import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { useActivityStore } from "#src/store/resource/activity";
import { getResultAsync, noop } from "@esposter/shared";

interface Props {
  resourceId: ResourceInResource["id"];
}

const { resourceId } = defineProps<Props>();
const { readActivities, readMoreActivities } = useReadActivities(resourceId);
const activityStore = useActivityStore();
const { hasMore, items } = storeToRefs(activityStore);
const isPending = ref(true);
const error = ref("");
// A failed read clears the skeleton for the error state and its retry, never for an empty state it has not earned
const readFirstActivities = async () => {
  isPending.value = true;
  error.value = "";
  await getResultAsync(readActivities).match(noop, (readError) => {
    error.value = readError.message;
  });
  isPending.value = false;
};

onMounted(async () => {
  await readFirstActivities();
});
</script>

<!-- The tab already names the blade, so the log starts with its rows rather than a heading saying Activity again -->
<template>
  <div flex flex-col ui-body>
    <!-- Loading only while there is nothing to show: the blade reopened keeps the rows its last read put in the
      store -->
    <div v-if="isPending && items.length === 0" flex flex-col gap-1 aria-busy="true">
      <UiSkeleton v-for="index of 5" :key="index" h-8 shrink-0 />
    </div>
    <UiErrorState v-else-if="error" :error @retry="readFirstActivities()" />
    <UiEmptyState
      v-else-if="items.length === 0"
      description="Changes to this resource will show up here."
      :meaning="UiIconMeaning.Recent"
      title="No activity yet"
    />
    <ul v-else flex flex-col>
      <ResourceActivityLogListItem v-for="activity of items" :key="activity.id" :activity />
      <StyledWaypoint :is-active="hasMore" @change="(onComplete) => readMoreActivities(onComplete)" />
    </ul>
  </div>
</template>
