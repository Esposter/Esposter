import { describe, expect, test } from "vitest";

import { checkIsOutputEnded } from "./checkIsOutputEnded";

describe(checkIsOutputEnded, () => {
  test.each([
    ["an exit with code 0", "a\n[exited with code 0]\n", true],
    ["an exit with a failing code", "a\n[exited with code -1]\n", true],
    ["a kill", "a\n[killed]\n", true],
    ["a stop for printing too much", "[stopped: the command printed more than 100 MB]\n", true],
    ["the ten-minute limit", "a\n[timed out after 10 minutes]\n", true],
    ["output still being written", "a\na\n", false],
    ["an exit line that is not the last line", "[exited with code 0]\na\n", false],
  ])("%s ends the output: %s", (_description, text, expected) => {
    expect.hasAssertions();

    expect(checkIsOutputEnded(text)).toBe(expected);
  });
});
