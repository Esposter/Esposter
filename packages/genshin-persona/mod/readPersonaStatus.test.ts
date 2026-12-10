import { describe, expect, test } from "vitest";

import { readPersonaStatus } from "./readPersonaStatus";

describe(readPersonaStatus, () => {
  const STATUS = { character: { color: "color", displayName: "displayName", name: "name" }, isRecorded: true };

  test("reads the shape the status script prints back whole", () => {
    expect.hasAssertions();

    expect(readPersonaStatus(JSON.stringify(STATUS))).toStrictEqual(STATUS);
  });

  test.each([
    { name: "a missing character", status: { isRecorded: true } },
    {
      name: "a character with a missing name",
      status: { ...STATUS, character: { color: "", displayName: "displayName" } },
    },
    { name: "a record flag that is not a boolean", status: { ...STATUS, isRecorded: "yes" } },
  ])("reads $name as no status", ({ status }) => {
    expect.hasAssertions();

    expect(readPersonaStatus(JSON.stringify(status))).toBeUndefined();
  });

  test("throws for text that is not JSON", () => {
    expect.hasAssertions();

    expect(() => readPersonaStatus("not json")).toThrowErrorMatchingInlineSnapshot(
      `[SyntaxError: Unexpected token 'o', "not json" is not valid JSON]`,
    );
  });
});
