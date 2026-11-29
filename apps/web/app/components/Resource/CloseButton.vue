<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { useNavigationTrailStore } from "#src/store/navigationTrail";

const navigationTrailStore = useNavigationTrailStore();
const { closeTo } = storeToRefs(navigationTrailStore);
</script>

<!-- The ✕ every resource-area page closes by, peeling back to the page the visitor came through -->
<template>
  <UiTooltip #default="{ activatorProps }" label="Close">
    <UiButtonLink :="activatorProps" px-0 aria-label="Close" :to="closeTo" :variant="UiButtonVariant.Quiet">
      <UiIcon :meaning="UiIconMeaning.Close" />
    </UiButtonLink>
  </UiTooltip>
</template>
