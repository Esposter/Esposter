<script setup lang="ts">
import type { SurveyEditDraft } from "#src/models/resource/survey/SurveyEditDraft";
import type { SurveyCalculatedValue } from "vue-survey-engine-headless";

import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import {
  SURVEY_CALCULATED_VALUE_EXPRESSION,
  SURVEY_CALCULATED_VALUE_NAME_REQUIRED_MESSAGE,
  SURVEY_REFUSED_MESSAGE,
} from "#src/services/resource/survey/constants";
import { getActiveSurveyEditDraft } from "#src/services/resource/survey/getActiveSurveyEditDraft";
import { getNewCalculatedValueName } from "#src/services/resource/survey/getNewCalculatedValueName";
import { getSurveyCalculatedValueIssue } from "#src/services/resource/survey/getSurveyCalculatedValueIssue";
import { getSurveyConditionAnswers } from "#src/services/resource/survey/getSurveyConditionAnswers";
import { getSurveyExpressionFault } from "#src/services/resource/survey/getSurveyExpressionFault";
import { useSurveyCreatorStore } from "#src/store/survey/creator";
import { checkIsBlankText } from "@esposter/shared";

const surveyCreatorStore = useSurveyCreatorStore();
const { document: surveyDocument } = storeToRefs(surveyCreatorStore);
const { updateRootProps } = useSurveyCreatorCommands();
const calculatedValues = computed(() => surveyDocument.value.root.props.calculatedValues);
// Drafts are held by the index of the value they were typed into.
// A removal clears them, since it shifts the indices.
const nameDrafts = reactive(new Map<number, SurveyEditDraft>());
const expressionDrafts = reactive(new Map<number, SurveyEditDraft>());
const getText = (drafts: Map<number, SurveyEditDraft>, index: number, savedText: string): string =>
  getActiveSurveyEditDraft(drafts.get(index), savedText)?.text ?? savedText;
const getFault = (drafts: Map<number, SurveyEditDraft>, index: number, savedText: string): string | undefined =>
  getActiveSurveyEditDraft(drafts.get(index), savedText)?.fault;
// Each value is copied into a plain object, so what is written holds no reactive proxy of the store's
const getValues = (): SurveyCalculatedValue[] =>
  calculatedValues.value.map((calculatedValue) => ({ ...calculatedValue }));
const withValue = (index: number, change: Partial<SurveyCalculatedValue>): SurveyCalculatedValue[] =>
  getValues().map((calculatedValue, valueIndex) =>
    valueIndex === index ? { ...calculatedValue, ...change } : calculatedValue,
  );
// A text the check refuses stays in its field as a draft beside its message, and the saved list is left as it was
const holdOrWrite = (
  drafts: Map<number, SurveyEditDraft>,
  index: number,
  savedText: string,
  text: string,
  fault: string | undefined,
  values: SurveyCalculatedValue[],
): void => {
  if (fault === undefined && updateRootProps({ calculatedValues: values })) {
    drafts.delete(index);
    return;
  }

  drafts.set(index, { base: savedText, fault: fault ?? SURVEY_REFUSED_MESSAGE, text });
};
// A removal is asked for first: the index it asks about is held until its confirm answers
const removingIndex = ref<number>();
const isRemoveOpen = ref(false);
</script>

<template>
  <div flex flex-col gap-6>
    <section v-for="(calculatedValue, index) of calculatedValues" :key="index" flex flex-col gap-3>
      <UiTextField
        :error="getFault(nameDrafts, index, calculatedValue.name)"
        label="Name"
        :model-value="getText(nameDrafts, index, calculatedValue.name)"
        @update:model-value="(newName) => {
          const savedName = calculatedValues[index]?.name ?? '';
          const values = withValue(index, { name: newName });
          const fault = checkIsBlankText(newName)
            ? SURVEY_CALCULATED_VALUE_NAME_REQUIRED_MESSAGE
            : getSurveyCalculatedValueIssue(surveyDocument, values, index);
          holdOrWrite(nameDrafts, index, savedName, newName, fault, values);
        }"
      />
      <UiTextField
        :error="getFault(expressionDrafts, index, calculatedValue.expression)"
        label="Expression"
        :model-value="getText(expressionDrafts, index, calculatedValue.expression)"
        @update:model-value="(newExpression) => {
          const savedExpression = calculatedValues[index]?.expression ?? '';
          const values = withValue(index, { expression: newExpression });
          holdOrWrite(expressionDrafts, index, savedExpression, newExpression, getSurveyExpressionFault(newExpression), values);
        }"
      />
      <div flex flex-wrap gap-2 items-center>
        <UiSwitch
          label="Include into result"
          :model-value="calculatedValue.includeIntoResult"
          is-label-visible
          @update:model-value="(newIncludeIntoResult) =>
            updateRootProps({ calculatedValues: withValue(index, { includeIntoResult: newIncludeIntoResult }) })"
        />
        <UiIconButton
          label="Remove calculated value"
          :meaning="UiIconMeaning.Remove"
          @click="() => {
            removingIndex = index;
            isRemoveOpen = true;
          }"
        />
      </div>
    </section>
    <UiButton
      @click="() => {
        const newName = getNewCalculatedValueName(getSurveyConditionAnswers(surveyDocument).map(({ name }) => name));
        updateRootProps({
          calculatedValues: [
            ...getValues(),
            { expression: SURVEY_CALCULATED_VALUE_EXPRESSION, includeIntoResult: false, name: newName },
          ],
        });
      }"
    >Add a calculated value</UiButton>
    <UiConfirmDialog
      v-model="isRemoveOpen"
      :confirm="() => {
        if (removingIndex !== undefined) {
          updateRootProps({ calculatedValues: getValues().toSpliced(removingIndex, 1) });
          nameDrafts.clear();
          expressionDrafts.clear();
        }
      }"
      confirm-label="Remove"
      title="Remove calculated value"
    >
      <p>Remove this calculated value from the survey?</p>
    </UiConfirmDialog>
  </div>
</template>
