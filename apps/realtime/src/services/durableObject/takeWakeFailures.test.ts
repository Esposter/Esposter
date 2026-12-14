import { wakeFailures } from "#src/services/durableObject/wakeFailures.test";
import { describe } from "vitest";

// The failures found since a test last took them, each naming the read a write changed and the write that changed it
export const takeWakeFailures = (): string[] => {
  const failures = [...wakeFailures];
  wakeFailures.length = 0;
  return failures;
};

describe.todo("takeWakeFailures");
