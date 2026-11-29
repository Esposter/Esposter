<script setup lang="ts">
import { useSurveyCreatorCommands } from "#src/composables/survey/useSurveyCreatorCommands";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";

interface Props {
  // Where the element sits in the document, which the command takes
  pointer: string;
}

const { pointer } = defineProps<Props>();
const { removeNode } = useSurveyCreatorCommands();
const isDeleteOpen = ref(false);
</script>

<template>
  <UiIconButton label="Delete" :meaning="UiIconMeaning.Delete" @click="isDeleteOpen = true" />
  <UiConfirmDialog
    v-model="isDeleteOpen"
    confirm-label="Delete"
    :confirm="() => removeNode(pointer)"
    title="Delete element"
  >
    The element and everything in it will be removed.
  </UiConfirmDialog>
</template>
