import { checkIsStreamedMesh } from "#src/services/genshinAssets/shared/checkIsStreamedMesh";
import { describe, expect, test } from "vitest";

describe(checkIsStreamedMesh, () => {
  test.each([
    ["Property_Prop_Teleport_02_Lod0", "Property_Prop_Teleport_02_Lod2", true],
    ["Property_Prop_Teleport_02_Lod2", "Property_Prop_Teleport_02_Lod2", false],
    ["Property_Prop_Teleport_01_Lod0", "Property_Prop_Teleport_02_Lod2", false],
    ["Property_Prop_Teleport_02", "Property_Prop_Teleport_02_Lod2", false],
  ])("the object %s naming the mesh %s streams a finer one: %s", (objectName, mesh, isStreamed) => {
    expect.hasAssertions();

    expect(checkIsStreamedMesh(objectName, mesh)).toBe(isStreamed);
  });
});
