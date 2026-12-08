<script setup lang="ts">
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { IMAGE_STUDIO_STEPS } from "#src/services/imageStudio/constants";

interface Props {
  // The step under way, counted from the first. The ones before it are done
  currentStep: number;
}

defineProps<Props>();
</script>

<template>
  <ol flex gap-2>
    <li
      v-for="(step, index) of IMAGE_STUDIO_STEPS"
      :key="step"
      :aria-current="index === currentStep ? 'step' : undefined"
      text-center
      flex
      flex-1
      flex-col
      gap-1
      items-center
    >
      <span
        :class="index <= currentStep ? 'bg-accent text-background' : 'bg-border text-muted'"
        flex
        size-8
        items-center
        justify-center
        ui-pill
      >
        <UiIcon v-if="index < currentStep" :meaning="UiIconMeaning.Success" />
        <template v-else>{{ index + 1 }}</template>
      </span>
      <span :class="{ 'text-muted': index !== currentStep }" text-sm>{{ step }}</span>
    </li>
  </ol>
</template>
