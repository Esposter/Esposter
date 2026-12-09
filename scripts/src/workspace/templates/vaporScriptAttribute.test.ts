import { readTrackedFiles } from "#src/services/sweeps/ledgerCoverage/readTrackedFiles";
import { findVaporMarkedFiles } from "#src/services/vue/findVaporMarkedFiles";
import { readRepositoryFile } from "#src/workspace/readRepositoryFile.test";
import { describe, expect, test } from "vitest";

// Vapor is switched by the package's or the app's option, never by a component's own marker, so no single-file component
// in the repository may name `vapor` on its script block. Oxlint reads a component's script and not its opening tag, and
// no Vize rule names the marker, so the scan is the enforcer.
describe("vaporScriptAttribute", () => {
  test("the scan passes when no component names vapor", () => {
    expect.hasAssertions();

    expect(findVaporMarkedFiles(readTrackedFiles(), readRepositoryFile)).toStrictEqual([]);
  });
});
