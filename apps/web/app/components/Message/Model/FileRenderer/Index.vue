<script setup lang="ts">
import type { FileRendererComponentProps } from "#src/models/message/file/FileRendererComponentProps";

import { getLanguage } from "#src/services/codemirror/getLanguage";
import { CodeRenderer } from "#src/services/message/file/CodeRenderer";
import { DefaultRenderer } from "#src/services/message/file/DefaultRenderer";
import { TypeRendererMap } from "#src/services/message/file/TypeRendererMap";
import { getMimeCategory } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";

// oxlint-disable-next-line selector-ban/no-restricted-syntax -- limit: the whole props go to the renderer it picks
const props = defineProps<FileRendererComponentProps>();
const { file } = toRefs(props);
const language = computed(() => getLanguage(file.value.filename));
const renderer = computed<Component>(() => {
  if (language.value) return CodeRenderer;
  else if (file.value.mimetype in TypeRendererMap) return takeOne(TypeRendererMap, file.value.mimetype);
  else {
    // The category alone — an image or a video of any specific format renders the same way
    const category = getMimeCategory(file.value.mimetype);
    if (category in TypeRendererMap) return takeOne(TypeRendererMap, category);
    else return DefaultRenderer;
  }
});
</script>

<template>
  <component :is="renderer" :language :="props" />
</template>
