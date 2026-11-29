<script setup lang="ts">
import type { ResourceInResource } from "@esposter/db-schema";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiDialogPlacement } from "#src/models/ui/UiDialogPlacement";
import { UiDialogSize } from "#src/models/ui/UiDialogSize";
import { UserSettingsPageSection } from "#src/models/user/UserSettingsPageSection";
import { authClient } from "#src/services/auth/authClient";
import { requireAuthData } from "#src/services/auth/requireAuthData";
import { checkHasResourcesKey } from "#src/services/resource/checkHasResourcesKey";
import { getAssistantPrompt } from "#src/services/resource/getAssistantPrompt";
import { UiRules } from "#src/services/ui/UiRules";
import { RoutePath } from "@esposter/shared";

interface Props {
  resource: ResourceInResource;
}

const isOpen = defineModel<boolean>({ default: false });
const { resource } = defineProps<Props>();
const {
  apiKey: { list },
} = authClient;
// The keys the person holds, read once a dialog opens so the steps to make one show only when none holds the scope
const {
  data: apiKeysData,
  error,
  isPending,
  refresh,
} = useQuery(() => requireAuthData(list()), { isInlineError: true });
// The body draws its loading or error state until the read settles, so the steps and the prompt come only from a
// Settled read
const hasResourcesKey = computed(() => (apiKeysData.value ? checkHasResourcesKey(apiKeysData.value.apiKeys) : true));
const line = ref("");
const lineRules = [UiRules.required()];
const prompt = computed(() => getAssistantPrompt(resource, line.value));
</script>

<!-- Ask Claude composes the line for whichever agent the person already runs, which edits the resource with the
     person's own key, so the one step shown first is that key, and the prompt is offered once there is a line -->
<template>
  <UiDialog v-model="isOpen" :placement="UiDialogPlacement.Middle" :size="UiDialogSize.Medium" title="Ask Claude">
    <UiAsyncBody :error :is-pending="isPending ? true : undefined" @retry="refresh()">
      <template #loading>
        <UiSkeleton h-8 />
      </template>
      <ol v-if="!hasResourcesKey" pl-6 list-decimal flex flex-col gap-2>
        <li>
          Create an API key with the Resources scope for the agent to edit with, and keep it for its connection.
          <div mt-2>
            <UiButtonLink :to="{ hash: `#${UserSettingsPageSection.ApiKeys}`, path: RoutePath.UserSettings }">
              API keys
            </UiButtonLink>
          </div>
        </li>
      </ol>
      <template v-else>
        <UiForm>
          <UiTextField v-model="line" label="Ask Claude" :rules="lineRules" is-autofocus />
        </UiForm>
        <div v-if="line" py-1 pl-3 pr-1 flex gap-2 items-center ui-field>
          <code flex-1 break-all>{{ prompt }}</code>
          <UiCopyButton label="Copy prompt" :source="prompt" />
        </div>
      </template>
    </UiAsyncBody>
    <template v-if="hasResourcesKey" #footer>
      <UiButton :variant="UiButtonVariant.Quiet" @click="isOpen = false">Close</UiButton>
    </template>
  </UiDialog>
</template>
