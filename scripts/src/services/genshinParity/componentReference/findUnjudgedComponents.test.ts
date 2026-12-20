import { findUnjudgedComponents } from "#src/services/genshinParity/componentReference/findUnjudgedComponents";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { describe, expect, test } from "vitest";

describe(findUnjudgedComponents, () => {
  const FOLDER = `packages/${TEST_FILENAME}/src/components/${TEST_FILENAME}`;
  const JUDGE = TEST_FILENAME;

  test("names a folder no ledger row covers", () => {
    expect.hasAssertions();

    expect(findUnjudgedComponents([FOLDER], [], new Set(), new Set())).toStrictEqual([
      `${FOLDER}: no ledger row covers it`,
    ]);
  });

  test("names a folder whose row judges nothing and owes nothing", () => {
    expect.hasAssertions();

    const rows = [{ folders: [FOLDER], notes: "Needed: mounted. Judged: not drawn. Open: its look is provisional." }];

    expect(findUnjudgedComponents([FOLDER], rows, new Set(), new Set([JUDGE]))).toStrictEqual([
      `${FOLDER}: its notes name no judge and list no owed reference`,
    ]);
  });

  test("holds a folder whose row lists its reference as owed", () => {
    expect.hasAssertions();

    const rows = [{ folders: [FOLDER], notes: "Judged: not drawn. Open: a reference frame is owed." }];

    expect(findUnjudgedComponents([FOLDER], rows, new Set(), new Set())).toStrictEqual([]);
  });

  test("holds a folder whose row's judged clause names a judge", () => {
    expect.hasAssertions();

    const rows = [{ folders: [FOLDER], notes: `Judged: drawn in ${JUDGE}. Open: nothing.` }];

    expect(findUnjudgedComponents([FOLDER], rows, new Set(), new Set([JUDGE]))).toStrictEqual([]);
  });
});
