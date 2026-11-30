<script setup lang="ts">
import type { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import type { CSSProperties } from "vue";

import { POPOVER_POSITION_AREA, POPOVER_POSITION_TRY } from "#src/services/ui/constants";
import { usePopover } from "@vuetify/v0";
import { mergeProps } from "vue";

interface Props {
  // An element already on the page the panel hangs off, opened through the model: the row of a list that was pressed,
  // So one panel serves every row. Only the trigger slot draws a trigger, so a panel whose row is not there yet draws
  // No empty one in its place
  anchor?: HTMLElement | undefined;
  // The trigger's own text or a label beside it already reads the label, so no tooltip says it again: a date field
  isLabelVisible?: true | undefined;
  // The panel's accessible name, and its trigger's, since a trigger may show no more than a mark
  label: string;
  positionArea?: string | undefined;
  variant?: UiButtonVariant | undefined;
  // The width the panel's content is held to, a rem length and never wider than four-fifths of the screen
  width?: string | undefined;
}
// A trigger and the panel it opens: a menu's shape for content that is not a list of actions, such as links grouped
// Under headings. What a call site passes goes to the trigger, which opens the panel natively through its popover
// Target, so a second click on it closes the panel rather than light-dismissing it and opening it again
// @TODO: https://github.com/ubugeeei-prod/vize/issues/14056 — `strictComponentAttrs` reads `$attrs` as forwarded when
// It is bound or spread, not when `mergeProps` takes it, so the trigger's leading `...$attrs` types the call site's
// Attributes as the button's. `mergeProps` writes every key it holds anyway. The spread and this note go when the
// Hold on vize#14148 lifts (`renovate.json`), since the release the hold lifts to has this fix (pull request 14069)
defineOptions({ inheritAttrs: false });
defineSlots<{
  default: (props: { close: () => void }) => VNode;
  footer?: (props: { close: () => void }) => VNode;
  trigger?: () => VNode;
}>();
// Written from outside too, so a shortcut elsewhere on the page can open the panel
const isOpenModel = defineModel<boolean>("isOpen", { default: false });
const { anchor, positionArea = POPOVER_POSITION_AREA, width } = defineProps<Props>();
// The padding of the panel's body sits outside the width asked for, so the content keeps exactly that width
const bodyStyles = computed<CSSProperties>(() =>
  width === undefined ? {} : { boxSizing: "content-box", width: `min(${width}, var(--ui-panel-max-width))` },
);
const trigger = useTemplateRef("trigger");
const content = useTemplateRef("content");
const triggerElement = computed(() => anchor ?? trigger.value?.element);
// The anchor the panel was last shown against
let shownAnchor = anchor;
// A press on another anchor light-dismisses the panel natively before its click moves it there, and the browser reports
// That dismissal as an event after the click: taken as the model closing, it would close the panel the click just
// Moved. A close that arrives once the anchor has changed is the old anchor's, so the panel is shown again at the new
const isOpenGuarded = computed({
  get: () => isOpenModel.value,
  set: (newIsOpen) => {
    const element = content.value;
    if (!newIsOpen && isOpenModel.value && anchor !== shownAnchor && element?.isConnected) {
      shownAnchor = anchor;
      if (!element.matches(":popover-open")) element.showPopover();
      return;
    }
    isOpenModel.value = newIsOpen;
  },
});
// A move made while the panel is still natively open, by the keyboard, has no dismissal on its way, so the close that
// Comes next is the new anchor's own and must be taken
watch(
  () => anchor,
  (newAnchor) => {
    if (content.value?.matches(":popover-open")) shownAnchor = newAnchor;
  },
);
const { anchorStyles, attach, attachAnchor, close, contentAttrs, contentStyles, id, isOpen } = usePopover({
  isOpen: isOpenGuarded,
  positionArea,
  positionTry: POPOVER_POSITION_TRY,
});
// Where focus goes back to on close: wherever it was when the panel opened, as the pattern has it, so a panel hung
// Off a field's frame returns to the text rather than the frame. The trigger stands in when focus was nowhere
let returnFocusElement: HTMLElement | undefined;
const closeToTrigger = () => {
  close();
  (returnFocusElement ?? triggerElement.value)?.focus();
};

attachAnchor(triggerElement);
attach(content);
// No template binds an outside element's style, so the name the panel positions against is set on it here, and taken
// Off again when the panel moves to another
watchImmediate(
  () => [anchor, anchorStyles.value.anchorName] as const,
  ([newAnchor, anchorName], _oldValue, onCleanup) => {
    if (!newAnchor || !anchorName) return;
    newAnchor.style.setProperty("anchor-name", anchorName);
    onCleanup(() => {
      newAnchor.style.removeProperty("anchor-name");
    });
  },
);

watch(isOpen, (newIsOpen) => {
  if (!newIsOpen) return;
  shownAnchor = anchor;
  const { activeElement } = window.document;
  returnFocusElement =
    activeElement instanceof HTMLElement && activeElement !== window.document.body ? activeElement : undefined;
});

defineExpose({ triggerElement });
</script>

<template>
  <UiTooltip v-if="$slots.trigger" #default="{ activatorProps }" :is-disabled="isOpen || isLabelVisible" :label>
    <UiButton
      ref="trigger"
      :="{ ...$attrs, ...mergeProps(activatorProps, $attrs) }"
      :aria-controls="id"
      :aria-expanded="isOpen"
      :aria-label="label"
      :popovertarget="id"
      :style="{ anchorName: [anchorStyles.anchorName, activatorProps.style.anchorName].join(', ') }"
      :variant
    >
      <slot name="trigger" />
    </UiButton>
  </UiTooltip>
  <div
    ref="content"
    :="contentAttrs"
    class="panel"
    :aria-label="label"
    role="dialog"
    :style="contentStyles"
    ui-popover
    ui-popover-motion
    @keydown.esc.prevent.stop="closeToTrigger()"
  >
    <div max-h="[70dvh]" p-3 ui-region-body ui-lifted :style="bodyStyles">
      <slot :close="closeToTrigger" />
    </div>
    <footer v-if="$slots.footer" ui-region-footer>
      <slot name="footer" :close="closeToTrigger" />
    </footer>
  </div>
</template>

<style scoped>
/* It steps out of what opened it and back in: down from a trigger by default, out of the dock's edge on the dock */
.panel {
  transform: var(--ui-popover-from);
}

.panel:popover-open {
  opacity: 1;
  transform: none;
  transition:
    opacity var(--ui-motion-medium),
    transform var(--ui-motion-medium),
    display var(--ui-motion-medium) allow-discrete,
    overlay var(--ui-motion-medium) allow-discrete;
}

@starting-style {
  .panel:popover-open {
    opacity: 0;
    transform: var(--ui-popover-from);
  }
}
</style>
