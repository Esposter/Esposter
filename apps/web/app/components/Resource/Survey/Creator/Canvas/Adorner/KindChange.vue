<script setup lang="ts">
import type { Item } from "#src/models/shared/Item";
import type { SurveyNodeType, SurveyPlaceableNode } from "vue-survey-engine-headless";

import { useSurveyCreatorCommands } from "#src/composables/survey/useSurveyCreatorCommands";
import { getSurveyKindChangeTypes } from "#src/services/resource/survey/getSurveyKindChangeTypes";
import { getSurveyKindItems } from "#src/services/resource/survey/getSurveyKindItems";
import { convertSurveyNodeKind } from "vue-survey-engine-headless";

interface Props {
  // The element whose kind the menu changes
  node: SurveyPlaceableNode;
  // Where the element sits in the document, which the commands take
  pointer: string;
}

const { node, pointer } = defineProps<Props>();
const { convertNodeKind } = useSurveyCreatorCommands();
const isKindChangeOpen = ref(false);
// The kind a change that drops content is waiting on the owner to confirm
const pendingKind = ref<SurveyNodeType>();
// A kind change that drops nothing applies at once, and one that drops content asks first
const chooseKind = (type: SurveyNodeType) => {
  const change = convertSurveyNodeKind(node, type);
  if (change === undefined) return;

  if (change.isContentDropped) {
    pendingKind.value = type;
    isKindChangeOpen.value = true;
  } else convertNodeKind(pointer, type);
};
const kindItems = computed<Item[]>(() => getSurveyKindItems(getSurveyKindChangeTypes(node), chooseKind));
</script>

<template>
  <UiOverflowMenu :items="kindItems" label="Change kind" />
  <UiConfirmDialog
    v-model="isKindChangeOpen"
    confirm-label="Change kind"
    :confirm="() => {
      if (pendingKind !== undefined) convertNodeKind(pointer, pendingKind);
    }"
    title="Change kind"
  >
    The new kind does not hold some of this question's settings, and they will be dropped.
  </UiConfirmDialog>
</template>
