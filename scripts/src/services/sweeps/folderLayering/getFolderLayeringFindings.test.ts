import { FolderLayeringKind } from "#src/models/sweeps/folderLayering/FolderLayeringKind";
import { FolderLayeringReason } from "#src/models/sweeps/folderLayering/FolderLayeringReason";
import { FLAT_FOLDER_LIMIT } from "#src/services/sweeps/folderLayering/constants";
import { getFolderLayeringFindings } from "#src/services/sweeps/folderLayering/getFolderLayeringFindings";
import { describe, expect, test } from "vitest";

describe(getFolderLayeringFindings, () => {
  const FEATURE_DIRECTORY = "packages/a/src/feature";
  const SERVICE_TEXT = "export const run = (): number => 0;\n";

  const getServiceFiles = (directory: string, count: number) =>
    Array.from({ length: count }, (_value, index) => ({ path: `${directory}/run${index}.ts`, text: SERVICE_TEXT }));

  test("reports a class held in a services folder as misfiled", () => {
    expect.hasAssertions();

    expect(
      getFolderLayeringFindings([{ path: "packages/a/src/services/Thing.ts", text: "export class Thing {}\n" }]),
    ).toStrictEqual([
      {
        directory: "packages/a/src/services",
        files: [{ kind: FolderLayeringKind.Model, name: "Thing.ts" }],
        reasons: [FolderLayeringReason.Misfiled],
      },
    ]);
  });

  test("reports a model held beside a function in one folder as mixed", () => {
    expect.hasAssertions();

    expect(
      getFolderLayeringFindings([
        { path: `${FEATURE_DIRECTORY}/Thing.ts`, text: "export interface Thing {}\n" },
        { path: `${FEATURE_DIRECTORY}/run.ts`, text: SERVICE_TEXT },
      ]),
    ).toStrictEqual([
      {
        directory: FEATURE_DIRECTORY,
        files: [
          { kind: FolderLayeringKind.Model, name: "Thing.ts" },
          { kind: FolderLayeringKind.Service, name: "run.ts" },
        ],
        reasons: [FolderLayeringReason.Mixed],
      },
    ]);
  });

  test("does not report a model beside its drizzle table in a models folder as mixed", () => {
    expect.hasAssertions();

    expect(
      getFolderLayeringFindings([
        { path: "packages/a/src/models/Thing.ts", text: "export interface Thing {}\n" },
        {
          path: "packages/a/src/models/thing.ts",
          text: 'import { sqliteTable } from "drizzle-orm/sqlite-core";\nexport const things = sqliteTable("things", {});\n',
        },
      ]),
    ).toStrictEqual([]);
  });

  test("reports a folder holding more layered files than the flat limit", () => {
    expect.hasAssertions();

    const files = getServiceFiles(FEATURE_DIRECTORY, FLAT_FOLDER_LIMIT + 1);

    expect(getFolderLayeringFindings(files)).toStrictEqual([
      {
        directory: FEATURE_DIRECTORY,
        files: files.map(({ path }) => ({ kind: FolderLayeringKind.Service, name: path.split("/").at(-1) ?? "" })),
        reasons: [FolderLayeringReason.Flat],
      },
    ]);
  });

  test("passes a folder at the flat limit, and a shared bucket past it", () => {
    expect.hasAssertions();

    expect(getFolderLayeringFindings(getServiceFiles(FEATURE_DIRECTORY, FLAT_FOLDER_LIMIT))).toStrictEqual([]);
    expect(getFolderLayeringFindings(getServiceFiles("packages/a/src/shared", FLAT_FOLDER_LIMIT + 1))).toStrictEqual(
      [],
    );
  });

  test("does not count a constants file toward the flat limit", () => {
    expect.hasAssertions();

    const files = [
      ...getServiceFiles(FEATURE_DIRECTORY, FLAT_FOLDER_LIMIT),
      { path: `${FEATURE_DIRECTORY}/constants.ts`, text: "export const LIMIT = 1;\n" },
    ];

    expect(getFolderLayeringFindings(files)).toStrictEqual([]);
  });
});
