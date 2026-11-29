<script setup lang="ts">
import { useSurveyCreatorCommands } from "#src/composables/survey/useSurveyCreatorCommands";
import { getSurveyDropSlots } from "#src/services/resource/survey/getSurveyDropSlots";
import { SurveyNodeTypeIconMap } from "#src/services/resource/survey/SurveyNodeTypeIconMap";
import { useSurveyCreatorStore } from "#src/store/survey/creator";
import { SurveyNodeType, surveyNodeTypeDefinitionMap } from "vue-survey-engine-headless";

// The survey drawn as a respondent would see it, with no answers and nothing to type into.
// Each page is a heading over its elements.
// A page and every element is chosen by a click or Enter.
// The chosen one takes an accent line inside its edge.
const surveyCreatorStore = useSurveyCreatorStore();
const { document: surveyDocument } = storeToRefs(surveyCreatorStore);
const { draggedType, dragPoint, registerSlots } = useSurveyCreatorDrag();
const { insertNodeAt } = useSurveyCreatorCommands();
const canvas = useTemplateRef("canvas");
// A drag reads the boxes once, as it starts, from the rendered DOM.
// The canvas registers the measuring while it is mounted.
registerSlots(() => getSurveyDropSlots(canvas.value ?? undefined, surveyDocument.value));
</script>

<template>
  <div ref="canvas" p-3 flex flex-1 flex-col min-h-0 of-y-auto ui-body>
    <div max-w="[48rem]" mx-a flex flex-col gap-6 w-full>
      <ResourceSurveyCreatorCanvasPage
        v-for="(page, pageIndex) of surveyDocument.content"
        :key="page.props.id"
        :page
        :page-index="pageIndex"
      />
      <UiButton
        b-dashed
        w-full
        rd="[--ui-container-radius]"
        @click="insertNodeAt(SurveyNodeType.Page, '/content', surveyDocument.content.length)"
      >
        Add page
      </UiButton>
    </div>
    <UiDragGhost
      v-if="draggedType !== undefined"
      :icon="SurveyNodeTypeIconMap[draggedType]"
      :point="dragPoint"
      :title="surveyNodeTypeDefinitionMap[draggedType].label"
    />
  </div>
</template>
