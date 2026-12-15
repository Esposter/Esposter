import { getDuplicateNoteFindings } from "#src/services/precheck/getDuplicateNoteFindings";
import { describe, expect, test } from "vitest";

describe(getDuplicateNoteFindings, () => {
  test("a note two rows carry word for word is a finding, and distinct notes are not", () => {
    expect.hasAssertions();
    expect(
      getDuplicateNoteFindings(
        "q.md",
        "| Unit | Notes |\n| --- | --- |\n| `a` | note |\n| `b` | note |\n| `c` | other |\n| `d` |  |\n| `e` |  |\n",
      ),
    ).toStrictEqual(['duplicate note in q.md: 2 rows carry "note", so one row names all their paths']);
  });
});
