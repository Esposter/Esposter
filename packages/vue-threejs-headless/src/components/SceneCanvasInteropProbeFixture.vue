<script setup lang="ts">
import type { InjectionKey } from "vue";

// oxlint-disable-next-line no-restricted-imports -- exception: the probe reads a provide from the host above it
import { inject } from "vue";

interface Props {
  parentKey: InjectionKey<string>;
  record: (value: string) => void;
}

const { parentKey, record } = defineProps<Props>();
record(inject(parentKey, "missing"));
</script>

<template></template>
