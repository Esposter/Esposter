import { parseConvertedClip } from "#src/services/genshinAssets/interface/parseConvertedClip";
import { describe, expect, test } from "vitest";

describe(parseConvertedClip, () => {
  test("reads a clip's name, its transform curves by attribute, its floats without one, and each path hashed", () => {
    expect.hasAssertions();

    const text = [
      "AnimationClip:",
      "  m_Name: Clip",
      "  m_RotationCurves:",
      "  - curve:",
      "      serializedVersion: 2",
      "      m_Curve:",
      "      - serializedVersion: 2",
      "        time: 0",
      "        value: {x: 0, y: 0, z: 0, w: 1}",
      "        inSlope: {x: 0, y: 0, z: 0, w: 0}",
      "    path: Bip001",
      "  m_FloatCurves:",
      "  - curve:",
      "      m_Curve:",
      "      - serializedVersion: 2",
      "        time: 0.5",
      "        value: 2.5",
      "    path: path_7",
      "    attribute: MotionT.x",
      "  m_PPtrCurves: []",
    ].join("\n");

    expect(parseConvertedClip(text)).toStrictEqual({
      curves: [
        { attribute: 2, keys: [{ time: 0, values: [0, 0, 0, 1] }], pathHash: 2797366333 },
        { keys: [{ time: 0.5, values: [2.5] }], pathHash: 7 },
      ],
      name: "Clip",
    });
  });
});
