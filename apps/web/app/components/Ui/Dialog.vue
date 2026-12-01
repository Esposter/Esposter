<script setup lang="ts">
import type { UiDialogSize } from "#src/models/ui/UiDialogSize";
import type { HTMLAttributes } from "vue";

import { UiDialogPlacement } from "#src/models/ui/UiDialogPlacement";
import { UI_DIALOG_INJECTION_KEY } from "#src/services/ui/constants";
import { UiDialogFrameClassMap } from "#src/services/ui/UiDialogFrameClassMap";
import { UiDialogPlacementClassMap } from "#src/services/ui/UiDialogPlacementClassMap";
import { UiDialogSizeClassMap } from "#src/services/ui/UiDialogSizeClassMap";
import { Dialog } from "@vuetify/v0";

interface Props {
  // A body that is one full-bleed child, such as a listbox, drops the body's padding and keeps its scroll
  isBodyBare?: true | undefined;
  // A decision about one thing, a confirmation, keeps its size: every other dialog standing in the page can be taken
  // Over The whole page and back by a button beside its close, so whatever it holds can have all the room the reader
  // Gives it
  isSizeFixed?: true | undefined;
  // Stands at a fixed height in the page rather than only being capped by it, so a two-pane body divides a height and
  // Each pane scrolls on its own. A drawer and the full screen already stand at their edge's height, so they ignore it
  isTall?: true | undefined;
  // Drawn in a title bar with a close button beside it, or, where the content says what it is on its own, only the
  // Dialog's accessible name
  isTitleHidden?: true | undefined;
  // What kind of thing the title names, drawn small above it: an editor's "Todo" over the todo's name
  overline?: string | undefined;
  placement?: UiDialogPlacement | undefined;
  role?: HTMLAttributes["role"] | undefined;
  // How wide it stands, for a placement that stands in the page; a drawer and the full screen keep their own width
  size?: UiDialogSize | undefined;
  title: string;
}
// A modal in the browser's top layer, so everything outside it is inert while it is open. Only for content that is
// The library's alone: a menu, select or tooltip that portals itself to the body would render outside it, underneath
// And inert. What a call site passes goes to the dialog element, which it sizes
defineOptions({ inheritAttrs: false });
// The content's own commands stand in the title bar before the dialog's, as an editor's save and delete do. The default
// Slot is the body, which scrolls inside the frame; the footer slot is the row drawn under it, which never does
defineSlots<{
  actions?: () => VNode;
  default?: (props: { formId: string }) => VNode;
  footer?: (props: { formId: string }) => VNode;
}>();
const isOpen = defineModel<boolean>({ default: false });
const isExpanded = defineModel<boolean>("isExpanded", { default: false });
const { isSizeFixed, isTall, placement = UiDialogPlacement.High, size } = defineProps<Props>();
// The body and the footer both take this id, so a footer's submit names the form the body holds
const formId = useId();
// A dialog standing in the page rather than at an edge: only it has a page to take, and only it keeps the size a call
// Site gives it
const isStandingInPage = (value: UiDialogPlacement) =>
  value === UiDialogPlacement.High || value === UiDialogPlacement.Middle;
// A drawer and the full screen already stand at their edges, so only a dialog standing in the page has a page to take
const isExpandable = computed(() => !isSizeFixed && isStandingInPage(placement));
const displayPlacement = computed(() =>
  isExpandable.value && isExpanded.value ? UiDialogPlacement.FullScreen : placement,
);
// The dialog is its subtree's context, which its commands read wherever a body draws them
/* oxlint-disable-next-line no-restricted-globals -- exception: the dialog's context is the subtree's, read by its
   commands */
provide(UI_DIALOG_INJECTION_KEY, { isExpandable, isExpanded, isOpen });
// A tall frame takes its placement's fixed height, and otherwise keeps the height its placement gives it
const frameClass = computed(() => {
  const { height, tallHeight } = UiDialogFrameClassMap[displayPlacement.value];
  return isTall ? tallHeight : height;
});
const sizeClass = computed(() =>
  size && isStandingInPage(displayPlacement.value) ? UiDialogSizeClassMap[size] : undefined,
);
const frame = useTemplateRef("frame");
// Opening moves focus into the dialog, and the browser gives it to the first control when nothing asks for it — the
// Close button. The dialog takes it itself instead, so nothing reads as chosen until the reader moves, and a control
// That asks with autofocus, such as a composer, still gets it
watchImmediate(isOpen, async (newIsOpen) => {
  if (!newIsOpen) return;
  await nextTick();
  const dialog = frame.value?.parentElement;
  if (dialog && !dialog.querySelector("[autofocus]")) dialog.focus();
});
</script>

<template>
  <Dialog.Root v-model="isOpen">
    <!-- Escape asks rather than closes: the browser's own close is held back and the model decides, so a caller that
      Refuses the close — an editor with unsaved changes asking first — keeps the dialog open and in step with it -->
    <Dialog.Content
      class="ui-dialog"
      :class="[UiDialogPlacementClassMap[displayPlacement], sizeClass]"
      :data-placement="displayPlacement"
      :role
      tabindex="-1"
      text-inherit
      p-0
      b-none
      bg-transparent
      of-visible
      :="$attrs"
      @cancel.prevent
    >
      <section ref="frame" :class="frameClass" flex flex-col ui-lifted>
        <Dialog.Title v-if="isTitleHidden" sr-only>{{ title }}</Dialog.Title>
        <header v-else px-3 py-2 flex gap-2 ui-bar items-center>
          <hgroup flex-1 min-w-0>
            <p v-if="overline" text-sm text-muted>{{ overline }}</p>
            <Dialog.Title text-heading-color truncate>{{ title }}</Dialog.Title>
          </hgroup>
          <div flex gap-1 items-center>
            <template v-if="$slots.actions">
              <slot name="actions" />
              <!-- The content's own commands, then the dialog's -->
              <div aria-hidden="true" mx-1 bg-border h-6 w="[var(--ui-border-width)]" />
            </template>
            <UiDialogCommands />
          </div>
        </header>
        <div v-if="$slots.default" ui-region-body :class="isBodyBare ? undefined : 'p-3'">
          <slot :form-id />
        </div>
        <footer v-if="$slots.footer" ui-region-footer>
          <slot name="footer" :form-id />
        </footer>
      </section>
    </Dialog.Content>
  </Dialog.Root>
</template>

<style scoped>
/* The dialog holds focus only until the reader moves it, so it draws no ring of its own */
.ui-dialog:focus-visible {
  outline: none;
}

/* Over the whole page a dialog takes the page's width, whatever width its call site gives it for the other placements.
   It is written here rather than as utilities because a call site's width is a utility too, and only this rule's
   Placement attribute outranks it */
.ui-dialog[data-placement="FullScreen"] {
  max-width: none;
  width: 100%;
}
</style>
