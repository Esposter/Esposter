import { getUnresolvedComponentTags } from "#src/services/sweeps/unresolvedComponents/getUnresolvedComponentTags";
import { describe, expect, test } from "vitest";

describe(getUnresolvedComponentTags, () => {
  const registry = new Set(["ResourceRecycleBinRetentionCell", "Select", "UiButton"]);

  // A scan that reports nothing reads exactly like a clean tree, so each shape it must catch is planted first
  test.each([
    [
      "a tag the registry lacks, which the bare name of a nested component is",
      "<template>\n  <RetentionCell />\n</template>",
      ["RetentionCell"],
    ],
    ["a tag the registry names by its full path", "<template>\n  <ResourceRecycleBinRetentionCell />\n</template>", []],
    [
      "a component the script imports",
      "<script setup lang=\"ts\">\nimport RetentionCell from './RetentionCell.vue';\n</script>\n<template>\n  <RetentionCell />\n</template>",
      [],
    ],
    [
      "a component the script imports under an alias",
      "<script setup lang=\"ts\">\nimport { Thing as Cell } from './Thing';\n</script>\n<template>\n  <Cell />\n</template>",
      [],
    ],
    [
      "a component the script declares",
      '<script setup lang="ts">\nconst Local = () => null;\n</script>\n<template>\n  <Local />\n</template>',
      [],
    ],
    ["a framework component", '<template>\n  <Transition><Teleport to="body" /></Transition>\n</template>', []],
    ["a tresjs component the module registers", "<template>\n  <TresMesh />\n</template>", []],
    ["a dotted tag reads its part before the dot", "<template>\n  <Select.Root />\n</template>", []],
    ["a dotted tag of an unknown part is still unknown", "<template>\n  <Missing.Root />\n</template>", ["Missing"]],
  ])("%s", (_name, text, tags) => {
    expect.hasAssertions();

    expect(getUnresolvedComponentTags(text, registry).map(({ tag }) => tag)).toStrictEqual(tags);
  });

  test("reports each tag at its own line", () => {
    expect.hasAssertions();

    expect(
      getUnresolvedComponentTags("<template>\n  <div>\n    <Missing />\n  </div>\n</template>", registry),
    ).toStrictEqual([{ line: 3, tag: "Missing" }]);
  });
});
