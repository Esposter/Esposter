<script setup lang="ts">
interface Props {
  run: () => void;
}

// A renderless piece: its setup runs the composable under test, and its template renders nothing
const { run } = defineProps<Props>();
run();
</script>

<template></template>
