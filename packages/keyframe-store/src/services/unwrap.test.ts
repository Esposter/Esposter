import type { ResultAsync } from "neverthrow";

import { describe } from "vitest";

// The value a call resolves to, or the error it failed with thrown, so a test or a bench reads a result in one call
export const unwrap = <T>(result: ResultAsync<T, Error>): Promise<T> =>
  result.match(
    (value) => value,
    (error) => {
      throw error;
    },
  );

describe.todo("unwrap");
