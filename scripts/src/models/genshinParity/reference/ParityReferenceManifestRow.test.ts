import { ParityReferenceKind } from "#src/models/genshinParity/reference/ParityReferenceKind";
import { parityReferenceManifestRowSchema } from "#src/models/genshinParity/reference/ParityReferenceManifestRow";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { describe, expect, test } from "vitest";

describe("parityReferenceManifestRowSchema", () => {
  test("refuses an id that climbs out of the parity folder", () => {
    expect.hasAssertions();

    const HASH = "0".repeat(64);
    const result = parityReferenceManifestRowSchema.safeParse({
      attribution: {},
      bytes: 1,
      capturedAt: new Date(0).toISOString(),
      height: 1,
      id: `../${TEST_FILENAME}`,
      kind: ParityReferenceKind.Other,
      sha256: HASH,
      sourceFormat: "png",
      width: 1,
    });

    expect(result.error?.issues.map(({ message }) => message)).toStrictEqual([
      "climbs out of the parity folder, so it has no place inside it",
    ]);
  });
});
