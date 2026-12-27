import { genshinLocalSave } from "#src/services/genshin/genshinLocalSave";
import { parseJsonWithSchema } from "#src/services/shared/parseJsonWithSchema";
import { getResult } from "@esposter/shared";

// A browser that blocks its storage throws on the access, which is logged and read as no guest save, so a signed-in
// Player's account save still loads
export const readGuestSave = () => {
  const guestJson = getResult(
    /* oxlint-disable-next-line no-restricted-properties -- runtime: the offline save system reads and writes
       this key imperatively through `useSaveToLocalStorage`; a ref would be a second owner of it. The read is
       already client-only, inside `useReadData`'s `onMounted` */
    () => window.localStorage.getItem(genshinLocalSave.key),
  )
    .orTee(console.error)
    .unwrapOr(null);
  if (!guestJson) return undefined;
  const save = parseJsonWithSchema(guestJson, genshinLocalSave.schema);
  // Keep the original bytes for cleanup. Parsing an older save may have filled in missing fields.
  return save && { json: guestJson, save };
};
