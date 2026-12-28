import { EXPORT_MOVE_LOCK_ATTEMPTS, EXPORT_MOVE_LOCK_RETRY_MS } from "#src/services/genshinAssets/shared/constants";
import { getResultAsync, noop, sleep } from "@esposter/shared";
import { rename } from "node:fs/promises";

// Moves a file or a folder, retried over the lock Windows holds on it for a moment, since its refusal of a rename is
// The one thing a retry can change. Any other failure, and a lock still held after the last attempt, is thrown as it
// Was
export const moveUnlessLocked = async (from: string, to: string, attempt = 1): Promise<void> => {
  const result = await getResultAsync(() => rename(from, to));
  await result.match(noop, async (error) => {
    const isLocked = "code" in error && (error.code === "EPERM" || error.code === "EBUSY");
    if (!isLocked || attempt >= EXPORT_MOVE_LOCK_ATTEMPTS) throw error;
    await sleep(EXPORT_MOVE_LOCK_RETRY_MS);
    await moveUnlessLocked(from, to, attempt + 1);
  });
};
