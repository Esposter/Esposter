import type { RunFitEntry } from "#src/models/genshinAssets/fit/RunFitEntry";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { CharacterMotionRecord } from "genshin-world";

import { MOTION_TOLERANCE } from "#src/services/genshinAssets/fit/constants";
import { fitMotionLoop } from "#src/services/genshinAssets/fit/fitMotionLoop";
import { readBoneFrames } from "#src/services/genshinAssets/fit/readBoneFrames";
import { sampleMotionKnots } from "#src/services/genshinAssets/fit/sampleMotionKnots";
import { readSkeletonPaths } from "#src/services/genshinAssets/interface/readSkeletonPaths";
import { DerivedAssetComponentMap } from "#src/services/genshinAssets/shared/DerivedAssetComponentMap";
import { formatRoundedValue } from "#src/services/genshinAssets/shared/formatRoundedValue";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readComponentClips } from "#src/services/genshinAssets/shared/readComponentClips";
import { readGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";
import { readVouchedProvenance } from "#src/services/provenance/readVouchedProvenance";
import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import { GameDataset } from "genshin-world/definitions";
import { join } from "node:path";

// A clip's bone path names a rig bone when it is the end of that bone's path in the rig, since a clip's paths start below
// The animator, which sits above the rig's root bone
const checkIsRigBone = (path: string, rigPaths: readonly string[]): boolean =>
  rigPaths.some((rigPath) => rigPath === path || rigPath.endsWith(`/${path}`));
// A component's motion, fitted from the clips `clips` decoded for it: each clip's bone tracks sampled at the fewest knots
// The tolerance allows, published as one record under the component's key. The entry is named for that key, so `--only`
// Selects it by the record it publishes
export const createCharacterMotionEntry = (component: DerivedAssetComponent): RunFitEntry => {
  const key = `${GameDataset.Characters}/motion/${component}`;
  return [
    key,
    async () => {
      const { root } = getComponentDirectory(component);
      await readVouchedProvenance(join(root, "clips"), await readGameVersion());
      const { clipSkeleton } = DerivedAssetComponentMap[component];
      if (!clipSkeleton)
        throw new InvalidOperationError(Operation.Read, component, "names no skeleton to name its clips' bones by");
      const rigPaths = await readSkeletonPaths(clipSkeleton);
      const clipFits = (await readComponentClips(component)).map((clip) => {
        const frames = readBoneFrames(clip);
        const frameCount = takeOne(Object.values(frames)).position.length;
        return {
          clip,
          fitted: fitMotionLoop(frames, MOTION_TOLERANCE),
          rawBones: sampleMotionKnots(frames, frameCount - 1),
        };
      });
      const record: CharacterMotionRecord = Object.fromEntries(
        clipFits.map(({ clip, fitted }) => [clip.name, { bones: fitted.bones, duration: clip.duration }]),
      );
      const rawRecord: CharacterMotionRecord = Object.fromEntries(
        clipFits.map(({ clip, rawBones }) => [clip.name, { bones: rawBones, duration: clip.duration }]),
      );
      const bonePaths = [...new Set(clipFits.flatMap(({ fitted }) => Object.keys(fitted.bones)))];
      const unmatchedPaths = bonePaths.filter((path) => !checkIsRigBone(path, rigPaths));
      const notes = [
        ...clipFits.map(({ clip, fitted: { error, knotCount } }) => {
          const rotation = `rotation worst ${formatRoundedValue(error.worstRotationDegrees)} degrees at ${error.worstRotationBone} (mean ${formatRoundedValue(error.meanRotationDegrees)})`;
          const position = `position worst ${formatRoundedValue(error.worstPositionMetres * 1000)} mm at ${error.worstPositionBone} (mean ${formatRoundedValue(error.meanPositionMetres * 1000)})`;
          return `${clip.name}: ${knotCount} knots, ${rotation}, ${position}`;
        }),
        `${bonePaths.length} bone paths covered of ${rigPaths.length} in ${clipSkeleton},${unmatchedPaths.length} naming no rig bone${unmatchedPaths.length > 0 ? `: ${unmatchedPaths.join(", ")}` : ""}`,
        `${key}: ${Buffer.byteLength(JSON.stringify(record))} bytes as JSON, against ${Buffer.byteLength(JSON.stringify(rawRecord))} bytes for every decoded frame`,
      ];
      return { notes, objects: { [key]: record } };
    },
  ];
};
