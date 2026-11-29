import { getResult } from "@esposter/shared";
import { checkIsNotFound } from "@esposter/shared-node/check-is-not-found";

// A synchronous read whose one expected failure is a path that is not there: onNotFound answers for the missing path,
// And any other error is thrown, since it is one the caller cannot judge
export const matchNotFound = <T, R>(read: () => T, onFound: (value: T) => R, onNotFound: () => R): R =>
  getResult(read).match(onFound, (error) => {
    if (!checkIsNotFound(error)) throw error;
    return onNotFound();
  });
