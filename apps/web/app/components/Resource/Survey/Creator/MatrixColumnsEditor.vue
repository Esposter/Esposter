<script setup lang="ts">
import type { SurveyMatrixColumn } from "vue-survey-engine-headless";

import { getSurveyListEditorOptions } from "#src/services/resource/survey/getSurveyListEditorOptions";
import { toSurveyMatrixColumnFromText } from "#src/services/resource/survey/toSurveyMatrixColumnFromText";
import { SurveyMatrixCellType, SurveyMatrixCellTypes, surveyMatrixColumnSchema } from "vue-survey-engine-headless";

interface Props {
  // The list's name, drawn above its rows, such as "Columns"
  label: string;
}
// A column is told apart by its name, since an answer is keyed by it, and each column's own settings are checked by its
// Schema. A column whose cell takes choices holds its list beneath it, drawn by the choice list editor
const modelValue = defineModel<SurveyMatrixColumn[]>({ required: true });
defineProps<Props>();
const editor = useSurveyListEditor(
  modelValue,
  getSurveyListEditorOptions(surveyMatrixColumnSchema, "Column names must be unique", (column) => column.name),
);
const { addFromText, addText, updateItem } = editor;
const cellTypeItems = SurveyMatrixCellTypes.map((cellType) => ({ title: cellType, value: cellType }));
const checkIsChoiceCellType = (cellType: SurveyMatrixCellType) =>
  cellType === SurveyMatrixCellType.Checkbox || cellType === SurveyMatrixCellType.Dropdown;
</script>

<template>
  <ResourceSurveyCreatorListEditor :editor :label noun="column">
    <template #default="{ error, index, row }">
      <ResourceSurveyCreatorNameTitleFields :error :item="row.item" @update="(patch) => updateItem(row.id, patch)" />
      <UiSelect
        :items="cellTypeItems"
        :label="`Cell type of column ${index + 1}`"
        :model-value="row.item.cellType"
        @update:model-value="(cellType) => updateItem(row.id, { cellType })"
      />
      <UiCheckbox
        :label="`Required, column ${index + 1}`"
        :model-value="row.item.isRequired"
        is-label-visible
        @update:model-value="(isRequired) => updateItem(row.id, { isRequired })"
      />
    </template>
    <template #below="{ row }">
      <ResourceSurveyCreatorChoiceListEditor
        v-if="checkIsChoiceCellType(row.item.cellType)"
        label="Choices"
        :model-value="row.item.choices"
        @update:model-value="(choices) => updateItem(row.id, { choices })"
      />
    </template>
    <template #add>
      <ResourceSurveyCreatorAddRowForm
        v-model="addText"
        label="Add a column"
        placeholder="Column title"
        @add="addFromText(toSurveyMatrixColumnFromText)"
      />
    </template>
  </ResourceSurveyCreatorListEditor>
</template>
