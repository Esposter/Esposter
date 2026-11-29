import { getAttributifyNames } from "#configuration/attributifyTypes/getAttributifyNames";
import unoConfig from "#uno.config";
import { createGenerator } from "unocss";
import { describe, expect, test } from "vitest";

describe(getAttributifyNames, () => {
  test("declares a utility that generates CSS in both spellings, and a misspelled one in neither", async () => {
    expect.hasAssertions();

    const generator = await createGenerator(unoConfig);
    const code = `<template><div flex-col flx-col hover:bg="border" /></template>`;
    const tokens = new Set<string>();
    await generator.applyExtractors(code, "a.vue", tokens);

    const names = await getAttributifyNames(generator, tokens);

    expect(names).toStrictEqual(["flex-col", "flexCol", "hover:bg"]);
  });
});
