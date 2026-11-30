<script setup lang="ts">
import type { SnapshotVersion } from "#shared/models/resource/SnapshotVersion";
import type { ResourceInResource } from "@esposter/db-schema";

import { checkHasCapability } from "#shared/services/resource/checkHasCapability";
import { SnapshotReasonTitleMap } from "#shared/services/resource/SnapshotReasonTitleMap";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { UiToken } from "#src/models/ui/UiToken";
import { getSnapshotVersionId } from "#src/services/resource/getSnapshotVersionId";
import { getSnapshotVersionTitle } from "#src/services/resource/getSnapshotVersionTitle";
import { useVersionHistoryStore } from "#src/store/resource/versionHistory";
import { SnapshotChannel } from "@esposter/db-schema";
import { RoutePath } from "@esposter/shared";

interface Props {
  resource: ResourceInResource;
  snapshotVersion: SnapshotVersion;
}

const { resource, snapshotVersion } = defineProps<Props>();
const versionHistoryStore = useVersionHistoryStore();
const { restoringSnapshotVersionId } = storeToRefs(versionHistoryStore);
const { previewSnapshot, previewSnapshotVersionId } = useVersionHistoryRoute();
const snapshotVersionId = computed(() => getSnapshotVersionId(snapshotVersion));
const isHighlighted = computed(() => previewSnapshotVersionId.value === snapshotVersionId.value);
// Only a published snapshot has a rendered form of its own — the public renderer its type already registers.
// A revision is a point to return to, and reconstituting one into a read-only render of every type is a
// Surface that does not exist yet, so its row restores rather than previews
const isPreviewable = computed(
  () =>
    snapshotVersion.channel === SnapshotChannel.Published && checkHasCapability(resource.resourceType, "publishable"),
);
// What the row says it is: why it was taken and one line about what is in it. A bare version and a time is not
// Something a person can choose between
const subtitle = computed(() =>
  [snapshotVersion.reason ? SnapshotReasonTitleMap[snapshotVersion.reason] : "", snapshotVersion.summary]
    .filter(Boolean)
    .join(" · "),
);
</script>

<!-- A published version previews where the blade was, so its row is something to press; a revision has no rendered form
     and only restores, so its row reads the same and presses nothing -->
<template>
  <li flex gap-1 items-center>
    <component
      :is="isPreviewable ? 'button' : 'div'"
      :class="{ 'cursor-default': !isPreviewable }"
      :aria-current="isHighlighted || undefined"
      :data-highlighted="isHighlighted || undefined"
      :="isPreviewable ? { type: 'button' } : {}"
      ui-item
      flex-1
      min-w-0
      @click="isPreviewable ? previewSnapshot(snapshotVersionId) : undefined"
    >
      <UiItemContent
        :description="subtitle"
        :meaning="UiIconMeaning.Version"
        :title="getSnapshotVersionTitle(snapshotVersion)"
      >
        <template #append>
          <UiChip v-if="snapshotVersion.isCurrent" :token="UiToken.Success">Live</UiChip>
          <ResourceVersionHistoryTime :datetime="snapshotVersion.takenAt" text-muted shrink-0 />
        </template>
      </UiItemContent>
    </component>
    <UiTooltip v-if="snapshotVersion.isCurrent" #default="{ activatorProps }" label="Open public link">
      <UiButtonLink
        :="activatorProps"
        aria-label="Open public link"
        :to="RoutePath.View(resource.resourceType, resource.id)"
        target="_blank"
        :variant="UiButtonVariant.Quiet"
        px-0
      >
        <UiIcon :meaning="UiIconMeaning.External" />
      </UiButtonLink>
    </UiTooltip>
    <UiIconButton
      label="Restore this version"
      :meaning="UiIconMeaning.Undo"
      :variant="UiButtonVariant.Quiet"
      @click="restoringSnapshotVersionId = snapshotVersionId"
    />
  </li>
</template>
