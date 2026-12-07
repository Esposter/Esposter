import type { ConvertedClip } from "#src/models/genshinAssets/interface/ConvertedClip";
import type { ConvertedClipCurve } from "#src/models/genshinAssets/interface/ConvertedClipCurve";
import type { ConvertedClipKey } from "#src/models/genshinAssets/interface/ConvertedClipKey";

import { crc32 } from "node:zlib";

// The attribute each transform section's curves move
const TRANSFORM_SECTION_ATTRIBUTES: Record<string, number> = {
  m_EulerCurves: 4,
  m_PositionCurves: 1,
  m_RotationCurves: 2,
  m_ScaleCurves: 3,
};
// The sections holding curves: the transforms' and the floats'. The PPtr curves are another section, and are not read
const CURVE_SECTIONS = new Set([...Object.keys(TRANSFORM_SECTION_ATTRIBUTES), "m_FloatCurves"]);
// A path AnimeStudio cannot name from the animator's paths is written as `path_` and its CRC32 in decimal
const UNNAMED_PATH_REGEX = /^path_(?<crc>\d{1,10})$/u;
// A path's CRC32, the hash a binding names it by, which an unnamed path already is
const hashPath = (path: string): number => {
  const unnamed = UNNAMED_PATH_REGEX.exec(path)?.groups?.crc;
  return unnamed === undefined ? crc32(path) : Number(unnamed);
};
// A vector's components in the order written as `{x: 1, y: 2}`, or a float's single value
const parseValues = (raw: string): number[] =>
  raw.startsWith("{")
    ? Array.from(raw.matchAll(/: (?<component>[^,}]+)/gu), ({ groups }) => Number(groups?.component))
    : [Number(raw)];
// Reads the Unity YAML a clip's Convert export writes, line by line, since AnimeStudio writes one fixed layout: a
// Section's curves each start at `  - curve:`, their keys are the `time` and `value` lines at eight spaces, and each
// Curve's path follows its keys at four. The clip's name is the top level's `m_Name`
export const parseConvertedClip = (text: string): ConvertedClip => {
  const curves: ConvertedClipCurve[] = [];
  let name = "";
  let section = "";
  let curve: ConvertedClipCurve | undefined;
  let time = 0;
  for (const line of text.split("\n")) {
    const nameMatch = /^ {2}m_Name: (?<name>.*)$/u.exec(line);
    if (nameMatch) {
      name = nameMatch.groups?.name || "";
      continue;
    }

    const sectionMatch = /^ {2}(?<section>m_\w+):/u.exec(line);
    if (sectionMatch) {
      section = sectionMatch.groups?.section || "";
      curve = undefined;
      continue;
    }

    if (line === "  - curve:" && CURVE_SECTIONS.has(section)) {
      const attribute = TRANSFORM_SECTION_ATTRIBUTES[section];
      curve = { keys: [], pathHash: 0, ...(attribute === undefined ? {} : { attribute }) };
      curves.push(curve);
      continue;
    }

    const pathMatch = /^ {4}path:(?: (?<path>.*))?$/u.exec(line);
    if (pathMatch && curve) {
      curve.pathHash = hashPath(pathMatch.groups?.path || "");
      continue;
    }

    const timeMatch = /^ {8}time: (?<time>.*)$/u.exec(line);
    if (timeMatch) {
      time = Number(timeMatch.groups?.time);
      continue;
    }

    const valueMatch = /^ {8}value: (?<value>.*)$/u.exec(line);
    if (valueMatch && curve) {
      const key: ConvertedClipKey = { time, values: parseValues(valueMatch.groups?.value || "") };
      curve.keys.push(key);
    }
  }
  return { curves, name };
};
