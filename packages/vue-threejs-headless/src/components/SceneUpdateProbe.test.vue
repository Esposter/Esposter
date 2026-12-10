<script setup lang="ts">
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { onUpdated } from "vue";

interface Props {
  record: () => void;
}

const { record } = defineProps<Props>();
onUpdated(() => {
  record();
});
</script>

<template>
  <ScenePerspectiveCamera />
</template>
