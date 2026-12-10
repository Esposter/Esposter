import { checkVaporScriptAttribute } from "#src/services/vue/checkVaporScriptAttribute";
import { describe, expect, test } from "vitest";

describe("checkVaporScriptAttribute", () => {
  test("a script block that names vapor is found", () => {
    expect.hasAssertions();

    expect(checkVaporScriptAttribute(`<script setup vapor lang="ts">\nconst a = 1;\n</script>`)).toBe(true);
  });

  test("a vapor marker that is the first attribute of the script tag is found", () => {
    expect.hasAssertions();

    expect(checkVaporScriptAttribute(`<script vapor setup lang="ts">\nconst a = 1;\n</script>`)).toBe(true);
    expect(checkVaporScriptAttribute(`<script vapor lang="ts">\nconst a = 1;\n</script>`)).toBe(true);
  });

  test("a plain script block is not", () => {
    expect.hasAssertions();

    expect(checkVaporScriptAttribute(`<script setup lang="ts">\nconst a = 1;\n</script>`)).toBe(false);
  });

  test("a vapor attribute on another element is not a script marker", () => {
    expect.hasAssertions();

    expect(checkVaporScriptAttribute(`<template><div vapor></div></template>`)).toBe(false);
  });

  test("a data attribute that contains the word is not the marker", () => {
    expect.hasAssertions();

    expect(checkVaporScriptAttribute(`<script setup data-vapor="x">\nconst a = 1;\n</script>`)).toBe(false);
  });
});
