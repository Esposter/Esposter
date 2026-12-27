import type { ItemMetadata } from "#shared/models/shared/ItemMetadata";
import type { z } from "zod";

import { getSnapshotJson } from "#src/services/shared/getSnapshotJson";
import { saveItemMetadata } from "#src/services/shared/metadata/saveItemMetadata";
import { checkIsTRPCConflict } from "#src/services/trpc/checkIsTRPCConflict";
import { createErrorAlert } from "#src/services/trpc/createErrorAlert";
import { toRawDeep } from "@esposter/shared";

// What saving stamps, which every saved state carries whether it is a content item or a row
type SavedMetadata = Pick<ItemMetadata, "updatedAt">;

interface UseSaveAuthOptions<T extends SavedMetadata> {
  // Writes the value under the etag the state was last read or written under, and answers the etag the write produced
  save: (value: T, etag: string | undefined) => Promise<{ etag: string }>;
}

interface UseSaveOptions<TState extends SavedMetadata, T extends SavedMetadata> {
  auth?: UseSaveAuthOptions<T>;
  toSave?: (state: TState) => NoInfer<T>;
  unauth?: UseSaveUnauthOptions<T>;
}

interface UseSaveUnauthOptions<T extends SavedMetadata> {
  key: string;
  schema: z.ZodType<T>;
}
export const useSave = <TState extends SavedMetadata, T extends SavedMetadata = TState>(
  state: Ref<TState>,
  { auth, toSave, unauth }: UseSaveOptions<TState, T>,
) => {
  const session = useSessionData();
  const { executeBackgroundMutation: executeSaveMutation, isPending } = useMutation();
  const saveToLocalStorage = useSaveToLocalStorage();
  // T defaults to TState when toSave is omitted, which TypeScript cannot follow — the single `as never` is the
  // Centralized cost
  /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: without toSave the caller's T is TState, a
     relation the function's own generics do not state */
  const getSaveValue = (): T => (toSave ? toSave(state.value) : (state.value as never));
  // Writes from one load share its etag. A later load replaces the object, so old replies only update the old copy.
  let persisted: { etag?: string | undefined; json?: string | undefined } = { json: getSnapshotJson(getSaveValue()) };
  let lastQueuedJson = persisted.json;
  const save = () => {
    const value = getSaveValue();
    const valueJson = getSnapshotJson(value);
    // An undo to the persisted state still needs a write if the queue ends in a different value.
    if (valueJson === (isPending.value ? lastQueuedJson : persisted.json)) return;

    saveItemMetadata(value);
    if (session.value && auth) {
      // A projection already made a detached save. Copy live state before the queue yields, but read the etag at send.
      const snapshot = toSave ? value : structuredClone(toRawDeep(value));
      const target = persisted;
      lastQueuedJson = valueJson;
      executeSaveMutation(() => auth.save(snapshot, target.etag), {
        key: "save",
        // Another session wrote the save since it was read, so the page reloads and takes the server's copy
        onError: (error) => {
          // A lost reply leaves the server's copy unknown.
          target.json = undefined;
          if (checkIsTRPCConflict(error)) window.location.reload();
          else createErrorAlert(error);
        },
        // The etag the save answers is the one the next save is sent under, and only a kept save counts as persisted
        reconcile: (result) => {
          target.etag = result.etag;
          target.json = valueJson;
        },
      });
    } else if (unauth && saveToLocalStorage(unauth.key, unauth.schema, value)) persisted.json = valueJson;
  };
  // Loading a persisted state must go through here so the snapshot resets — load-triggered watches/autosave ticks then
  // Skip
  const setState = (newState: TState, newEtag?: string) => {
    state.value = newState;
    persisted = { etag: newEtag, json: getSnapshotJson(getSaveValue()) };
    lastQueuedJson = persisted.json;
  };
  return { save, setState };
};
