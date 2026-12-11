import type { EditorOptions } from "@tiptap/core";
import type { ShallowRef } from "vue";

import { Editor } from "@tiptap/core";

// Tiptap's editor is a plain object, so a template or computed reading its state would never re-run on a transaction.
// Each transaction moves a ref that the state and storage getters read, so a reader of either tracks it. The ref moves
// two frames on, so a burst of transactions re-renders once; the getters still return the editor's current value
export class ReactiveEditor extends Editor {
  // Assigned after the core constructor, which mounts the view and may read the getters below before this field exists
  transactionRef?: ShallowRef<number>;

  constructor(options: Partial<EditorOptions> = {}) {
    super(options);

    this.transactionRef = shallowRef(0);
    this.on("beforeTransaction", () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (this.transactionRef) this.transactionRef.value++;
        });
      });
    });

    return markRaw(this);
  }

  get state() {
    void this.transactionRef?.value;

    return super.state;
  }

  get storage() {
    void this.transactionRef?.value;

    return super.storage;
  }
}
