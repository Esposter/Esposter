<script setup lang="ts">
import type { GroupProps } from "#src/components/Clicker/Svg/GroupProps";

import { useClickerStore } from "#src/store/clicker/index";

// vize-disable-next-line script/define-props-destructuring -- limit: the whole props go to the icon it picks
const props = defineProps<GroupProps>();
const emit = defineEmits<{ click: [event: MouseEvent] }>();
const clickerStore = useClickerStore();
const { clickerItemProperties } = storeToRefs(clickerStore);
</script>

<template>
  <component :is="clickerItemProperties.iconComponent" :="props" @click="emit('click', $event)" />
</template>
