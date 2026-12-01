import { getDependencyDirectory } from "#configuration/getDependencyDirectory";
import { typescript } from "#configuration/typescript";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

import { SOURCE_CONDITION } from "../../../packages/configuration/src/services/constants.ts";

describe("typescript", () => {
  // Holds the condition typescript.ts spells to the one the packages export under
  test("resolves every generated tsconfig through the source condition", () => {
    expect.hasAssertions();

    expect(typescript?.tsConfig?.compilerOptions?.customConditions).toStrictEqual([SOURCE_CONDITION]);
  });

  // The packages get these from `tsconfig.base.json`, which no generated tsconfig extends: `erasableSyntaxOnly` is what
  // Refuses an enum, so a value set stays an object Node's type stripping can load
  test.each(["erasableSyntaxOnly", "exactOptionalPropertyTypes", "noUnusedLocals"] as const)(
    "keeps %s on in the generated tsconfig, which the app typechecks against",
    (compilerOption) => {
      expect.hasAssertions();

      expect(typescript?.tsConfig?.compilerOptions?.[compilerOption]).toBe(true);
    },
  );

  // The Vue packages read their template checks from `tsconfig.vue.json`, which no generated tsconfig extends either,
  // So the app restates them and may add to them, but never drops or changes one
  test("checks templates as strictly as the Vue packages do", async () => {
    expect.hasAssertions();

    const configurationPath = getDependencyDirectory("@esposter/configuration/package.json");
    /* oxlint-disable-next-line no-restricted-properties -- runtime: the configuration folder imports no workspace
       package by name, so jsonDateParse is not importable here */
    const { vueCompilerOptions } = JSON.parse(await readFile(join(configurationPath, "tsconfig.vue.json"), "utf8")) as {
      vueCompilerOptions: Record<string, unknown>;
    };

    const appOptions: Record<string, unknown> = typescript?.tsConfig?.vueCompilerOptions ?? {};

    expect(Object.fromEntries(Object.keys(vueCompilerOptions).map((key) => [key, appOptions[key]]))).toStrictEqual(
      vueCompilerOptions,
    );
  });
});
