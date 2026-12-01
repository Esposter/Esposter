import type { Context } from "#server/trpc/context";
import type { ResourceInResource } from "@esposter/db-schema";

import { RESOURCE_OBJECT_LOCK_RETRY_MS, RESOURCE_OBJECT_LOCK_WAIT_MS } from "#server/services/resource/constants";
import { checkIsResourceObjectLockAcquired } from "#server/services/resource/snapshot/checkIsResourceObjectLockAcquired";
import { releaseResourceObjectLock } from "#server/services/resource/snapshot/releaseResourceObjectLock";
import { DatabaseEntityType } from "@esposter/db-schema";
import { getResultAsync, InvalidOperationError, noop, Operation, sleep } from "@esposter/shared";
import { v7 } from "uuid";

// Runs `run` holding the resource's lease. A holder is waited for up to a bounded time, then the request is refused, so
// A save never queues behind a holder for longer than a user will wait. The lease is released whatever `run` does, and
// A release that fails is left to expire rather than failing the write it guarded
export const withResourceObjectLock = async <T>(
  db: Context["db"],
  resourceId: ResourceInResource["id"],
  run: () => Promise<T>,
): Promise<T> => {
  const holder = v7();
  const deadline = Date.now() + RESOURCE_OBJECT_LOCK_WAIT_MS;
  /* oxlint-disable sequential-loops/no-await-in-loop -- Retry: each attempt waits on the one before it, for the same
     lease */
  while (!(await checkIsResourceObjectLockAcquired(db, resourceId, holder))) {
    if (Date.now() >= deadline)
      throw new InvalidOperationError(
        Operation.Update,
        DatabaseEntityType.Resource,
        "is being written by another request",
      );
    await sleep(RESOURCE_OBJECT_LOCK_RETRY_MS);
  }
  // oxlint-enable sequential-loops/no-await-in-loop
  const outcome = await getResultAsync(run);
  await getResultAsync(() => releaseResourceObjectLock(db, resourceId, holder)).match(noop, console.error);
  return outcome.match(
    (value) => value,
    (error) => {
      throw error;
    },
  );
};
