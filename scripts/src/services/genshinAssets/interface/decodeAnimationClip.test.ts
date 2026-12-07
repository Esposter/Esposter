import type { ConvertedClip } from "#src/models/genshinAssets/interface/ConvertedClip";
import type { ExportedAnimationClip } from "#src/models/genshinAssets/interface/ExportedAnimationClip";

import { decodeAnimationClip } from "#src/services/genshinAssets/interface/decodeAnimationClip";
import { describe, expect, test } from "vitest";

describe(decodeAnimationClip, () => {
  test("numbers curves across the dense and constant parts in binding order, a Transform's scale taking three", () => {
    expect.hasAssertions();

    const clip: ExportedAnimationClip = {
      m_ClipBindingConstant: {
        genericBindings: [
          { attribute: 3, path: 0, typeID: "Transform" },
          { attribute: 1, path: 7, typeID: "CanvasGroup" },
        ],
      },
      m_MuscleClip: {
        m_Clip: {
          m_ConstantClip: { data: [1, 1, 1] },
          m_DenseClip: { m_BeginTime: 0, m_CurveCount: 1, m_FrameCount: 2, m_SampleArray: [2, 3], m_SampleRate: 1 },
          m_StreamedClip: { curveCount: 0, data: [] },
        },
        m_StartTime: 0,
        m_StopTime: 1,
      },
      m_Name: "",
    };

    expect(decodeAnimationClip(clip, 1, (hash) => (hash === 1 ? "m_Alpha" : String(hash))).curves).toStrictEqual([
      { component: "x", path: "0", pathHash: 0, property: "scale", samples: [2, 3], type: "Transform" },
      { component: "y", path: "0", pathHash: 0, property: "scale", samples: [1, 1], type: "Transform" },
      { component: "z", path: "0", pathHash: 0, property: "scale", samples: [1, 1], type: "Transform" },
      { component: "", path: "7", pathHash: 7, property: "m_Alpha", samples: [1, 1], type: "CanvasGroup" },
    ]);
  });

  test("leaves an ACL-compressed clip's curves undecoded when no converted clip is given, so none reads as a held zero", () => {
    expect.hasAssertions();

    const clip: ExportedAnimationClip = {
      m_ClipBindingConstant: { genericBindings: [{ attribute: 1, path: 0, typeID: "Transform" }] },
      m_MuscleClip: {
        m_Clip: {
          m_ACLClip: { IsSet: true },
          m_ConstantClip: { data: [] },
          m_DenseClip: { m_BeginTime: 0, m_CurveCount: 0, m_FrameCount: 0, m_SampleArray: [], m_SampleRate: 1 },
          m_StreamedClip: { curveCount: 0, data: [] },
        },
        m_StartTime: 0,
        m_StopTime: 1,
      },
      m_Name: "",
    };

    expect(decodeAnimationClip(clip, 1, String).curves).toStrictEqual([
      { component: "x", path: "0", pathHash: 0, property: "position", samples: [], type: "Transform" },
      { component: "y", path: "0", pathHash: 0, property: "position", samples: [], type: "Transform" },
      { component: "z", path: "0", pathHash: 0, property: "position", samples: [], type: "Transform" },
    ]);
  });

  test("samples an ACL-compressed clip's curves from its converted clip, a float matched by its place among its path's floats", () => {
    expect.hasAssertions();

    const clip: ExportedAnimationClip = {
      m_ClipBindingConstant: {
        genericBindings: [
          { attribute: 2, path: 5, typeID: "Transform" },
          { attribute: 1, path: 5, typeID: "Animator" },
          { attribute: 2, path: 5, typeID: "Animator" },
        ],
      },
      m_MuscleClip: {
        m_Clip: {
          m_ACLClip: { IsSet: true },
          m_ConstantClip: { data: [] },
          m_DenseClip: { m_BeginTime: 0, m_CurveCount: 0, m_FrameCount: 0, m_SampleArray: [], m_SampleRate: 1 },
          m_StreamedClip: { curveCount: 0, data: [] },
        },
        m_StartTime: 0,
        m_StopTime: 1,
      },
      m_Name: "",
    };
    const convertedClip: ConvertedClip = {
      curves: [
        {
          attribute: 2,
          keys: [
            { time: 0, values: [0, 0, 0, 1] },
            { time: 1, values: [0.5, 0, 0, 1] },
          ],
          pathHash: 5,
        },
        {
          keys: [
            { time: 0, values: [3] },
            { time: 1, values: [4] },
          ],
          pathHash: 5,
        },
        {
          keys: [
            { time: 0, values: [6] },
            { time: 1, values: [7] },
          ],
          pathHash: 5,
        },
      ],
      name: "",
    };

    expect(
      decodeAnimationClip(clip, 1, (hash) => (hash === 1 ? "MotionT.x" : String(hash)), convertedClip).curves,
    ).toStrictEqual([
      { component: "x", path: "5", pathHash: 5, property: "rotation", samples: [0, 0.5], type: "Transform" },
      { component: "y", path: "5", pathHash: 5, property: "rotation", samples: [0, 0], type: "Transform" },
      { component: "z", path: "5", pathHash: 5, property: "rotation", samples: [0, 0], type: "Transform" },
      { component: "w", path: "5", pathHash: 5, property: "rotation", samples: [1, 1], type: "Transform" },
      { component: "", path: "5", pathHash: 5, property: "MotionT.x", samples: [3, 4], type: "Animator" },
      { component: "", path: "5", pathHash: 5, property: "2", samples: [6, 7], type: "Animator" },
    ]);
  });

  test("leaves a converted curve with no keys undecoded, so it never reads as a held zero", () => {
    expect.hasAssertions();

    const clip: ExportedAnimationClip = {
      m_ClipBindingConstant: { genericBindings: [{ attribute: 2, path: 5, typeID: "Transform" }] },
      m_MuscleClip: {
        m_Clip: {
          m_ACLClip: { IsSet: true },
          m_ConstantClip: { data: [] },
          m_DenseClip: { m_BeginTime: 0, m_CurveCount: 0, m_FrameCount: 0, m_SampleArray: [], m_SampleRate: 1 },
          m_StreamedClip: { curveCount: 0, data: [] },
        },
        m_StartTime: 0,
        m_StopTime: 1,
      },
      m_Name: "",
    };
    const convertedClip: ConvertedClip = { curves: [{ attribute: 2, keys: [], pathHash: 5 }], name: "" };

    expect(decodeAnimationClip(clip, 1, String, convertedClip).curves.map(({ samples }) => samples)).toStrictEqual([
      [],
      [],
      [],
      [],
    ]);
  });
});
