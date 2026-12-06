<script setup lang="ts">
import type { SurveyMultipleTextItem } from "vue-survey-engine-headless";

import { getSurveyListEditorOptions } from "#src/services/resource/survey/getSurveyListEditorOptions";
import { toSurveyMultipleTextItemFromText } from "#src/services/resource/survey/toSurveyMultipleTextItemFromText";
import { SurveyMultipleTextItemInputTypes, surveyMultipleTextItemSchema } from "vue-survey-engine-headless";

interface Props {
  // The list's name, drawn above its rows, such as "Items"
  label: string;
}
// An item is one input of the question, held under its name, which an answer is keyed by, so a name is unique within
// The list and each item's own settings are checked by its schema
const modelValue = defineModel<SurveyMultipleTextItem[]>({ required: true });
defineProps<Props>();
const editor = useSurveyListEditor(
  modelValue,
  getSurveyListEditorOptions(surveyMultipleTextItemSchema, "Item names must be unique", (item) => item.name),
);
const { addFromText, addText, updateItem } = editor;
const inputTypeItems = SurveyMultipleTextItemInputTypes.map((inputType) => ({ title: inputType, value: inputType }));
</script>

<template>
  <ResourceSurveyCreatorListEditor :editor :label noun="item">
    <template #default="{ error, index, row }">
      <ResourceSurveyCreatorNameTitleFields :error :item="row.item" @update="(patch) => updateItem(row.id, patch)" />
      <UiSelect
        :items="inputTypeItems"
        :label="`Input type of item ${index + 1}`"
        :model-value="row.item.inputType"
        @update:model-value="(inputType) => updateItem(row.id, { inputType })"
      />
      <UiCheckbox
        :label="`Required, item ${index + 1}`"
        :model-value="row.item.isRequired"
        is-label-visible
        @update:model-value="(isRequired) => updateItem(row.id, { isRequired })"
      />
    </template>
    <template #add>
      <ResourceSurveyCreatorAddRowForm
        v-model="addText"
        label="Add an item"
        placeholder="Item name"
        @add="addFromText(toSurveyMultipleTextItemFromText)"
      />
    </template>
  </ResourceSurveyCreatorListEditor>
</template>
