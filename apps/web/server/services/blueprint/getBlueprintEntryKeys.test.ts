import { getBlueprintEntryKeys } from "#server/services/blueprint/getBlueprintEntryKeys";
import { MAX_BLUEPRINT_KEY_LENGTH } from "#shared/services/resource/blueprint/constants";
import { RESOURCE_NAME_MAX_LENGTH } from "@esposter/db-schema";
import { describe, expect, test } from "vitest";

describe(getBlueprintEntryKeys, () => {
  test("kebab-cases names and disambiguates collisions", () => {
    expect.hasAssertions();

    expect(getBlueprintEntryKeys(["A B", "A B", "C"])).toStrictEqual(["a-b", "a-b-2", "c"]);
  });

  test("bumps a suffixed key past another name's natural key", () => {
    expect.hasAssertions();

    expect(getBlueprintEntryKeys(["A B", "A B", "A B 2"])).toStrictEqual(["a-b", "a-b-2", "a-b-2-2"]);
  });

  test("clamps a kebab-cased key that outgrew the manifest's own bound", () => {
    expect.hasAssertions();

    // Kebab-casing inserts a separator per word boundary, so an alternating-case name legal as a resource
    // Name produces a key longer than itself — and one over the bound writes an unreadable manifest
    const name = "Ab".repeat(RESOURCE_NAME_MAX_LENGTH / 2);
    const [key, suffixedKey] = getBlueprintEntryKeys([name, name]);

    expect(key).toStrictEqual(
      "ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-a",
    );
    expect(suffixedKey).toStrictEqual(
      "ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-ab-2",
    );
  });

  test("bumps a natural key claimed by an earlier suffixed key", () => {
    expect.hasAssertions();

    expect(getBlueprintEntryKeys(["A B 2", "A B", "A B"])).toStrictEqual(["a-b-2", "a-b", "a-b-3"]);
  });
});
