<script setup lang="ts">
const container = useTemplateRef("container");
useFluidSimulator(() => container.value ?? undefined);
</script>

<template>
  <div ref="container" size-full />
</template>
