<script setup lang="ts">
import { pluralize } from "@esposter/shared";

interface Props {
  // The keys of a LoRA file that fill no slot of the model
  keys: string[];
}

defineProps<Props>();
// Closed at first: a file can leave out dozens of keys, which open would push the prompt off the screen
const isOpen = ref(false);
</script>

<template>
  <UiCollapsible v-model="isOpen">
    <template #title>
      <span ui-lede text-muted>
        {{ keys.length }} {{ pluralize("key", keys.length) }} not applied, since the model has no slot for
        {{ keys.length === 1 ? "it" : "them" }}
      </span>
    </template>
    <ul ui-lede text-muted max-h-60 of-y-auto break-all>
      <li v-for="key of keys" :key>{{ key }}</li>
    </ul>
  </UiCollapsible>
</template>
