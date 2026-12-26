import { selectStreamedMeshNames } from "#src/services/genshinAssets/shared/selectStreamedMeshNames";
import { describe, expect, test } from "vitest";

describe(selectStreamedMeshNames, () => {
  const part = "Property_Prop_Teleport_02";
  const fine = `${part}_Lod0`;
  const coarse = `${part}_Lod2`;

  test("an object drawing a coarser level of its own part streams the mesh it is named for", () => {
    expect.hasAssertions();

    expect(selectStreamedMeshNames([part, fine, coarse], [coarse])).toStrictEqual(new Set([fine]));
  });

  test("an object whose own mesh is drawn streams nothing", () => {
    expect.hasAssertions();

    expect(selectStreamedMeshNames([fine, coarse], [fine, coarse])).toStrictEqual(new Set());
  });
});
