<script setup lang="ts" generic="T extends string">
import type { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import type { UiMenuItem } from "#src/models/ui/UiMenuItem";

import { POPOVER_POSITION_AREA, POPOVER_POSITION_TRY } from "#src/services/ui/constants";
import { usePopover } from "@vuetify/v0";
import { mergeProps } from "vue";

interface Props {
  // The trigger's own text already reads the label, so no tooltip says it again: "Add filter"
  isLabelVisible?: true | undefined;
  items: UiMenuItem<T>[];
  // The menu's accessible name, and its trigger's, since a trigger may show no more than a mark
  label: string;
  positionArea?: string | undefined;
  variant?: UiButtonVariant | undefined;
}
// A trigger and the menu it opens are two elements, so what a call site passes goes to the trigger. The trigger opens
// The menu natively through its popover target, so a click on it while the menu is open closes it rather than
// Light-dismissing it and opening it again
// @TODO: https://github.com/ubugeeei-prod/vize/issues/14056 — `strictComponentAttrs` reads `$attrs` as forwarded when
// It is bound or spread, not when `mergeProps` takes it, so the trigger's leading `...$attrs` types the call site's
// Attributes as the button's. `mergeProps` writes every key it holds anyway. The spread and this @TODO go when the
// Hold on vize#14148 lifts (`renovate.json`), since the release the hold lifts to has this fix (pull request 14069)
defineOptions({ inheritAttrs: false });
defineSlots<{ default: () => VNode }>();
// Written from outside too, and read by whatever must hold still while the menu is open, such as a hover bar
const isOpenModel = defineModel<boolean>("isOpen", { default: false });
const { items, positionArea = POPOVER_POSITION_AREA } = defineProps<Props>();
const emit = defineEmits<{ select: [value: T, event: KeyboardEvent | MouseEvent] }>();
const trigger = useTemplateRef("trigger");
const content = useTemplateRef("content");
const triggerElement = computed(() => trigger.value?.element);
const popover = usePopover({ isOpen: isOpenModel, positionArea, positionTry: POPOVER_POSITION_TRY });
const { anchorStyles, attach, attachAnchor, contentAttrs, contentStyles, id, isOpen, open } = popover;
const { checkIsTabbable, choose, getItemId, onMenuKeydown, openAtEnd, rows } = useMenu(() => items, popover, {
  onSelect: (value, event) => {
    emit("select", value, event);
  },
  returnFocusTo: () => triggerElement.value ?? undefined,
});

attachAnchor(triggerElement);
attach(content);
</script>

<template>
  <UiTooltip #default="{ activatorProps }" :is-disabled="isOpen || isLabelVisible" :label>
    <UiButton
      ref="trigger"
      :="{ ...$attrs, ...mergeProps(activatorProps, $attrs) }"
      :aria-controls="id"
      :aria-expanded="isOpen"
      aria-haspopup="menu"
      :aria-label="label"
      :popovertarget="id"
      :style="{ anchorName: [anchorStyles.anchorName, activatorProps.style.anchorName].join(', ') }"
      :variant
      @keydown.down.prevent="open()"
      @keydown.up.prevent="openAtEnd()"
    >
      <slot />
    </UiButton>
  </UiTooltip>
  <div
    ref="content"
    :="contentAttrs"
    :aria-label="label"
    :style="contentStyles"
    role="menu"
    tabindex="-1"
    ui-popover
    @keydown="(event) => onMenuKeydown(event)"
  >
    <UiMenuItems :check-is-tabbable :get-item-id :items="rows" @select="(value, event) => choose(value, event)" />
  </div>
</template>
