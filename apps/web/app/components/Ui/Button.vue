<script setup lang="ts">
import type { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import type { ButtonHTMLAttributes } from "vue";

import { omitUndefined } from "@esposter/shared";
import { Button } from "@vuetify/v0";

interface Props {
  disabled?: boolean | undefined;
  // Takes focus as its dialog opens, which the browser's own autofocus does for it: a destructive confirmation's Cancel
  isAutofocus?: true | undefined;
  // A write it started is still out: pressing again would only send it twice, so it holds disabled with a spinner
  // Ahead of its content until the write settles
  isPending?: boolean | undefined;
  // The native button's own, which the primitive sets to button when none is named, so a form's submit names submit
  type?: ButtonHTMLAttributes["type"];
  variant?: UiButtonVariant | undefined;
}
// The button is ours to render rather than the primitive's, which lays its own attributes over the ones passed to it:
// A submit button's type and a toggle's pressed state are the call site's to set
defineOptions({ inheritAttrs: false });
defineSlots<{ default: () => VNode }>();
defineProps<Props>();
// The primitive renders nothing of its own, so the component's root is not the button: what anchors a popover or
// Takes focus back reads the element here
const element = useTemplateRef("element");

defineExpose({ element });
</script>

<template>
  <Button.Root #default="{ attrs }" :disabled="disabled || isPending" renderless>
    <!-- oxlint-disable a11y/no-autofocus -- runtime: the library's control renders autofocus, as call sites request -->
    <!-- oxlint-disable vue/no-restricted-syntax -- runtime: the library's control renders autofocus, as call sites
         request -->
    <button
      ref="element"
      :="omitUndefined({ ...attrs, ...$attrs })"
      :aria-busy="isPending || undefined"
      :autofocus="isAutofocus || undefined"
      :data-variant="variant"
      :type="type ?? attrs.type"
      ui-button
    >
      <UiSpinner v-if="isPending" />
      <slot />
    </button>
    <!-- oxlint-enable a11y/no-autofocus -->
    <!-- oxlint-enable vue/no-restricted-syntax -->
  </Button.Root>
</template>
