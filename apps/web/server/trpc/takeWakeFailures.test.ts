import { wakeCheck } from "#server/trpc/liveTopicWakeCheck.test";
import { describe } from "vitest";

// Takes the failures found since the last take, which a self-test reads before the after-each check does
export const takeWakeFailures = (): string[] => {
  const taken = wakeCheck.failures;
  wakeCheck.failures = [];
  return taken;
};

describe.todo("takeWakeFailures");
