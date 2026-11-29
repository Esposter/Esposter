/* oxlint-disable no-restricted-properties -- the fixture restores the argv Vitest itself was started with, which the
   configuration reads */
import { afterEach, describe } from "vitest";

// Restores the argv a test sets, so every test starts from the argv Vitest itself was started with. Registers its hook
// itself, so it must be called at the top of the suite
export const setupProcessArgv = () => {
  const originalArgv = process.argv;

  afterEach(() => {
    process.argv = originalArgv;
  });
};

describe.todo("setupProcessArgv");
