import { ChangeStatus } from "#src/models/queue/ChangeStatus";
import { parseNameStatus } from "#src/services/queue/parseNameStatus";
import { describe, expect, test } from "vitest";

describe(parseNameStatus, () => {
  test("pairs each NUL-separated status with the path it names", () => {
    expect.hasAssertions();

    expect(parseNameStatus("A\0a\0M\0b\0D\0c\0")).toStrictEqual([
      { path: "a", status: ChangeStatus.Added },
      { path: "b", status: ChangeStatus.Modified },
      { path: "c", status: ChangeStatus.Deleted },
    ]);
  });

  test("reads an empty listing as no changes", () => {
    expect.hasAssertions();

    expect(parseNameStatus("")).toStrictEqual([]);
  });
});
