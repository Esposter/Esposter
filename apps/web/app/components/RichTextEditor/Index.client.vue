<script setup lang="ts">
import type { FooterBarSlotProps } from "#src/components/RichTextEditor/FooterBarSlotProps";
import type { AnyExtension, FocusPosition } from "@tiptap/core";
import type { FileHandlePluginOptions } from "@tiptap/extension-file-handler";
import type { FileHandlePluginOptions } from "@tiptap/extension-file-handler";
import type { CSSProperties } from "vue";

import { autofocusEditor } from "#src/services/richTextEditor/autofocusEditor";
import { FileHandler } from "@tiptap/extension-file-handler";
import { Placeholder } from "@tiptap/extensions";
import { StarterKit } from "@tiptap/starter-kit";

interface Props {
  extensions?: AnyExtension[] | undefined;
  // Where the caret lands when the editor takes focus as it is created, which it does only from a reader who is not
  // Typing elsewhere; absent, it takes none
  focusPosition?: FocusPosition | undefined;
  height?: string | undefined;
  limit: number;
  placeholder?: string | undefined;
}

const slots = defineSlots<{
  appendFooter: (props: FooterBarSlotProps) => VNode;
  prependFooter: (props: FooterBarSlotProps) => VNode;
  prependInnerHeader: () => VNode;
  prependOuterFooter?: () => VNode;
}>();
const modelValue = defineModel<string>({ required: true });
const { extensions, focusPosition, height = "auto", limit, placeholder = "Text (optional)" } = defineProps<Props>();
const emit = defineEmits<{ paste: Parameters<NonNullable<FileHandlePluginOptions["onPaste"]>> }>();
const linkCursorStyle = ref<CSSProperties["cursor"]>("text");
const characterCount = useCharacterCountExtension(() => limit);
const element = useTemplateRef("element");
const editor = useEditorMount(element, {
  content: modelValue.value,
  extensions: [
    characterCount,
    // Only onPaste is wired — onDrop is deliberately omitted so file drops fall through to the document-level
    // Dropzone in MessageModelMessageFileDropzoneBackground (useDropZone), which owns drop-to-upload for the whole
    // Room.
    FileHandler.configure({ onPaste: (...args) => emit("paste", ...args) }),
    Placeholder.configure({ placeholder: () => placeholder }),
    StarterKit.configure({ codeBlock: false, link: { openOnClick: false } }),
    useLinkClickExtension(linkCursorStyle),
    ...(extensions ?? []),
  ],
  onCreate: ({ editor: createdEditor }) => {
    if (focusPosition !== undefined) autofocusEditor(createdEditor, focusPosition);
  },
  onUpdate: ({ editor: updatedEditor }) => {
    modelValue.value = updatedEditor.getHTML();
  },
});
// The placeholder is a function that reads the prop, so a new one needs only a view update, which setOptions triggers
watch(
  () => placeholder,
  () => {
    if (!editor.value) return;

    editor.value.setOptions();
  },
);
</script>

<template>
  <div flex flex-col gap-1 w-full>
    <!-- Tiptap draws only the document, so the chrome around it is the library's — drawn as one field, with its menu
      bar across the top, so the whole of it reads as somewhere to type and takes the focus fill as a unit when the
      document is focused — and what the document holds is themed from outside by the rich text rules -->
    <div flex flex-col ui-field>
      <RichTextEditorMenuBar :editor />
      <RichTextEditorSuggestions :editor />
      <slot name="prependInnerHeader" />
      <div ref="element" class="rich-text-content" />
      <RichTextEditorFooterBar :editor>
        <template #prepend="editorProps">
          <slot name="prependFooter" :="editorProps" />
          <RichTextEditorCustomEmojiPickerButton :editor="editorProps.editor" />
        </template>
        <template #append="editorProps">
          <span v-if="editor?.isFocused" text-sm text-muted>
            {{ editor.storage.characterCount.characters() }} / {{ limit }}
          </span>
          <slot name="appendFooter" :="editorProps" />
        </template>
      </RichTextEditorFooterBar>
    </div>
    <div v-if="slots.prependOuterFooter" text-muted px-1>
      <slot name="prependOuterFooter" />
    </div>
  </div>
</template>

<style scoped>
:deep(.ProseMirror) {
  padding: 1rem 1rem 0 1rem;
  height: v-bind(height);
  max-height: 15rem;
  overflow-y: auto;
  /* The field around it takes the focus fill for the whole editor, so the document inside draws no outline of its own */
  outline: none;

  p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    height: 0;
    float: left;
    color: var(--ui-muted);
    pointer-events: none;
  }

  a {
    cursor: v-bind(linkCursorStyle);
  }
}
</style>
