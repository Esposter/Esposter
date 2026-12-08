import type { Result } from "neverthrow";

/* oxlint-disable-next-line no-restricted-imports -- exception: this is the definition of `getResult`, the one
   wrapping that every other Result goes through */
import { toAppError } from "#src/services/error/toAppError";

/* oxlint-disable-next-line no-restricted-imports -- exception: this is the definition of `getResult`, the one wrapping
   that every other Result goes through */
import { fromThrowable } from "neverthrow";

export const getResult = <T>(callback: () => T): Result<T, Error> => fromThrowable(callback, toAppError)();
