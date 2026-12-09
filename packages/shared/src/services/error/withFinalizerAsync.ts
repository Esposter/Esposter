import type { Promisable } from "type-fest";

import { reportFinalizerError } from "#src/internal/services/error/reportFinalizerError";
import { getResultAsync } from "#src/services/error/getResultAsync";
import { noop } from "#src/util/function/noop";

export const withFinalizerAsync = async <T>(
  callback: () => Promisable<T>,
  finalizer?: () => Promisable<void>,
): Promise<T> => {
  const callbackResult = await getResultAsync(async () => {
    const value = await callback();
    return value;
  });
  if (finalizer)
    await getResultAsync(async () => {
      await finalizer();
    }).match(noop, (error) => {
      reportFinalizerError(callbackResult, error);
    });
  return callbackResult.match(
    (value) => value,
    (error) => {
      throw error;
    },
  );
};
