<script setup lang="ts">
import type { Item } from "#src/models/shared/Item";
import type { SurveyPlaceableNode } from "vue-survey-engine-headless";

import { useSurveyCreatorCommands } from "#src/composables/survey/useSurveyCreatorCommands";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { checkIsSurveyAnsweringNode, SurveyNodeType, SurveyRatingType } from "vue-survey-engine-headless";

interface Props {
  // The selected element the bar acts on
  node: SurveyPlaceableNode;
  // Where the element sits in the document, which the commands take
  pointer: string;
}

const { node, pointer } = defineProps<Props>();
const { duplicateNode, updateNodeProps } = useSurveyCreatorCommands();
const rateTypeItems = computed<Item[]>(() =>
  Object.values(SurveyRatingType).map((rateType) => ({
    meaning: UiIconMeaning.Star,
    onClick: () => {
      updateNodeProps(pointer, { rateType });
    },
    title: `Rate ${rateType}`,
  })),
);
</script>

<template>
  <div
    role="toolbar"
    aria-label="Element actions"
    mb-1
    p-1
    b-border
    bg-background
    flex
    gap-1
    items-center
    bottom-full
    right-0
    absolute
    rd="[--ui-container-radius]"
  >
    <template v-if="checkIsSurveyAnsweringNode(node)">
      <UiButton
        :aria-pressed="node.props.isRequired"
        @click="updateNodeProps(pointer, { isRequired: !node.props.isRequired })"
      >
        Required
      </UiButton>
      <ResourceSurveyCreatorCanvasAdornerKindChange :node :pointer />
    </template>
    <UiOverflowMenu v-if="node.type === SurveyNodeType.Rating" :items="rateTypeItems" label="Rate type" />
    <UiIconButton label="Duplicate" :meaning="UiIconMeaning.Copy" @click="duplicateNode(pointer)" />
    <ResourceSurveyCreatorCanvasAdornerDelete :pointer />
  </div>
</template>
