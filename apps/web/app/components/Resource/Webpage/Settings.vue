<script setup lang="ts">
import { IMAGE_UPLOAD_MIME_TYPES } from "#shared/services/file/constants";
import { WEBPAGE_DESCRIPTION_MAX_LENGTH } from "#shared/services/resource/constants";
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { watchAutosave } from "#src/services/resource/autosave/watchAutosave";
import { createErrorAlert } from "#src/services/trpc/createErrorAlert";
import { useResourceStore } from "#src/store/resource/index";
import { useWebpageEditorStore } from "#src/store/webpageEditor/index";
import { ResourceType } from "@esposter/db-schema";
import { getResultAsync } from "@esposter/shared";

const webpageEditorStore = useWebpageEditorStore();
const { loadContent, saveWebpage } = webpageEditorStore;
const { webpageEditor } = storeToRefs(webpageEditorStore);
const resourceStore = useResourceStore();
const { currentResourceId } = storeToRefs(resourceStore);
const { captureOpeningCheck } = resourceStore;
const uploadFile = useUploadResourceFile(ResourceType.Webpage, () => currentResourceId.value);
const deleteFile = useDeleteResourceFile(ResourceType.Webpage);
const shareImageFiles = ref<File[]>([]);
// A picked image uploads at once and only its url is kept, so the file never waits in the form. A failed upload alerts
// And keeps the share image as it was
watch(shareImageFiles, async (files) => {
  const [file] = files;
  if (!file) return;
  shareImageFiles.value = [];
  // The picture is written to the webpage that was open when it was picked.
  // One that lands after another webpage opened is deleted from the webpage it was written to.
  // The page open now never shows it.
  const checkIsStillOpen = captureOpeningCheck();
  const resourceId = currentResourceId.value;
  const uploadResult = await getResultAsync(() => uploadFile(file));
  if (!checkIsStillOpen()) {
    uploadResult.match((imageUrl) => {
      deleteFile(resourceId, imageUrl);
    }, console.error);
    return;
  }

  uploadResult.match((imageUrl) => {
    webpageEditor.value.imageUrl = imageUrl;
  }, createErrorAlert);
});
// Autosave the share preview as it is edited, the same as the Sheet's Settings blade.
// The save writes the page builder's document too.
// So an unsaved edit of the page is never written over by the share preview's older tree.
watchAutosave(webpageEditor, () => saveWebpage(currentResourceId.value));
await loadContent();
</script>

<template>
  <div gap-4 grid items-start ui-body md:cols-2>
    <UiFrame title="Description">
      <p text-muted>The text under the page's title in a search result and in a shared link.</p>
      <UiTextField
        v-model="webpageEditor.description"
        :counter="WEBPAGE_DESCRIPTION_MAX_LENGTH"
        :maxlength="WEBPAGE_DESCRIPTION_MAX_LENGTH"
        is-label-hidden
        label="Description"
        :rows="3"
      />
    </UiFrame>
    <UiFrame title="Share image">
      <p text-muted>The image above the title and description in a shared link.</p>
      <NuxtImg
        v-if="webpageEditor.imageUrl"
        :src="webpageEditor.imageUrl"
        alt=""
        max-h-48
        max-w-full
        object-contain
        rd="[var(--ui-container-radius)]"
      />
      <UiFileField
        v-model="shareImageFiles"
        :accept="IMAGE_UPLOAD_MIME_TYPES.join(',')"
        :label="webpageEditor.imageUrl ? 'Replace share image' : 'Share image'"
      />
      <UiButton v-if="webpageEditor.imageUrl" :variant="UiButtonVariant.Quiet" @click="webpageEditor.imageUrl = ''">
        <UiIcon :meaning="UiIconMeaning.Remove" />
        Remove
      </UiButton>
    </UiFrame>
    <UiFrame title="Search">
      <p text-muted>Search engines list a published page unless this is off.</p>
      <UiSwitch v-model="webpageEditor.isIndexable" is-label-visible label="Show in search results" />
    </UiFrame>
    <p text-sm text-muted flex gap-2 items-center md:col-span-2>
      <UiIcon :meaning="UiIconMeaning.Info" />
      Changes save as you make them, and show in a shared link once the page is published again.
    </p>
  </div>
</template>
