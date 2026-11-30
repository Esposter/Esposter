<script setup lang="ts">
import type { FileAssetsResourceType } from "#shared/models/resource/FileAssetsResourceType";

import { IMAGE_UPLOAD_MIME_TYPES } from "#shared/services/file/constants";
import { WEBPAGE_VIDEO_MIME_TYPES } from "#shared/services/pageBuilder/constants";
import { AwaitedReason } from "#src/models/shared/AwaitedReason";
import { createErrorAlert } from "#src/services/trpc/createErrorAlert";
import { useAlertStore } from "#src/store/alert";
import { usePageBuilderCanvasStore } from "#src/store/pageBuilder/canvas";
import { MimeCategory } from "@esposter/db-schema";
import { MAX_FILE_REQUEST_SIZE, MEBIBYTE } from "@esposter/shared";

interface Props {
  // The kind of file the field takes: an image or a video
  category: MimeCategory;
  resourceId: string;
  // The resource whose own files the upload is stored among and the picker lists
  type: FileAssetsResourceType;
}
const { category, resourceId, type } = defineProps<Props>();
// The picked file's address goes to the node that was selected when the file was picked, since an upload can land after
// The selection has moved on. A file the field does not take, or one over the upload limit, is refused before it is
// Sent
const emit = defineEmits<{ update: [src: string, nodeId: string] }>();
const acceptedMimetypes = category === MimeCategory.Video ? WEBPAGE_VIDEO_MIME_TYPES : IMAGE_UPLOAD_MIME_TYPES;
const pageBuilderCanvasStore = usePageBuilderCanvasStore();
const { getSelectedNodeId } = pageBuilderCanvasStore;
const alertStore = useAlertStore();
const { createAlert } = alertStore;
const uploadFile = useUploadResourceFile(type, () => resourceId);
const { checkIsPending, executeMutation } = useMutation();
</script>

<template>
  <div flex flex-col gap-2>
    <UiFileField
      :accept="acceptedMimetypes.join(',')"
      :is-pending="checkIsPending('upload')"
      :label="`Upload ${category.toLowerCase()}`"
      :model-value="[]"
      @update:model-value="async (files) => {
        const [file] = files;
        if (!file) return;
        if (!acceptedMimetypes.includes(file.type)) {
          createAlert(`Choose a file of one of these types: ${acceptedMimetypes.join(', ')}`, 'error');
          return;
        }
        if (file.size > MAX_FILE_REQUEST_SIZE) {
          createAlert(`Files over ${MAX_FILE_REQUEST_SIZE / MEBIBYTE} MB cannot be uploaded`, 'error');
          return;
        }

        const pickedNodeId = getSelectedNodeId(resourceId);
        await executeMutation(() => uploadFile(file), {
          awaitedBecause: AwaitedReason.ServerDecidedOutcome,
          key: 'upload',
          onError: createErrorAlert,
          onSuccess: (src) => emit('update', src, pickedNodeId),
        });
      }"
    />
    <PageBuilderFilePicker
      :category
      :resource-id
      :type
      @update="(src) => emit('update', src, getSelectedNodeId(resourceId))"
    />
  </div>
</template>
