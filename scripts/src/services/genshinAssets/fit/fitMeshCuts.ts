import type { FaceColourReader } from "#src/models/genshinAssets/fit/FaceColourReader";
import type { Vector } from "#src/models/shared/Vector";
import type { StatueSection, StatueStack } from "genshin-engine";

import { castContourRay } from "#src/services/genshinAssets/fit/castContourRay";
import { computeContourSpread } from "#src/services/genshinAssets/fit/computeContourSpread";
import { FULL_TURN } from "#src/services/genshinAssets/fit/constants";
import { numberMeshEdges } from "#src/services/genshinAssets/fit/numberMeshEdges";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { traceContourRuns } from "#src/services/genshinAssets/fit/traceContourRuns";
import {
  WEAPON_ANGLE_COUNT,
  WEAPON_DECIMALS,
  WEAPON_MIN_RADIUS,
  WEAPON_MIN_SECTION_COUNT,
  WEAPON_MIN_SECTION_HEIGHT,
  WEAPON_SECTION_HEIGHT,
} from "#src/services/genshinAssets/shared/constants";
import { Color, Matrix4, Quaternion, Triangle, Vector3 } from "three";

// A mesh as the statue kit's stacks along one axis, read off the mesh itself and not off points spread over it: it is
// Cut level at each section's middle, where the kit stands the section's ring, and each run of its contours
// (`traceContourRuns`) is a stack, turned so its first angle faces the way it spreads widest. A ring's radius at an
// Angle is where the contour is met from its centre, and its colour what `readFaceColour` reads at that very point
export const fitMeshCuts = (
  vertices: readonly Vector[],
  faces: readonly Vector[],
  axis: Vector3,
  readFaceColour: FaceColourReader,
): StatueStack[] => {
  const along = axis.clone().normalize();
  // Any direction square to the axis will do, since each stack is turned to its own widest
  const least = along.toArray().reduce((lowest, value, index, values) => {
    const lowestValue = values[lowest] ?? 0;
    return Math.abs(value) < Math.abs(lowestValue) ? index : lowest;
  }, 0);
  const across = new Vector3().setComponent(least, 1).cross(along).normalize();
  const third = across.clone().cross(along);
  const point = new Vector3();
  const locals = vertices.map((vertex): Vector => {
    point.set(...vertex);
    return [point.dot(along), point.dot(across), point.dot(third)];
  });
  const mesh = { ...numberMeshEdges(vertices, faces), vertices: locals };
  let [foot, head] = [Infinity, -Infinity];
  for (const corner of mesh.faces.flat()) {
    const [height] = locals[corner] ?? [0];
    foot = Math.min(foot, height);
    head = Math.max(head, height);
  }
  // A section's height is whole at the decimals a record keeps, so a tall stack's many sections add up to no drift, and
  // The sections overrun or fall short of both ends alike rather than being squeezed to fit
  const height =
    roundFitted(Math.min(WEAPON_SECTION_HEIGHT, (head - foot) / WEAPON_MIN_SECTION_COUNT), WEAPON_DECIMALS) ||
    WEAPON_MIN_SECTION_HEIGHT;
  const sectionCount = Math.max(1, Math.round((head - foot) / height));
  const start = (foot + head - sectionCount * height) / 2;
  const heights = Array.from({ length: sectionCount }, (_height, index) => start + (index + 0.5) * height);
  const triangle = new Triangle();
  const colour = new Color();
  return traceContourRuns(mesh, heights).map((run) => {
    const { centres, turn } = computeContourSpread(run.contours);
    const [cosine, sine] = [Math.cos(turn), Math.sin(turn)];
    const turnedAcross = across.clone().multiplyScalar(cosine).addScaledVector(third, sine);
    const turnedThird = turnedAcross.clone().cross(along);
    const position = along.clone().multiplyScalar(start + run.start * height);
    const sections = run.contours.map((contour, index): StatueSection => {
      const centre = centres[index] ?? { x: 0, z: 0 };
      const colors: number[] = [];
      const radii: number[] = [];
      for (let angle = 0; angle < WEAPON_ANGLE_COUNT; angle++) {
        const angleTurn = turn + (angle / WEAPON_ANGLE_COUNT) * FULL_TURN;
        const met = castContourRay(contour, centre, angleTurn);
        const face = contour.faces[met?.edge ?? 0] ?? 0;
        const corner = met
          ? { x: centre.x + met.reach * Math.cos(angleTurn), z: centre.z + met.reach * Math.sin(angleTurn) }
          : (contour.corners[0] ?? centre);
        point.set(heights[run.start + index] ?? 0, corner.x, corner.z);
        const [first, second, last] = (mesh.faces[face] ?? [0, 0, 0]).map(
          (vertex) => new Vector3(...(locals[vertex] ?? [0, 0, 0])),
        );
        const weights =
          first && second && last ? triangle.set(first, second, last).getBarycoord(point, new Vector3()) : null;
        colors.push(colour.setRGB(...readFaceColour(face, weights?.toArray() ?? [1, 0, 0])).getHex());
        radii.push(Math.max(WEAPON_MIN_RADIUS, met?.reach ?? 0));
      }
      return {
        centre: [centre.x * cosine + centre.z * sine, centre.z * cosine - centre.x * sine],
        colors,
        height,
        radii,
      };
    });
    const rotation = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(turnedAcross, along, turnedThird));
    return { position: position.toArray(), rotation: rotation.toArray(), sections };
  });
};
