<script setup lang="ts">
import type { ResourceListItem } from "#shared/models/resource/ResourceListItem";
import type { Item } from "#src/models/shared/Item";

import { ResourceDefinitionMap } from "#shared/services/resource/ResourceDefinitionMap";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { getResourceLinkItems } from "#src/services/resource/getResourceLinkItems";
import { useFavoriteStore } from "#src/store/resource/favorite";
import { RoutePath } from "@esposter/shared";

interface Props {
  resource: ResourceListItem;
}

const { resource } = defineProps<Props>();
const favoriteStore = useFavoriteStore();
const { favoriteIds } = storeToRefs(favoriteStore);
const { toggleFavorite } = favoriteStore;
const { getContextMenuProps } = useContextMenu();
// What a glance at Home wants without opening the resource: it beside this page, its link, and whether it stays one of
// The favorites. Renaming and deleting are the workbench's, where the row is one of a list that can take them
const contextMenuProps = getContextMenuProps(resource.id, (): Item[] => [
  ...getResourceLinkItems(resource.id),
  {
    isGroupStart: true,
    meaning: UiIconMeaning.Favorite,
    onClick: () => toggleFavorite(resource),
    title: favoriteIds.value.has(resource.id) ? "Remove from favorites" : "Add to favorites",
  },
]);
</script>

<!-- The resource as a card: its type's mark beside its name, and what it is and when it was last touched under that -->
<template>
  <NuxtInvisibleLink :="contextMenuProps" :to="RoutePath.Resource(resource.id)" ui-card flex gap-3 min-w-0 items-center>
    <span :class="ResourceDefinitionMap[resource.resourceType].icon" aria-hidden="true" text-accent shrink-0 size-6 />
    <span flex flex-col min-w-0>
      <span truncate>{{ resource.name }}</span>
      <span text-sm text-muted truncate>
        {{ ResourceDefinitionMap[resource.resourceType].title }} ·
        <!-- Favorites are ordered by the resource's own recency, so only Recent has an open time to show -->
        <template v-if="resource.lastAccessedAt">
          opened <NuxtTime :datetime="resource.lastAccessedAt" relative />
        </template>
        <NuxtTime v-else :datetime="resource.updatedAt" relative />
      </span>
    </span>
  </NuxtInvisibleLink>
</template>
