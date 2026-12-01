<script setup lang="ts">
import type { ResourceInResource } from "@esposter/db-schema";

import { checkHasCapability } from "#shared/services/resource/checkHasCapability";
import { getSnapshotRetainedSince } from "#shared/services/resource/getSnapshotRetainedSince";
import { ResourceDefinitionMap } from "#shared/services/resource/ResourceDefinitionMap";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { UiToken } from "#src/models/ui/UiToken";
import { RESOURCE_DATE_TIME_ATTRIBUTES } from "#src/services/resource/constants";
import { copyLinkToClipboard } from "#src/services/resource/copyLinkToClipboard";
import { useResourceStore } from "#src/store/resource/index";
import { SnapshotChannel } from "@esposter/db-schema";
import { RoutePath } from "@esposter/shared";

interface Props {
  // Whether the page's read of the open resource is in flight, which disables Edit tags until it lands
  isPending: boolean;
  resource: ResourceInResource;
}
// Essentials takes extra rows from the type (the grid owns the two columns, so a slot renders
// A label/value pair); summary takes whole cards below the card
defineSlots<{ essentials?: () => VNode; summary?: () => VNode }>();
const { resource } = defineProps<Props>();
const getResourceRouter = useResourceRouter();
const resourceStore = useResourceStore();
const { publication } = storeToRefs(resourceStore);
const { updateResourceTags } = resourceStore;
const isTagsEditorOpen = ref(false);
const tagRows = computed(() => Object.entries(resource.tags));
const isPublishable = computed(() => checkHasCapability(resource.resourceType, "publishable"));
// Every type has revisions, so the Status row is not the publishable types' alone: it says a version exists to
// Return to, once one does. The version history panel is where they are chosen, so the number itself is never
// Rendered — an owner picks a version by its time and its label, never by its ordinal. Read off the newest take's
// Clock rather than the counter, since every revision expires with its age and a counter never goes back down
const hasRestorePoint = computed(() =>
  resource.revisionTakenAt ? resource.revisionTakenAt > getSnapshotRetainedSince(SnapshotChannel.Revisions) : false,
);
const publicUrl = computed(() => (publication.value ? RoutePath.View(resource.resourceType, resource.id) : undefined));
// The page is keyed by resource id, so this instance only ever describes one resource. The count is read once the
// Resource is published, and again on each publish made while the page is open. A failed count leaves the row out
// Only a published resource has views, and only its row renders the count — reading it for a draft spends
// A round trip on a number nothing displays. The capability is what makes the procedure reachable, so the
// Guard and the availability are one fact
// Called on the local `resourceType` rather than read off `isPublishable`, because it is the type guard that narrows
// The router to the one carrying `readResourceViewCount`
const { data: viewCount, refresh: refreshViewCount } = useQuery(() => {
  const { resourceType } = resource;
  if (!publication.value || !checkHasCapability(resourceType, "publishable")) return Promise.resolve(undefined);

  const { readResourceViewCount } = getResourceRouter(resourceType);
  return readResourceViewCount.query({ id: resource.id });
});
watch(publication, async (newPublication) => {
  if (newPublication) await refreshViewCount();
});
</script>

<template>
  <div flex flex-col gap-4 ui-body>
    <UiFrame title="Essentials">
      <template #actions>
        <!-- The only way into the tags editor, in the card's header so it reads as the card's action rather than
             one more chip at the end of the tag row -->
        <UiButton :disabled="isPending" @click="isTagsEditorOpen = true">
          <UiIcon :meaning="UiIconMeaning.Edit" />
          Edit tags
        </UiButton>
      </template>
      <!-- Two label/value columns once there is room, as Azure's Essentials has them; tags always take a whole row
           since a resource can carry many. The blade mounts only over a resource already read, so a re-read keeps
           these pairs on screen rather than trading them for a skeleton -->
      <div gap-x-6 gap-y-2 grid items-center cols="[auto_1fr] md:[auto_1fr_auto_1fr]">
        <span text-muted>Type</span>
        <div flex gap-2 items-center>
          <span size-6 aria-hidden="true" :class="ResourceDefinitionMap[resource.resourceType].icon" />
          {{ ResourceDefinitionMap[resource.resourceType].title }}
        </div>
        <span text-muted>Created</span>
        <div><NuxtTime :="RESOURCE_DATE_TIME_ATTRIBUTES" :datetime="resource.createdAt" /></div>
        <span text-muted>Updated</span>
        <div><NuxtTime :datetime="resource.updatedAt" relative /></div>
        <template v-if="isPublishable || hasRestorePoint">
          <span text-muted>Status</span>
          <div flex flex-wrap gap-2 items-center>
            <template v-if="publication && isPublishable">
              <UiChip :token="UiToken.Success">Published</UiChip>
              <span text-muted>v{{ publication.publishVersion }}</span>
              <!-- The Azure-portal question this row exists to answer: is what I am looking at what the world
                   sees. A published resource whose draft has moved says so rather than leaving it to be worked
                   out from the two dates above. The publication records the `publishedContentVersion` it was published
                   from, so whether the draft has moved since is a comparison rather than a guess off two
                   timestamps — `updatedAt` moves for a rename and a tag edit too, and the publish itself writes
                   nothing to the resource row for it to be compared against -->
              <span v-if="resource.contentVersion > publication.publishedContentVersion" flex gap-1 items-center>
                <span text-warning flex><UiIcon :meaning="UiIconMeaning.Warning" /></span>
                Draft changes not published
              </span>
              <span v-else text-muted>Up to date</span>
            </template>
            <UiChip v-else-if="isPublishable" :token="UiToken.Muted">Draft</UiChip>
            <span v-if="hasRestorePoint" text-muted>Restore point available</span>
          </div>
        </template>
        <template v-if="publication && viewCount !== undefined">
          <span text-muted>Views</span>
          <div flex gap-2 items-center>
            <UiIcon :meaning="UiIconMeaning.Show" />
            {{ viewCount }}
          </div>
        </template>
        <template v-if="publicUrl">
          <span text-muted>Public link</span>
          <div flex flex-wrap gap-2 items-center>
            <NuxtLink :to="publicUrl" external text-info hover:underline target="_blank">{{ publicUrl }}</NuxtLink>
            <UiIconButton
              label="Copy link"
              :meaning="UiIconMeaning.Copy"
              :variant="UiButtonVariant.Quiet"
              @click="copyLinkToClipboard(publicUrl)"
            />
          </div>
        </template>
        <slot name="essentials" />
        <span text-muted md:col-start-1>Tags</span>
        <div flex flex-wrap gap-2 items-center md:col-span-3>
          <UiChip v-for="[tagName, tagValue] of tagRows" :key="tagName">
            {{ tagValue ? `${tagName}: ${tagValue}` : tagName }}
          </UiChip>
          <span v-if="tagRows.length === 0" text-muted>None</span>
        </div>
      </div>
    </UiFrame>
    <slot name="summary" />
    <ResourceRelatedResources :id="resource.id" />
    <ResourceTagsEditorDialog
      v-if="isTagsEditorOpen"
      v-model="isTagsEditorOpen"
      :tags="resource.tags"
      :update-tags="updateResourceTags"
    />
  </div>
</template>
