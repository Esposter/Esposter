import { getMotionTokenFindings } from "#src/services/sweeps/motionTokens/getMotionTokenFindings";
import { describe, expect, test } from "vitest";

describe(getMotionTokenFindings, () => {
  // A scan that reports nothing reads exactly like a clean tree, so each shape it must catch is planted first
  test.each([
    ["a transition's own literal", "<style>\n.a {\n  transition: opacity 0.15s ease;\n}\n</style>", 1],
    ["a custom property holding a literal", "<style>\n.a {\n  --transition: .15s;\n}\n</style>", 1],
    ["an inline custom property holding a literal", `<div :style="{ '--transition': '.15s' }" />`, 1],
    ["a timing function of its own", "<style>\n.a {\n  transition-timing-function: steps(4);\n}\n</style>", 1],
    ["the motion token", "<style>\n.a {\n  transition: opacity var(--ui-motion-short);\n}\n</style>", 0],
    ["an inline motion token", `<div :style="{ '--transition': 'var(--ui-motion-short)' }" />`, 0],
    ["a keyframe loop's own time", "<style>\n.a {\n  animation: sweep 2s ease infinite;\n}\n</style>", 1],
    [
      "a keyframe loop in the motion unit, on a curve of its own",
      "<style>\n.a {\n  animation: sweep calc(var(--ui-motion-unit) * 24) steps(10) infinite;\n}\n</style>",
      0,
    ],
    [
      "a word that only contains an easing",
      "<style>\n.a {\n  transition: opacity var(--ui-motion-easing);\n}\n</style>",
      0,
    ],
  ])("%s", (_name, text, count) => {
    expect.hasAssertions();

    expect(getMotionTokenFindings(text)).toHaveLength(count);
  });

  test("reports each finding at its own line", () => {
    expect.hasAssertions();

    expect(getMotionTokenFindings("<template />\n<style>\n.a {\n  transition: left .2s;\n}\n</style>")).toStrictEqual([
      { line: 4, text: "transition: left .2s" },
    ]);
  });
});
