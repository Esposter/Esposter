<script setup lang="ts">
import type { SurveyChoice } from "vue-survey-engine-headless";

import { useSurveyCreatorCommands } from "#src/composables/survey/useSurveyCreatorCommands";
import { useSurveyCreatorStore } from "#src/store/survey/creator";
import { checkIsBlankText } from "@esposter/shared";
import { getBlockNode } from "vue-block-editor-headless";
import { surveyNodeChildren } from "vue-survey-engine-headless";

interface Props {
  choices: SurveyChoice[];
  // The question whose choices these are, the node the surface writes their edits to
  pointer: string;
}

const { pointer } = defineProps<Props>();
const surveyCreatorStore = useSurveyCreatorStore();
const { document: surveyDocument } = storeToRefs(surveyCreatorStore);
const { updateNodeProps } = useSurveyCreatorCommands();
const { announcement, reorderByKey } = useReorder();
// A row added by Enter opens for typing as it is drawn, so its value is held until the row mounts
const addedValue = ref<SurveyChoice["value"]>();
// Each edit reads the choices the store holds.
// A commit can be followed by another write before the props catch up.
const readChoices = (): SurveyChoice[] => {
  const node = getBlockNode(surveyDocument.value, pointer, surveyNodeChildren);
  return node && "choices" in node.props ? node.props.choices : [];
};
const writeChoices = (nextChoices: SurveyChoice[]) => updateNodeProps(pointer, { choices: nextChoices });
// An emptied choice is removed on commit, unless it is the last one, which keeps the text it held
const updateText = (index: number, text: string) => {
  const currentChoices = readChoices();
  const choice = currentChoices.at(index);
  if (choice === undefined) return;
  if (checkIsBlankText(text)) {
    if (currentChoices.length > 1) writeChoices(currentChoices.toSpliced(index, 1));
    return;
  }
  writeChoices(currentChoices.toSpliced(index, 1, { ...choice, text }));
};
// A choice a row leaves with no text is removed as it is emptied.
// A blur that changes nothing reports no edit, so an added choice left empty would otherwise stay in the document.
const onChoiceFocusout = (index: number) => {
  if (checkIsBlankText(readChoices().at(index)?.text)) updateText(index, "");
};
// The smallest number no choice holds as its value, so a new choice is one an answer can name
const getNextValue = (currentChoices: SurveyChoice[]) => {
  const values = new Set(currentChoices.map(({ value }) => String(value)));
  let value = 1;
  while (values.has(String(value))) value += 1;
  return value;
};
// Enter in the last choice adds an empty one after it, which opens for typing
const submitChoice = async (index: number, text: string) => {
  const currentChoices = readChoices();
  if (checkIsBlankText(text) || index !== currentChoices.length - 1) return;

  const value = getNextValue(currentChoices);
  addedValue.value = value;
  writeChoices([...currentChoices, { text: "", value }]);
  // The row reads its opening only as it mounts, so the value is released once the row has mounted, and a choice
  // Restored later with the same value opens closed
  await nextTick();
  addedValue.value = undefined;
};
// Alt with the up or down arrow moves the choice one place, read out through the live region.
// The key stops at the choice, so the element does not move with it, and the focus goes back to the key's target once
// The choice is drawn in its new place.
const onChoiceKeydown = async (event: KeyboardEvent, index: number) => {
  if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;

  event.stopPropagation();
  const currentChoices = readChoices();
  const choice = currentChoices.at(index);
  if (choice === undefined) return;

  await reorderByKey(event, currentChoices, choice, writeChoices);
};
</script>

<template>
  <div>
    <ol pl-0 list-none flex flex-col gap-1>
      <li
        v-for="(choice, index) of choices"
        :key="String(choice.value)"
        flex
        gap-2
        items-center
        @keydown="(event: KeyboardEvent) => onChoiceKeydown(event, index)"
        @focusout="onChoiceFocusout(index)"
      >
        <span text-muted aria-hidden="true">{{ index + 1 }}.</span>
        <ResourceSurveyCreatorCanvasEditableText
          :model-value="choice.text"
          :label="`Choice ${index + 1}`"
          :is-initially-editing="choice.value === addedValue || undefined"
          @update:model-value="(text) => updateText(index, text)"
          @enter="(text) => submitChoice(index, text)"
        />
      </li>
    </ol>
    <div aria-live="polite" sr-only>{{ announcement }}</div>
  </div>
</template>
