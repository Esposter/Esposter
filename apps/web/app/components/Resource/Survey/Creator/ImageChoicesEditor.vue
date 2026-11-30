<script setup lang="ts">
import { IMAGE_UPLOAD_MIME_TYPES } from "#shared/services/file/constants";
import { AwaitedReason } from "#src/models/shared/AwaitedReason";
import { getSurveyChoiceListEditorOptions } from "#src/services/resource/survey/getSurveyChoiceListEditorOptions";
import { useAlertStore } from "#src/store/alert";
import { v7 } from "uuid";
import { surveyImageChoiceSchema, SurveyNodeType } from "vue-survey-engine-headless";

interface Props {
  pointer: string;
}

const { pointer } = defineProps<Props>();
const { node, updateNodeProps, uploadPicked } = useSurveyPointerNode(() => pointer);
const alertStore = useAlertStore();
const { createAlert } = alertStore;
// The choices of the picker at the pointer, or none when the node there is not an image picker
const choices = computed(() => {
  const picker = node.value;
  return picker?.type === SurveyNodeType.ImagePicker ? picker.props.choices : [];
});
// The choices are written whole, so the list the document keeps is the order the editor shows. The list editor holds
// The rows as a draft, and writes a list only once every row is valid, so a value the list refuses stays as typed
const editor = useSurveyListEditor(
  computed({ get: () => choices.value, set: (nextChoices) => updateNodeProps({ choices: nextChoices }) }),
  getSurveyChoiceListEditorOptions(surveyImageChoiceSchema),
);
const { addItems, updateItem } = editor;
const { checkIsPending, executeMutation } = useMutation();
</script>

<template>
  <ResourceSurveyCreatorListEditor :editor label="Choices" noun="choice">
    <template #default="{ error, index, row }">
      <UiTextField
        :error
        :label="`Value of choice ${index + 1}`"
        :model-value="String(row.item.value)"
        @update:model-value="(value) => updateItem(row.id, { value })"
      />
      <UiTextField
        :label="`Text of choice ${index + 1}`"
        :model-value="row.item.text"
        @update:model-value="(text) => updateItem(row.id, { text })"
      />
    </template>
    <template #below="{ index, row }">
      <!--
        A picture lands on the row it was picked for. An edit that removed that row while the upload ran leaves nothing
        to write it to, so the picture is reported rather than dropped
      -->
      <UiFileField
        :accept="IMAGE_UPLOAD_MIME_TYPES.join(',')"
        :is-pending="checkIsPending(row.id)"
        :label="`Replace image of choice ${index + 1}`"
        :model-value="[]"
        @update:model-value="(files) =>
          executeMutation(
            () =>
              uploadPicked(files, (imageLink) => {
                if (!updateItem(row.id, { imageLink })) createAlert('The image could not be applied.', 'error');
              }),
            { awaitedBecause: AwaitedReason.ServerDecidedOutcome, key: row.id },
          )"
      />
    </template>
    <template #add>
      <!--
        A picked image adds a choice, since a choice cannot be saved without its picture. Its value is a fresh id, which
        keeps it unique among the choices, since a respondent's answer holds the value
      -->
      <UiFileField
        :accept="IMAGE_UPLOAD_MIME_TYPES.join(',')"
        :is-pending="checkIsPending('add')"
        label="Add a choice from an image"
        :model-value="[]"
        @update:model-value="(files) =>
          executeMutation(() => uploadPicked(files, (imageLink) => addItems([{ imageLink, text: '', value: v7() }])), {
            awaitedBecause: AwaitedReason.ServerDecidedOutcome,
            key: 'add',
          })"
      />
    </template>
  </ResourceSurveyCreatorListEditor>
</template>
