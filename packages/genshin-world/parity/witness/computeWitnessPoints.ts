import type { SceneWitness } from "#src/models/scene/SceneWitness";

import { readWitnessPlacements } from "#parity/witness/readWitnessPlacements";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { Vector3 } from "three";

// Each landmark's place in the world as the witness draws it, in three's axes: a share of its part's bounding box along
// Each axis (0 its least corner, 1 its greatest), the part named by its mesh: the placement of it standing nearest the
// Point given, or the first drawn
export const computeWitnessPoints = (
  { parts }: SceneWitness,
  landmarks: readonly { mesh: string; near?: [number, number, number]; share: [number, number, number] }[],
): [number, number, number][] => {
  parts.updateWorldMatrix(true, true);
  const placements = parts.children.flatMap((familyGroup) => readWitnessPlacements(familyGroup));
  return landmarks.map(({ mesh, near, share }) => {
    const candidates = placements.filter((placement) => placement.mesh === mesh);
    const nearPoint = near ? new Vector3(...near) : undefined;
    const placement = nearPoint
      ? candidates.toSorted(
          (firstPlacement, secondPlacement) =>
            firstPlacement.position.distanceTo(nearPoint) - secondPlacement.position.distanceTo(nearPoint),
        )[0]
      : candidates[0];
    if (!placement) throw new InvalidOperationError(Operation.Read, mesh, "not a part the witness draws");
    const { max, min } = placement.box;
    return new Vector3(...share).multiply(max.clone().sub(min)).add(min).toArray();
  });
};
