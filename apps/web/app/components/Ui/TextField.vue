<script setup lang="ts">
import type { UiRule } from "#src/models/ui/UiRule";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { UiTextFieldType } from "#src/models/ui/UiTextFieldType";
import { TEXT_FIELD_TYPE_AUTOCOMPLETE_MAP } from "#src/services/ui/constants";
import { omitUndefined } from "@esposter/shared";
import { Input } from "@vuetify/v0";

interface Props {
  // The most characters it takes, counted under it as the reader types
  counter?: number | undefined;
  // A message the form around the field found rather than one of its own rules, such as a schema's issue at the
  // Field's path, which marks it invalid and shows under it as a failing rule does
  error?: string | undefined;
  // A line under the field saying how to fill it, which describes it to assistive technology and gives way to an error
  hint?: string | undefined;
  // Takes focus as it appears: the browser's own autofocus when a dialog opens onto it, and `useAutofocus` when it
  // Mounts into a page, which leaves a reader who is typing elsewhere alone
  isAutofocus?: true | undefined;
  // Drawn without a field of its own, for a surface around it that is the field: its text sits borderless inside that
  // Surface, and the text grows with what is typed up to a small cap, then scrolls. The surface must be a `ui-field`:
  // Its active fill on focus-within is the focus indicator here, since the text draws no ring of its own
  isBorderless?: true | undefined;
  // Shown at the disabled opacity and never focused or typed in, as a native disabled control is
  isDisabled?: true | undefined;
  // Marks the field invalid with no message of its own, where a message the field's group shows stands for it
  isInvalid?: true | undefined;
  // Named for assistive technology alone, where what surrounds the field already says what it is for: a column's
  // Filter under the column's name, a cell being edited in its row
  isLabelHidden?: true | undefined;
  // Marks the label with the required mark, which speech announces as required once
  isRequired?: true | undefined;
  label: string;
  // The most characters it lets in, where the control stops the typing and counts it under the field as `counter` does
  maxlength?: number | undefined;
  // A hint inside a field whose label is hidden, never a label of its own: "Filter", "Minimum"
  placeholder?: string | undefined;
  // Lines of a field that takes several, which the reader can drag taller; a field of one line without it
  rows?: number | undefined;
  // Checked as the reader types, each a message or true; a form around the field counts its result
  rules?: UiRule[] | undefined;
  type?: UiTextFieldType | undefined;
}
// A control beside the input rides in its row, so it lines up with the input box, and the message under the field grows
// Below the input without moving it. A control beside a field in the caller's own row would be bottom-aligned to a
// Field whose message line comes and goes, and drift with it
// A control inside the field's box rides at its end, as `trailingInner`, and the text stops short of it
defineSlots<{ trailing?: () => VNode; trailingInner?: () => VNode }>();
const modelValue = defineModel<string>({ required: true });
const { counter, isAutofocus, maxlength, rules = [], type } = defineProps<Props>();
// The limit counted under the field, whether it only counts or also stops the typing
const countLimit = computed(() => counter ?? maxlength);
// The primitive hands a rule whatever its model holds, which for a text field is always its text
const inputRules = computed(() => rules.map((rule) => (value: unknown) => rule(String(value))));
// The control is ours to render rather than the primitive's, so what completes the field or anchors to it reads the
// Element here
const element = useTemplateRef<HTMLInputElement | HTMLTextAreaElement>("element");
useAutofocus(element, () => isAutofocus);
// The message a call site gives the field, which the control is described by while it shows, as a failing rule's is
const errorId = useId();
// A search says what it searches inside itself, so its label is the hint and stays its accessible name
const isSearch = computed(() => type === UiTextFieldType.Search);

defineExpose({ element });
</script>

<template>
  <Input.Root
    #default="{ errors, id }"
    v-model="modelValue"
    :disabled="isDisabled"
    :rules="inputRules"
    :="omitUndefined({ type })"
    validate-on="input"
    flex
    flex-col
    gap-1
  >
    <!-- oxlint-disable a11y/label-has-for -- limit: the control is the primitive's, which takes the id this
      label names -->
    <label :for="String(id)" :class="{ 'sr-only': isLabelHidden || isSearch }" text-sm text-muted>{{ label }} <UiRequiredMark
        v-if="isRequired"
        is-silent
      /></label>
    <!-- oxlint-enable a11y/label-has-for -->
    <div flex gap-2 items-start>
      <div flex-1 min-w-0 relative>
        <UiIcon
          v-if="isSearch"
          :meaning="UiIconMeaning.Search"
          text-muted
          pointer-events-none
          left-2
          top="1/2"
          absolute
          translate-y="-1/2"
        />
        <Input.Control #default="{ attrs }" renderless>
          <!-- oxlint-disable vue/no-restricted-syntax -- runtime: the library's own control renders the browser's
               autofocus for its dialog, which call sites ask for with is-autofocus -->
          <!-- An email, a telephone number or a URL offers the browser's autofill for it -->
          <component
            :is="rows ? 'textarea' : 'input'"
            ref="element"
            :="{
              ...attrs,
              ...omitUndefined({
                autocomplete: type ? TEXT_FIELD_TYPE_AUTOCOMPLETE_MAP[type] : undefined,
                autofocus: isAutofocus || undefined,
                maxlength,
                placeholder: placeholder ?? (isSearch ? label : undefined),
                rows,
              }),
            }"
            :aria-describedby="error && errors.length === 0 ? errorId : attrs['aria-describedby']"
            :aria-invalid="error || isInvalid ? true : attrs['aria-invalid']"
            :aria-required="isRequired || undefined"
            :class="[
              { 'ui-pill pl-10 pr-10': isSearch, 'pr-10': $slots.trailingInner },
              isBorderless
                ? 'bg-transparent text-inherit [font:inherit] outline-none resize-none field-sizing-content max-h-32'
                : 'resize-y ui-field',
            ]"
            class="control"
            px-2
            py-1
            min-h-8
            w-full
            disabled:cursor-default
            disabled:op-disabled
            @keydown.esc="() => {
              if (isSearch && modelValue) modelValue = '';
            }"
          />
          <!-- oxlint-enable vue/no-restricted-syntax -->
        </Input.Control>
        <div v-if="$slots.trailingInner" flex items-center right-0 top-0 bottom-0 absolute>
          <slot name="trailingInner" />
        </div>
        <UiIconButton
          v-if="isSearch && modelValue && !isDisabled"
          label="Clear search"
          :meaning="UiIconMeaning.Remove"
          :variant="UiButtonVariant.Quiet"
          right-0
          top-0
          absolute
          ui-pill
          @click="modelValue = ''"
        />
      </div>
      <slot name="trailing" />
    </div>
    <!-- Only while it has something to say, so a field in a row lines up with the buttons beside it -->
    <div v-if="errors.length > 0 || error || countLimit || hint" text-sm flex gap-2>
      <Input.Description v-if="hint && errors.length === 0 && !error" text-muted flex-1>{{ hint }}</Input.Description>
      <span v-if="error && errors.length === 0" :id="errorId" role="alert" text-error flex-1>{{ error }}</span>
      <Input.Error text-error flex-1>{{ errors[0] }}</Input.Error>
      <span v-if="countLimit" text-muted>{{ modelValue.length }} / {{ countLimit }}</span>
    </div>
  </Input.Root>
</template>

<style scoped>
/* An invalid field is tinted as a focused one is, in the error colour, beside the message under it */
.control[aria-invalid="true"] {
  background-color: var(--ui-field-invalid-background);
}

/* The library draws its own clear button */
.control::-webkit-search-cancel-button {
  appearance: none;
}
</style>
