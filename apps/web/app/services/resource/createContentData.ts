import type { ResourceContent } from "#shared/models/resource/ResourceContent";
import type { ResourceType } from "@esposter/db-schema";

import { ResourceContentHookMap } from "#src/services/resource/ResourceContentHookMap";
import { useResourceStore } from "#src/store/resource/index";

// The load/save half every content store shares: rebuild the content from the open resource's blob, and seed The dirty
// Check so the editor's own load echo compares equal instead of writing back and bumping ContentVersion for nothing.
// `createContent` is the one place a type says what its blob means — called with No data for the empty document a store
// Holds before its first load. `onRead` runs after each read, the first load and a Reload alike, for a store that holds
// A copy of the content it has to hand over again
export const createContentData = <
  TType extends ResourceType,
  TContent extends ResourceContent<TType> = ResourceContent<TType>,
>(
  type: TType,
  createContent: (data?: ResourceContent<TType>) => TContent,
  onRead?: (content: TContent) => void,
) => {
  const resourceStore = useResourceStore();
  const {
    captureOpeningCheck,
    checkIsContentRead,
    readContent,
    saveContent: saveResourceContent,
    setPersistedContent,
  } = resourceStore;
  // The cast avoids the excessively deep UnwrapRef instantiation on content types with nested class members.
  // The UnwrapRef over the generic content type is deferred, so the ref's type stays unresolved.
  /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: the compiler cannot prove the ref holds
     TContent */
  const content = ref(createContent()) as Ref<TContent>;
  const readContentData = () =>
    readContent<TType>((data) => {
      content.value = createContent(data);
      setPersistedContent(content.value);
      onRead?.(content.value);
    });
  // The page has already read the resource row, so a blade mounting over content it holds renders at once
  const loadContent = async () => {
    if (checkIsContentRead()) return;
    await readContentData();
  };
  // The row itself is re-read by the caller that runs this, so the hook is the content half alone
  ResourceContentHookMap.Reload.register(async (reloadedType) => {
    if (reloadedType === type) await readContentData();
  });
  // The store has already changed its content, so the save hands back nothing to wait on. A refused save leaves the
  // Change On screen, and the save state reads Failed until a save lands
  const saveContent = () => {
    saveResourceContent(content.value);
  };
  ResourceContentHookMap.Keep.register((keptType) => {
    if (keptType === type) saveContent();
  });
  // A write that lands after an await belongs to the opening it was issued under. The ref holds one opening's
  // Document at a time, so the writer this hands back — bound where the operation is issued — applies only while
  // That opening is still the open one, and a late write is dropped rather than filed under another resource or a
  // Reopening of this one. It reports whether it wrote, so a caller can skip what follows a dropped write
  const getContentWriter = () => {
    const isWriterOpen = captureOpeningCheck();
    return (newContent: TContent) => {
      if (!isWriterOpen()) return false;
      content.value = newContent;
      return true;
    };
  };
  return { content, getContentWriter, loadContent, saveContent };
};
