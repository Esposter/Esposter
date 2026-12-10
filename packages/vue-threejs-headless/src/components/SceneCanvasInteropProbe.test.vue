<script setup lang="ts">
import { inject } from "vue";

interface Props {
  record: (value: string) => void;
}

const { record } = defineProps<Props>();
record(inject<string>("parentKey", "missing"));
</script>

<template></template>
