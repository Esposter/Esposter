import { ToonNodeMaterial } from "#src/models/nodes/ToonNodeMaterial";
import { checkIsOutlined } from "#src/nodes/checkIsOutlined";
import { MeshBasicMaterial, MeshToonMaterial } from "three";
import { describe, expect, test } from "vitest";

describe(checkIsOutlined, () => {
  test.each([
    ["a toon material", new MeshToonMaterial(), true],
    ["a toon material drawn with an outline", new ToonNodeMaterial({}, true), true],
    ["a toon material drawn without one", new ToonNodeMaterial({}, false), false],
    ["a toon material drawn as a wireframe", new MeshToonMaterial({ wireframe: true }), false],
    ["a material that is not toon", new MeshBasicMaterial(), false],
  ])("%s", (_title, material, isOutlined) => {
    expect.hasAssertions();

    expect(checkIsOutlined(material)).toBe(isOutlined);
  });
});
