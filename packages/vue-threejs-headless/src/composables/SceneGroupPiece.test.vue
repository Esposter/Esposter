<script setup lang="ts">
import type { ScenePieceEntry } from "#src/composables/ScenePieceEntry.test";
import type { Group } from "three/webgpu";

import { useSceneGroup } from "#src/composables/useSceneGroup";

interface Props {
  group: Group;
  pieces?: ScenePieceEntry[] | undefined;
}

const { group, pieces = [] } = defineProps<Props>();
useSceneGroup(group);
</script>

<template>
  <component :is="piece.component" v-for="piece in pieces" :key="piece.key" v-bind="piece.props" />
</template>
