<script setup lang="ts">
import type { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import type { UiIconMeaning } from "#src/models/ui/UiIconMeaning";

import { mergeProps } from "vue";

interface Props {
  // Why the button is unavailable now. It is drawn disabled but stays focusable and hoverable, so its tooltip can say
  // The reason after its label; a click is still delivered, so the action it runs refuses it
  disabledReason?: string | undefined;
  isPending?: boolean | undefined;
  // Its accessible name and its tooltip at once, so an icon button is never left unnamed
  label: string;
  meaning: UiIconMeaning;
  // In Vuetify 0's hotkey syntax, drawn in the tooltip beside the label: the shortcut of the command the button runs
  shortcut?: string | undefined;
  variant?: UiButtonVariant | undefined;
}
// The tooltip renders no element of its own, so what a call site passes goes to the button
// @TODO: https://github.com/ubugeeei-prod/vize/issues/14056 — `strictComponentAttrs` reads `$attrs` as forwarded when
// It is bound or spread, not when `mergeProps` takes it, so the trigger's leading `...$attrs` types the call site's
// Attributes as the button's. `mergeProps` writes every key it holds anyway. The spread and this @TODO go when the
// Hold on vize#14148 lifts (`renovate.json`), since the release the hold lifts to has this fix (pull request 14069)
defineOptions({ inheritAttrs: false });
defineProps<Props>();
</script>

<!-- A pending button's spinner takes the icon's place, since the button is only as wide as one -->
<template>
  <UiTooltip :label>
    <template v-if="disabledReason || shortcut" #content>
      <span flex gap-2 items-center>
        <span>{{ label }}<template v-if="disabledReason">. {{ disabledReason }}</template></span>
        <UiShortcut v-if="shortcut" :shortcut />
      </span>
    </template>
    <template #default="{ activatorProps }">
      <UiButton
        :="{ ...$attrs, ...mergeProps(activatorProps, $attrs, disabledReason ? { 'aria-disabled': true } : {}) }"
        :aria-label="label"
        class="aria-disabled:op-disabled"
        :is-pending
        :variant
        px-0
      >
        <UiIcon v-if="!isPending" :meaning />
      </UiButton>
    </template>
  </UiTooltip>
</template>
