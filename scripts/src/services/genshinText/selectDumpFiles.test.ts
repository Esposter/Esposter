import type { DumpFile } from "#src/models/genshinText/DumpFile";

import { selectDumpFiles } from "#src/services/genshinText/selectDumpFiles";
import { describe, expect, test } from "vitest";

describe(selectDumpFiles, () => {
  const HELD_PATH = "a";
  const CHANGED_PATH = "b";
  const MISSING_PATH = "c";
  const SHA = "a";
  const remoteFiles: DumpFile[] = [
    { path: HELD_PATH, sha: SHA },
    { path: CHANGED_PATH, sha: SHA },
    { path: MISSING_PATH, sha: SHA },
  ];

  test("keeps a file held with the remote's content and selects the one held with other content or not held", () => {
    expect.hasAssertions();

    expect(
      selectDumpFiles(
        remoteFiles,
        new Map([
          [CHANGED_PATH, "b"],
          [HELD_PATH, SHA],
        ]),
      ),
    ).toStrictEqual([
      { path: CHANGED_PATH, sha: SHA },
      { path: MISSING_PATH, sha: SHA },
    ]);
  });
});
