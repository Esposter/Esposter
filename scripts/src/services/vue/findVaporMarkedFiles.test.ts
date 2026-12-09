import { findVaporMarkedFiles } from "#src/services/vue/findVaporMarkedFiles";
import { describe, expect, test } from "vitest";

describe("findVaporMarkedFiles", () => {
  test("a component that names vapor on its script block fails the scan", () => {
    expect.hasAssertions();

    const sources: Record<string, string> = {
      "packages/fixture/src/Marked.vue": `<script setup vapor lang="ts">\nconst a = 1;\n</script>`,
      "packages/fixture/src/Plain.vue": `<script setup lang="ts">\nconst a = 1;\n</script>`,
      "packages/fixture/src/notes.ts": `<script setup vapor>`,
    };

    expect(findVaporMarkedFiles(Object.keys(sources), (path) => sources[path] ?? "")).toStrictEqual([
      "packages/fixture/src/Marked.vue",
    ]);
  });
});
