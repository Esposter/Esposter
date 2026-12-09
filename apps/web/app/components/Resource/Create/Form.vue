<script setup lang="ts">
import type { SheetResource } from "#shared/models/resource/sheet/SheetResource";
import type { CreatableResourceType } from "#src/services/resource/CreatableResourceType";

import { ResourceBladeSlug } from "#src/models/resource/ResourceBladeSlug";
import { AwaitedReason } from "#src/models/shared/AwaitedReason";
import { MutationStatus } from "#src/models/shared/MutationStatus";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { getResourceBladePath } from "#src/services/resource/getResourceBladePath";
import { UiRules } from "#src/services/ui/UiRules";
import { useNotificationStore } from "#src/store/notification";
import { RESOURCE_NAME_MAX_LENGTH, ResourceType } from "@esposter/db-schema";
import { RoutePath } from "@esposter/shared";

interface Props {
  type: CreatableResourceType;
}

const { type } = defineProps<Props>();
const { $trpc } = useNuxtApp();
// Creation goes through the same type-to-router dispatch every other resource action does, so a new creatable type is a
// Router and a gallery entry rather than a third place listing every type
const getResourceRouter = useResourceRouter();
// Pending until the create has landed, its first save with it and the navigation after, which is the whole of
// A submit
const { executeMutation, isPending: isSubmitting } = useMutation();
const { executeMutation: executeSaveMutation } = useMutation();
const notificationStore = useNotificationStore();
const { createErrorNotification } = notificationStore;
const name = ref("");
const isValid = ref(true);
// Only Sheet has a file to start from today; every other type creates name-only
const sheetResource = ref<SheetResource>();
const fileError = ref("");
// Submitting mid-parse would create an empty sheet and silently discard the import, so parsing blocks Create
const isFileParsing = ref(false);
const nameRules = [UiRules.required(), UiRules.maxLength(RESOURCE_NAME_MAX_LENGTH)];
const isDisabled = computed(() => !name.value || !isValid.value || Boolean(fileError.value) || isFileParsing.value);
// The create call writes no blob, so the parsed rows land through the same first save the Data blade would do.
// A failed save still leaves a valid empty sheet, so the user keeps the resource and is told what is missing
const submit = async () => {
  // Enter submits a form the button refuses — the button's disabled state only guards clicks
  if (isDisabled.value) return;

  await executeMutation(() => getResourceRouter(type).createResource.mutate({ name: name.value }), {
    // The page navigates to the id the server mints, so the create is awaited for it
    awaitedBecause: AwaitedReason.ServerIssuedValue,
    // Exclusive, so Enter re-firing the form while the first create is in flight is dropped rather than creating
    // A duplicate resource
    isExclusive: true,
    key: "createResource",
    onError: createErrorNotification,
    onSuccess: async (resource) => {
      const sheetResourceValue = sheetResource.value;
      if (!sheetResourceValue) {
        await navigateTo(RoutePath.Resource(resource.id));
        return;
      }
      // Which blade the reader lands on depends on whether the server kept the import, so the save is awaited for it
      const saveOutcome = await executeSaveMutation(
        () =>
          $trpc.sheet.saveResourceContent.mutate({
            content: sheetResourceValue,
            contentVersion: resource.contentVersion,
            id: resource.id,
          }),
        { awaitedBecause: AwaitedReason.ServerDecidedOutcome, key: resource.id, onError: createErrorNotification },
      );
      // They came to see their rows, so a successful import lands on the Data blade rather than Overview
      await navigateTo(
        saveOutcome.status === MutationStatus.Succeeded
          ? getResourceBladePath(resource.id, ResourceBladeSlug.Data)
          : RoutePath.Resource(resource.id),
      );
    },
  });
};
</script>

<!-- The form is the page's content, so it sits on the page across its width rather than in a card of its own -->
<template>
  <div p-4 ui-body>
    <UiForm v-model:is-valid="isValid" flex flex-col gap-4 @submit="submit()">
      <UiTextField v-model="name" :counter="RESOURCE_NAME_MAX_LENGTH" is-autofocus label="Name" :rules="nameRules" />
      <ResourceCreateSheetFile
        v-if="type === ResourceType.Sheet"
        v-model="sheetResource"
        v-model:error="fileError"
        v-model:is-parsing="isFileParsing"
        @parse="name ||= $event"
      />
      <div flex gap-2 justify-end>
        <UiButtonLink :to="RoutePath.ResourceExplorerCreate" :variant="UiButtonVariant.Quiet">Cancel</UiButtonLink>
        <UiButton :disabled="isDisabled" :is-pending="isSubmitting" type="submit" :variant="UiButtonVariant.Accent">
          Create
        </UiButton>
      </div>
    </UiForm>
  </div>
</template>
