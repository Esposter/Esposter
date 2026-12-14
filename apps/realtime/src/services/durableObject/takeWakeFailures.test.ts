import { wakeFailures } from "#src/services/durableObject/wakeFailures.test";
import { describe } from "vitest";

// Hands over the failures found since the last take and clears them, so each test reads only its own
export const takeWakeFailures = (): string[] => {
  const failures = [...wakeFailures];
  wakeFailures.length = 0;
  return failures;
};

describe.todo("takeWakeFailures");
