/* oxlint-disable no-restricted-imports -- runtime: the Nuxt configuration tree loads before any workspace library is
   built, so its test keeps the operating system's temp folder */
import { createAttributifyTemplate } from "#configuration/attributifyTypes/createAttributifyTemplate";
import { SIBLING_DIRECTORY_SUFFIX, TEMP_DIRECTORY_PREFIX, TEST_FILENAME } from "#modules/constants.test";
import unoConfig from "#uno.config";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createGenerator } from "unocss";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(createAttributifyTemplate, () => {
  const withName = `<template><div flex-col /></template>`;
  const withoutName = `<template><div flex /></template>`;
  let directory = "";

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), TEMP_DIRECTORY_PREFIX));
  });

  afterEach(async () => {
    await rm(directory, { force: true, recursive: true });
    await rm(`${directory}${SIBLING_DIRECTORY_SUFFIX}`, { force: true, recursive: true });
  });

  test("declares a utility a reported edit adds, and drops it once its file is removed", async () => {
    expect.hasAssertions();

    const template = createAttributifyTemplate(directory, createGenerator(unoConfig));
    const path = join(directory, `${TEST_FILENAME}.vue`);
    await writeFile(path, withoutName);

    await expect(template.getContents()).resolves.toMatchInlineSnapshot(`
      "interface AttributifyAttributes {
        "flex"?: unknown;
      }

      declare module "vue" {
        interface AllowedComponentProps extends AttributifyAttributes {}
        interface HTMLAttributes extends AttributifyAttributes {}
        interface SVGAttributes extends AttributifyAttributes {}
      }

      export {};
      "
    `);

    await writeFile(path, withName);
    template.onWatch("change", path);

    await expect(template.getContents()).resolves.toMatchInlineSnapshot(`
      "interface AttributifyAttributes {
        "flex-col"?: unknown;
        "flexCol"?: unknown;
      }

      declare module "vue" {
        interface AllowedComponentProps extends AttributifyAttributes {}
        interface HTMLAttributes extends AttributifyAttributes {}
        interface SVGAttributes extends AttributifyAttributes {}
      }

      export {};
      "
    `);

    await rm(path);
    template.onWatch("unlink", path);

    await expect(template.getContents()).resolves.toMatchInlineSnapshot(`
      "interface AttributifyAttributes {

      }

      declare module "vue" {
        interface AllowedComponentProps extends AttributifyAttributes {}
        interface HTMLAttributes extends AttributifyAttributes {}
        interface SVGAttributes extends AttributifyAttributes {}
      }

      export {};
      "
    `);
  });

  test("keeps a utility while another file still holds it", async () => {
    expect.hasAssertions();

    const template = createAttributifyTemplate(directory, createGenerator(unoConfig));
    const path = join(directory, `${TEST_FILENAME}.vue`);
    await writeFile(path, withName);
    await writeFile(join(directory, "b.vue"), withName);
    await template.getContents();
    await writeFile(path, withoutName);
    template.onWatch("change", path);

    await expect(template.getContents()).resolves.toMatchInlineSnapshot(`
      "interface AttributifyAttributes {
        "flex"?: unknown;
        "flex-col"?: unknown;
        "flexCol"?: unknown;
      }

      declare module "vue" {
        interface AllowedComponentProps extends AttributifyAttributes {}
        interface HTMLAttributes extends AttributifyAttributes {}
        interface SVGAttributes extends AttributifyAttributes {}
      }

      export {};
      "
    `);
  });

  test("declares a utility of a batch whose read failed once the failing file is gone", async () => {
    expect.hasAssertions();

    const template = createAttributifyTemplate(directory, createGenerator(unoConfig));
    const brokenPath = join(directory, `${TEST_FILENAME}.vue`);
    await mkdir(brokenPath);
    await writeFile(join(directory, "b.vue"), withName);

    await expect(template.getContents()).rejects.toMatchObject({ code: "EISDIR" });

    await rm(brokenPath, { recursive: true });
    template.onWatch("unlink", brokenPath);

    await expect(template.getContents()).resolves.toMatchInlineSnapshot(`
      "interface AttributifyAttributes {
        "flex-col"?: unknown;
        "flexCol"?: unknown;
      }

      declare module "vue" {
        interface AllowedComponentProps extends AttributifyAttributes {}
        interface HTMLAttributes extends AttributifyAttributes {}
        interface SVGAttributes extends AttributifyAttributes {}
      }

      export {};
      "
    `);
  });

  test("declares a utility an edit adds to a file whose own name begins with two dots", async () => {
    expect.hasAssertions();

    const template = createAttributifyTemplate(directory, createGenerator(unoConfig));
    await template.getContents();
    const path = join(directory, "..Card.vue");
    await writeFile(path, withName);
    template.onWatch("add", path);

    await expect(template.getContents()).resolves.toMatchInlineSnapshot(`
      "interface AttributifyAttributes {
        "flex-col"?: unknown;
        "flexCol"?: unknown;
      }

      declare module "vue" {
        interface AllowedComponentProps extends AttributifyAttributes {}
        interface HTMLAttributes extends AttributifyAttributes {}
        interface SVGAttributes extends AttributifyAttributes {}
      }

      export {};
      "
    `);
  });

  test("ignores a file outside the directory whose path shares its prefix", async () => {
    expect.hasAssertions();

    const template = createAttributifyTemplate(directory, createGenerator(unoConfig));
    await template.getContents();
    const siblingPath = join(`${directory}${SIBLING_DIRECTORY_SUFFIX}`, `${TEST_FILENAME}.vue`);
    await mkdir(`${directory}${SIBLING_DIRECTORY_SUFFIX}`);
    await writeFile(siblingPath, withName);
    template.onWatch("add", siblingPath);

    await expect(template.getContents()).resolves.toMatchInlineSnapshot(`
      "interface AttributifyAttributes {

      }

      declare module "vue" {
        interface AllowedComponentProps extends AttributifyAttributes {}
        interface HTMLAttributes extends AttributifyAttributes {}
        interface SVGAttributes extends AttributifyAttributes {}
      }

      export {};
      "
    `);
  });

  test("declares a utility whose generation failed once the generator answers again", async () => {
    expect.hasAssertions();

    const generator = await createGenerator(unoConfig);
    vi.spyOn(generator, "generate").mockRejectedValueOnce(new Error("generate failed"));
    const template = createAttributifyTemplate(directory, Promise.resolve(generator));
    await writeFile(join(directory, `${TEST_FILENAME}.vue`), withName);

    await expect(template.getContents()).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: generate failed]`);

    await expect(template.getContents()).resolves.toMatchInlineSnapshot(`
      "interface AttributifyAttributes {
        "flex-col"?: unknown;
        "flexCol"?: unknown;
      }

      declare module "vue" {
        interface AllowedComponentProps extends AttributifyAttributes {}
        interface HTMLAttributes extends AttributifyAttributes {}
        interface SVGAttributes extends AttributifyAttributes {}
      }

      export {};
      "
    `);
  });
});
