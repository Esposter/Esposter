import { parityRecordManifestRowSchema } from "#src/models/genshinParity/reference/ParityRecordManifestRow";
import { describe, expect, test } from "vitest";

describe("parityRecordManifestRowSchema", () => {
  test("refuses a path that climbs out of the parity folder", () => {
    expect.hasAssertions();

    const HASH = "0".repeat(64);
    const result = parityRecordManifestRowSchema.safeParse({
      bytes: 1,
      path: "../escape.json",
      sha256: HASH,
      sourceFormat: "json",
    });

    expect(result.error?.issues.map(({ message }) => message)).toStrictEqual([
      "climbs out of the parity folder, so a record has no place to restore it to",
    ]);
  });
});
