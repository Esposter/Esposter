<script setup lang="ts">
import type { SurveyPageNode } from "vue-survey-engine-headless";

import { useSurveyCreatorCommands } from "#src/composables/survey/useSurveyCreatorCommands";
import { SURVEY_ANSWERING_PALETTE_TYPES } from "#src/services/resource/survey/constants";
import { getSurveyKindItems } from "#src/services/resource/survey/getSurveyKindItems";
import { useSurveyCreatorStore } from "#src/store/survey/creator";
import { checkIsBlankText } from "@esposter/shared";
import { getSlotPointer } from "vue-block-editor-headless";
import { SurveyNodeType } from "vue-survey-engine-headless";

interface Props {
  // The page drawn here, which holds its title, its description and its elements
  page: SurveyPageNode;
  // Where the page sits in the survey's content, which its pointer and its slot follow
  pageIndex: number;
}

const { pageIndex } = defineProps<Props>();
const surveyCreatorStore = useSurveyCreatorStore();
const { selectedPointer } = storeToRefs(surveyCreatorStore);
const { getSelectionBindings } = useSurveyCanvasSelection();
const { insertNodeAt, updateNodeProps } = useSurveyCreatorCommands();
const getPagePointer = () => `/content/${pageIndex}`;
// The package's pointer is typed by the node it is given, so the page's node names the slot the pointer is built for
const getChildrenPointer = () => getSlotPointer<SurveyPageNode>(getPagePointer(), "children");
// The ellipsis beside a page's add control offers the kinds a question can be added as, each inserted at the end of
// That page
const getKindItems = (childrenCount: number) =>
  getSurveyKindItems(SURVEY_ANSWERING_PALETTE_TYPES, (type) => {
    insertNodeAt(type, getChildrenPointer(), childrenCount);
  });
</script>

<template>
  <section
    :="getSelectionBindings(getPagePointer())"
    :data-survey-slot="getChildrenPointer()"
    ui-ring-outside
    rd="[--ui-container-radius]"
    flex
    flex-col
    gap-3
    tabindex="0"
  >
    <template v-if="selectedPointer === getPagePointer()">
      <ResourceSurveyCreatorCanvasEditableText
        :model-value="page.props.title"
        label="Page title"
        @update:model-value="(title) => updateNodeProps(getPagePointer(), { title })"
      />
      <ResourceSurveyCreatorCanvasEditableText
        :model-value="page.props.description"
        label="Page description"
        @update:model-value="(description) => updateNodeProps(getPagePointer(), { description })"
      />
    </template>
    <h2 v-else ui-title>{{ checkIsBlankText(page.props.title) ? `Page ${pageIndex + 1}` : page.props.title }}</h2>
    <ResourceSurveyCreatorCanvasSlot :children="page.props.children" :slot-pointer="getChildrenPointer()" />
    <div flex gap-1 items-center>
      <UiButton @click="insertNodeAt(SurveyNodeType.Text, getChildrenPointer(), page.props.children.length)">
        Add question
      </UiButton>
      <UiOverflowMenu :items="getKindItems(page.props.children.length)" label="Other kinds of question" />
    </div>
  </section>
</template>
