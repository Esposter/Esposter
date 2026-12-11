import type { Editor, EditorOptions } from "@tiptap/core";
import type { ShallowRef } from "vue";

import { ReactiveEditor } from "#src/services/richTextEditor/ReactiveEditor";

// Mounts a Tiptap editor into the element a template ref names: created once the element exists, destroyed with the
// component. The editor is held shallow, since its reactivity comes from ReactiveEditor, not from Vue deep-tracking it
export const useEditorMount = (
  element: Readonly<ShallowRef<HTMLDivElement | null>>,
  options: Partial<EditorOptions>,
) => {
  const editor = shallowRef<Editor>();

  onMounted(() => {
    if (!element.value) return;

    editor.value = new ReactiveEditor({ ...options, element: element.value });
  });
  onBeforeUnmount(() => {
    editor.value?.destroy();
  });

  return editor;
};
