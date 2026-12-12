/* oxlint-disable no-restricted-imports -- exception: the one place that constructs the reactive Vue editor */
import type { Editor, EditorOptions } from "@tiptap/core";

import { Editor as VueEditor } from "@tiptap/vue-3";

// Mounts a Tiptap editor into the element a template ref names: created once it exists, destroyed on unmount.
// The Vue editor keeps the state and storage a template reads reactive, which a plain core editor does not
export const useEditorMount = (
  element: Readonly<ShallowRef<HTMLDivElement | null>>,
  options: Partial<EditorOptions>,
) => {
  const editor = shallowRef<Editor>();

  onMounted(() => {
    if (!element.value) return;

    editor.value = new VueEditor({ ...options, element: element.value });
  });
  onBeforeUnmount(() => {
    editor.value?.destroy();
  });

  return editor;
};
