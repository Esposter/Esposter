<script setup lang="ts">
import type { LinkedResource } from "#shared/models/resource/LinkedResource";

import { ResourceDefinitionMap } from "#shared/services/resource/ResourceDefinitionMap";
import { RoutePath } from "@esposter/shared";

interface Props {
  resources: LinkedResource[];
}

defineProps<Props>();
</script>

<!-- Each row goes to the resource it names, leading with its type's mark -->
<template>
  <ul flex flex-col>
    <li v-for="{ id, name, resourceType } of resources" :key="id">
      <NuxtLink ui-item :to="RoutePath.Resource(id)">
        <UiItemContent
          :description="ResourceDefinitionMap[resourceType].title"
          :icon="ResourceDefinitionMap[resourceType].icon"
          :title="name"
        />
      </NuxtLink>
    </li>
  </ul>
</template>
