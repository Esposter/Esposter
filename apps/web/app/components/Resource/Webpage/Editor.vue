<script setup lang="ts">
import { webpageKind } from "#src/services/pageBuilder/webpageKind";
import { watchAutosave } from "#src/services/resource/autosave/watchAutosave";
import { usePageBuilderDocumentStore } from "#src/store/pageBuilder/document";
import { useResourceStore } from "#src/store/resource/index";
import { useWebpageEditorStore } from "#src/store/webpageEditor/index";

const resourceStore = useResourceStore();
const { currentResourceId } = storeToRefs(resourceStore);
const webpageEditorStore = useWebpageEditorStore();
const { loadContent, saveWebpage } = webpageEditorStore;
const pageBuilderDocumentStore = usePageBuilderDocumentStore();
const { getDocument } = pageBuilderDocumentStore;
await loadContent();
watchAutosave(
  computed(() => getDocument(currentResourceId.value)),
  () => saveWebpage(currentResourceId.value),
);
</script>

<template>
  <PageBuilderEditor :kind="webpageKind" :resource-id="currentResourceId" />
</template>
