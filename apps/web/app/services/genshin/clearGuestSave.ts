import { genshinLocalSave } from "#src/services/genshin/genshinLocalSave";
import { getResult, noop } from "@esposter/shared";

export const clearGuestSave = (guestJson: string) => {
  getResult(() => {
    /* oxlint-disable-next-line no-restricted-properties -- runtime: the offline save system reads and writes
       this key imperatively, the way `readGuestSave` reads it */
    const storage = window.localStorage;
    if (storage.getItem(genshinLocalSave.key) === guestJson) storage.removeItem(genshinLocalSave.key);
  }).match(noop, console.error);
};
