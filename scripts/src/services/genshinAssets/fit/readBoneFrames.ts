import type { DecodedClip } from "#src/models/genshinAssets/shared/DecodedClip";
import type { DecodedCurve } from "#src/models/genshinAssets/shared/DecodedCurve";
import type { CharacterMotionTrack } from "genshin-world";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";

// The Transform properties a bone's track holds, each a vector of its curves' components in the order they are written
const TRACK_PROPERTIES: readonly string[] = ["position", "rotation", "scale"];
// Each frame's values of one property, its components taken in the order the clip's curves name them
const toFrames = (curves: DecodedCurve[]): number[][] =>
  Array.from({ length: takeOne(curves).samples.length }, (_value, frame) =>
    curves.map(({ samples }) => takeOne(samples, frame)),
  );
// The number of decoded frames a clip's bone tracks hold, every bone's position track being the same length
export const countBoneFrames = (frames: Record<string, CharacterMotionTrack>): number =>
  takeOne(Object.values(frames)).position.length;
// Every bone the clip moves, as its position, rotation and scale at each decoded frame. A bone the clip moves in only
// Some of them is refused: the bind pose is not decoded, so the rest of its track would be a value made up here
export const readBoneFrames = ({ curves, name }: DecodedClip): Record<string, CharacterMotionTrack> => {
  const transformCurves = curves.filter(({ type }) => type === AssetType.Transform);
  if (transformCurves.length === 0) throw new InvalidOperationError(Operation.Read, name, "moves no bone");
  return Object.fromEntries(
    Object.entries(Object.groupBy(transformCurves, ({ path }) => path)).map(([bone, boneCurves = []]) => {
      const propertyCurves = Object.groupBy(boneCurves, ({ property }) => property);
      for (const property of Object.keys(propertyCurves))
        if (!TRACK_PROPERTIES.includes(property))
          throw new InvalidOperationError(Operation.Read, bone, `moves its ${property}, which no track holds`);
      if (boneCurves.some(({ samples }) => samples.length === 0))
        throw new InvalidOperationError(Operation.Read, bone, `has a curve with no samples in ${name}`);
      const track = TRACK_PROPERTIES.map((property) => {
        const curvesOfProperty = propertyCurves[property];
        if (!curvesOfProperty) throw new InvalidOperationError(Operation.Read, bone, `moves no ${property} in ${name}`);
        return toFrames(curvesOfProperty);
      });
      return [bone, { position: takeOne(track, 0), rotation: takeOne(track, 1), scale: takeOne(track, 2) }];
    }),
  );
};
