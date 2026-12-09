<script setup lang="ts">
import type { ImageElement } from "vue-block-editor-headless";

import { getResourceAssetUrl } from "#shared/services/resource/getResourceAssetUrl";
import { useResourceStore } from "#src/store/resource/index";
import { getResourceFileBlobName } from "@esposter/db-schema";

interface Props {
  image: ImageElement;
}

const { image } = defineProps<Props>();
const resourceStore = useResourceStore();
const { currentResourceId } = storeToRefs(resourceStore);
const href = computed(() => getResourceAssetUrl(getResourceFileBlobName(currentResourceId.value, image.fileId)));
// The image is named to assistive technology by its alt text, and is left unnamed while it holds none
const nameAttributes = computed(() => (image.altText ? { "aria-label": image.altText } : {}));
</script>

<template>
  <!-- oxlint-disable a11y/role-img-has-name -- limit: the name is the nameAttributes spread, which the rule cannot read -->
  <image
    :x="image.x"
    :y="image.y"
    :width="image.width"
    :height="image.height"
    :href
    preserveAspectRatio="xMidYMid meet"
    role="img"
    :="nameAttributes"
  />
  <!-- oxlint-enable a11y/role-img-has-name -->
</template>
