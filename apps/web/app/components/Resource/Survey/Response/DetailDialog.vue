<script setup lang="ts">
import type { DatasetColumn } from "#shared/models/dataset/DatasetColumn";
import type { SurveyResponseRecord } from "#shared/models/resource/survey/SurveyResponseRecord";

import { UiDialogPlacement } from "#src/models/ui/UiDialogPlacement";
import { UiDialogSize } from "#src/models/ui/UiDialogSize";
import { useSurveyResponseDialogStore } from "#src/store/resource/surveyResponseDialog";

interface Props {
  columns: DatasetColumn[];
  items: SurveyResponseRecord[];
}

const { items } = defineProps<Props>();
const surveyResponseDialogStore = useSurveyResponseDialogStore();
const { detailResponseId } = storeToRefs(surveyResponseDialogStore);
// One dialog for the whole table, driven by the target response id — never one dialog per row. The item is resolved
// Through the target too, so a response that leaves the page under the open dialog drops it instead of re-opening
// Over that response when a later read brings it back
const { isOpen, item } = useSingletonDialog(detailResponseId, () =>
  items.find(({ responseId }) => responseId === detailResponseId.value),
);
</script>

<template>
  <UiDialog
    v-if="item"
    v-model="isOpen"
    :placement="UiDialogPlacement.Middle"
    title="Response"
    :size="UiDialogSize.Large"
  >
    <!-- The dataset row rendered vertically — answers already arrive flattened, so there is no new read path -->
    <dl gap-x-6 gap-y-3 grid cols="[auto_1fr]">
      <template v-for="{ name } of columns" :key="name">
        <dt text-muted>{{ name }}</dt>
        <!-- oxlint-disable vue/no-restricted-syntax -- exception: a response cell as the survey saved it, shown as
          the answer it holds -->
        <dd v-if="item[name] === null || item[name] === ''" text-muted>—</dd>
        <!-- oxlint-enable vue/no-restricted-syntax -->
        <dd v-else>{{ item[name] }}</dd>
      </template>
    </dl>
  </UiDialog>
</template>
