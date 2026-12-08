/* oxlint-disable no-restricted-imports -- exception: this is the definition of `getResult`, the one wrapping that every
   other Result goes through */
import type { Result } from "neverthrow";

import { toAppError } from "#src/services/error/toAppError";
import { fromThrowable } from "neverthrow";

export const getResult = <T>(callback: () => T): Result<T, Error> => fromThrowable(callback, toAppError)();
