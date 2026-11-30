<script setup lang="ts">
import type { ResourceBlade } from "#src/models/resource/ResourceBlade";
import type { UiTabLink } from "#src/models/ui/UiTabLink";
import type { ResourceInResource } from "@esposter/db-schema";

import { getResourceBladeDefinitions } from "#src/services/resource/getResourceBladeDefinitions";
import { getResourceBladePath } from "#src/services/resource/getResourceBladePath";

interface Props {
  activeBlade: ResourceBlade;
  resource: ResourceInResource;
}

const { activeBlade, resource } = defineProps<Props>();
const items = computed<UiTabLink[]>(() =>
  getResourceBladeDefinitions(resource.resourceType).map(({ icon, slug, title }) => ({
    icon,
    isCurrent: activeBlade === slug,
    title,
    to: getResourceBladePath(resource.id, slug),
  })),
);
</script>

<!-- A resource's faces as tabs under its title: a handful of them, so a row costs no width the blade could use, and
     its line closes the page header -->
<template>
  <UiTabLinks :items label="Resource blades" />
</template>
