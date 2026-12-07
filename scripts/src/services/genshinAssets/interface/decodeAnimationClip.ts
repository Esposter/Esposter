import type { ConvertedClip } from "#src/models/genshinAssets/interface/ConvertedClip";
import type { ConvertedClipCurve } from "#src/models/genshinAssets/interface/ConvertedClipCurve";
import type { ExportedAnimationClip } from "#src/models/genshinAssets/interface/ExportedAnimationClip";
import type { ExportedGenericBinding } from "#src/models/genshinAssets/interface/ExportedGenericBinding";
import type { DecodedCurve } from "#src/models/genshinAssets/shared/DecodedCurve";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { evaluateStreamedCurve } from "#src/services/genshinAssets/interface/evaluateStreamedCurve";
import { parseStreamedClipKeys } from "#src/services/genshinAssets/interface/parseStreamedClipKeys";

// A Transform's properties by the attribute its binding names them with, and the components each takes one curve for
const AttributeTransformPropertyMap: Record<number, { components: string[]; property: string }> = {
  1: { components: ["x", "y", "z"], property: "position" },
  2: { components: ["x", "y", "z", "w"], property: "rotation" },
  3: { components: ["x", "y", "z"], property: "scale" },
  4: { components: ["x", "y", "z"], property: "euler" },
};
// The order a vector's components are written in, its values taken by their index in it
const VECTOR_COMPONENTS = ["x", "y", "z", "w"];
// An ACL-compressed curve's value at each time, a vector's component or a float's value.
// The Convert export writes a key at every frame in time order, so the nearest key moves forward as the times ascend.
// A binding with no converted curve, or a converted curve with no keys, carries no samples, so a curve with none is
// Never a held zero.
const sampleConvertedCurve = (curve: ConvertedClipCurve | undefined, component: string, times: number[]): number[] => {
  if (!curve || curve.keys.length === 0) return [];
  const { keys } = curve;
  const valueIndex = Math.max(VECTOR_COMPONENTS.indexOf(component), 0);
  let nearest = 0;
  return times.map((time) => {
    const distance = (index: number) => Math.abs((keys[index]?.time ?? Infinity) - time);
    while (distance(nearest + 1) < distance(nearest)) nearest++;
    return keys[nearest]?.values[valueIndex] ?? 0;
  });
};
// Finds the converted curve each binding reads.
// A transform's is found by its path and attribute, and a float's by its path and its place among that path's floats.
// A float's binding names it by a hash the export does not write.
// A PPtr binding has none, as the export writes its curves apart from the floats..
const createConvertedCurveFinder = (curves: readonly ConvertedClipCurve[]) => {
  const transformCurves = new Map<string, ConvertedClipCurve>();
  const floatCurves = new Map<number, ConvertedClipCurve[]>();
  for (const curve of curves) {
    if (curve.attribute === undefined) {
      floatCurves.set(curve.pathHash, [...(floatCurves.get(curve.pathHash) ?? []), curve]);
      continue;
    }
    transformCurves.set(`${curve.pathHash}:${curve.attribute}`, curve);
  }
  const floatCounts = new Map<number, number>();
  return ({ attribute, isPPtrCurve, path, typeID }: ExportedGenericBinding): ConvertedClipCurve | undefined => {
    if (isPPtrCurve) return undefined;
    if (typeID === AssetType.Transform) return transformCurves.get(`${path}:${attribute}`);
    const ordinal = floatCounts.get(path) ?? 0;
    floatCounts.set(path, ordinal + 1);
    return floatCurves.get(path)?.[ordinal];
  };
};
// A clip decoded into curves sampled at the rate given over its span: its bindings expanded into one curve a component
// (a Transform's position, rotation, scale or Euler angles taking a curve each), numbered across its streamed, dense
// And constant curves in that order. An ACL-compressed clip's curves are read from its converted clip.
// Without that clip they carry no samples. The export decodes it.
// A property or path is named by `resolveName` where its CRC32 resolves
export const decodeAnimationClip = (
  clip: ExportedAnimationClip,
  sampleRate: number,
  resolveName: (hash: number) => string,
  convertedClip?: ConvertedClip,
): { curves: DecodedCurve[]; duration: number } => {
  const { m_Clip, m_StartTime, m_StopTime } = clip.m_MuscleClip;
  const { m_ACLClip, m_ConstantClip, m_DenseClip, m_StreamedClip } = "data" in m_Clip ? m_Clip.data : m_Clip;
  const duration = m_StopTime - m_StartTime;
  const sampleCount = Math.max(Math.round(duration * sampleRate), 0) + 1;
  const times = Array.from({ length: sampleCount }, (_value, index) => m_StartTime + index / sampleRate);
  const streamedKeys = parseStreamedClipKeys(m_StreamedClip.data);
  const streamedCount = m_StreamedClip.curveCount;
  const denseCount = m_DenseClip.m_CurveCount;
  const sampleCurve = (index: number): number[] => {
    if (index < streamedCount) return times.map((time) => evaluateStreamedCurve(streamedKeys.get(index) ?? [], time));
    if (index < streamedCount + denseCount) {
      const denseIndex = index - streamedCount;
      return times.map((time) => {
        const frame = Math.min(
          Math.max(Math.round((time - m_DenseClip.m_BeginTime) * m_DenseClip.m_SampleRate), 0),
          m_DenseClip.m_FrameCount - 1,
        );
        return m_DenseClip.m_SampleArray[frame * denseCount + denseIndex] ?? 0;
      });
    }
    const value = m_ConstantClip.data[index - streamedCount - denseCount] ?? 0;
    return times.map(() => value);
  };
  const findConvertedCurve =
    m_ACLClip?.IsSet && convertedClip ? createConvertedCurveFinder(convertedClip.curves) : undefined;
  const curves: DecodedCurve[] = [];
  for (const binding of clip.m_ClipBindingConstant.genericBindings) {
    const { attribute, path, typeID } = binding;
    const transformProperty = typeID === AssetType.Transform ? AttributeTransformPropertyMap[attribute] : undefined;
    const components = transformProperty?.components ?? [""];
    const property = transformProperty?.property ?? resolveName(attribute);
    const convertedCurve = findConvertedCurve?.(binding);
    for (const component of components)
      curves.push({
        component,
        path: resolveName(path),
        pathHash: path,
        property,
        samples: m_ACLClip?.IsSet ? sampleConvertedCurve(convertedCurve, component, times) : sampleCurve(curves.length),
        type: typeID,
      });
  }
  return { curves, duration };
};
