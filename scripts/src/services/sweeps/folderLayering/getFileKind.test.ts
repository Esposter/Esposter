import { FolderLayeringKind } from "#src/models/sweeps/folderLayering/FolderLayeringKind";
import { getFileKind } from "#src/services/sweeps/folderLayering/getFileKind";
import { describe, expect, test } from "vitest";

describe(getFileKind, () => {
  const PATH = "packages/a/src/services/a.ts";
  const ZOD_IMPORT = 'import { z } from "zod";\n';

  test.each([
    [
      "a factory named for a schema",
      `${ZOD_IMPORT}export const createItemSchema = (item: z.ZodType) => item;\n`,
      FolderLayeringKind.Service,
    ],
    ["a zod schema value", `${ZOD_IMPORT}export const itemSchema = z.object({});\n`, FolderLayeringKind.Model],
    [
      "a factory with a multi-line generic named for a schema",
      `${ZOD_IMPORT}export const createItemSchema = <\n  TShape extends Record<string, z.ZodType>,\n>(\n  shape: TShape,\n): TShape => shape;\n`,
      FolderLayeringKind.Service,
    ],
    [
      "a parenthesised constant is not a function beside a schema",
      `${ZOD_IMPORT}export const itemSchema = z.object({});\nexport const MAX_BYTES = (0);\n`,
      FolderLayeringKind.Model,
    ],
    [
      "a value set its own type reads off",
      "export const Kind = { A: 'A' } as const;\nexport type Kind = (typeof Kind)[keyof typeof Kind];\n",
      FolderLayeringKind.Model,
    ],
    ["a constant map", "export const ItemMap = { A: 0 } as const;\n", FolderLayeringKind.Service],
    [
      "a ProseMirror schema built by getSchema is a runtime map, not a zod schema",
      'import { getSchema } from "@tiptap/core";\nexport const itemProseMirrorSchema = getSchema([]);\n',
      FolderLayeringKind.Service,
    ],
    [
      "a constant map with a key type derived from it",
      "export const ItemMap = { A: 0 } as const;\nexport type ItemKey = keyof typeof ItemMap;\n",
      FolderLayeringKind.Service,
    ],
    ["a use function", "export const useItem = (): number => 0;\n", FolderLayeringKind.Composable],
    ["a class", "export class Item {}\n", FolderLayeringKind.Model],
    [
      "a schema beside a constant map",
      `${ZOD_IMPORT}export const SORT = { keys: ["name"] } as const;\nexport const itemSchema = z.object({});\n`,
      FolderLayeringKind.Model,
    ],
    [
      "a zod shape without a function",
      "export const surveyPropsShape = { choices: z.array(z.string()) };\n",
      FolderLayeringKind.Model,
    ],
    [
      "a shape with no zod builder is a constant",
      "export const ruleShape = { create: 0 };\n",
      FolderLayeringKind.Service,
    ],
    [
      "an interface beside a constant typed by it",
      "export interface Cursor { isBackward: boolean }\nexport const START_CURSOR: Cursor = { isBackward: false };\n",
      FolderLayeringKind.Model,
    ],
    [
      "a schema beside the function it validates",
      `${ZOD_IMPORT}export const runArgumentsSchema = z.object({});\nexport const run = (): number => 0;\n`,
      FolderLayeringKind.Service,
    ],
  ])("reads %s", (_description, text, kind) => {
    expect.hasAssertions();

    expect(getFileKind(PATH, text)).toBe(kind);
  });
});
