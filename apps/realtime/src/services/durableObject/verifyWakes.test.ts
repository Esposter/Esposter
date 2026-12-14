import { takeWakeFailures } from "#src/services/durableObject/takeWakeFailures.test";
import { describe, expect } from "vitest";

// Asserts after a test that every answer a write changed was woken by a topic that write published
export const verifyWakes = (): void => {
  expect(takeWakeFailures()).toStrictEqual([]);
};

describe.todo("verifyWakes");
