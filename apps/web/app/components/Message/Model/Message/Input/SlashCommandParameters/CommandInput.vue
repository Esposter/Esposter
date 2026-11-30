<script setup lang="ts">
import { checkIsCaretAtEnd } from "#src/util/dom/checkIsCaretAtEnd";

interface Props {
  commandType: string;
  isFocused?: true | undefined;
}

// The name is edited from the pending command's type, so a new command remounts this input through its `:key`
const { commandType, isFocused } = defineProps<Props>();
const emit = defineEmits<{ blur: []; delete: []; focus: []; "navigate:next": [commandType: string] }>();
const editedCommandType = ref(commandType);
const input = useTemplateRef("input");
const navigateNext = () => emit("navigate:next", editedCommandType.value);

useFocusWhenActive(input, () => isFocused);
</script>

<template>
  <div text-heading-color inline-flex gap-0.5 items-center>
    <span>/</span>
    <input
      ref="input"
      v-model="editedCommandType"
      aria-label="Command"
      text-inherit
      bg-transparent
      field-sizing-content
      @focus="emit('focus')"
      @blur="emit('blur')"
      @keydown.enter.prevent="navigateNext()"
      @keydown.space.prevent="navigateNext()"
      @keydown.tab.prevent="navigateNext()"
      @keydown.delete="!editedCommandType && emit('delete')"
      @keydown.right.exact="(event) => {
        if (checkIsCaretAtEnd(event.target)) {
          event.preventDefault();
          navigateNext();
        }
      }"
    />
  </div>
</template>
