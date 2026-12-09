import { describe, expect, test } from "vitest";

import { checkIsOutputEnded } from "./checkIsOutputEnded";

describe(checkIsOutputEnded, () => {
  test.each([
    ["an exit with code 0", "started\n[exited with code 0]\n", true],
    ["an exit with a failing code", "failed\n[exited with code 1]\n", true],
    ["a kill", "running\n[killed]\n", true],
    ["a stop for printing too much", "[stopped: the command printed more than 100 MB]\n", true],
    ["the ten-minute limit", "waiting\n[timed out after 10 minutes]\n", true],
    ["output still being written", "started\nstep 1 of 3\n", false],
    ["an exit line that is not the last line", "[exited with code 0]\nmore output\n", false],
  ])("%s ends the output: %s", (_, text, expected) => {
    expect.hasAssertions();

    expect(checkIsOutputEnded(text)).toBe(expected);
  });
});
