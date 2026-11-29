import { getResultAsync } from "@esposter/shared";
import { checkIsNotFound } from "@esposter/shared-node/check-is-not-found";

// The asynchronous form of matchNotFound: onNotFound answers for a missing path, and any other error is thrown
export const matchNotFoundAsync = async <T, R>(
  read: () => Promise<T>,
  onFound: (value: T) => R,
  onNotFound: () => R,
): Promise<R> =>
  (await getResultAsync(read)).match(onFound, (error) => {
    if (!checkIsNotFound(error)) throw error;
    return onNotFound();
  });
