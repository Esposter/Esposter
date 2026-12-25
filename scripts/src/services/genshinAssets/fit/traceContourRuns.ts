import type { ContourRun } from "#src/models/genshinAssets/fit/ContourRun";
import type { EdgedMesh } from "#src/models/genshinAssets/fit/EdgedMesh";
import type { MeshContour } from "#src/models/genshinAssets/fit/MeshContour";

import { cutMesh } from "#src/services/genshinAssets/fit/cutMesh";
import { joinFacesBetween } from "#src/services/genshinAssets/fit/joinFacesBetween";
import { computeOutlineSignedDistance } from "genshin-engine";

// A contour another goes round is a hollow's inner wall, which nothing outside sees
const keepOuterContours = (contours: readonly MeshContour[]): MeshContour[] =>
  contours.filter((contour) => {
    const [{ x, z } = { x: 0, z: 0 }] = contour.corners;
    return !contours.some(
      (other) => other !== contour && other.isClosed && computeOutlineSignedDistance(other.corners, x, z) > 0,
    );
  });
// A mesh cut level at each height, its vertices each as height, x and z, as the runs that each follow one part of it up
// The cuts: a run goes on while its contour is joined, between two cuts, to one contour alone and that one to it alone,
// And where a part divides or meets another each side starts a run of its own. So a blade is one run, and a guard's
// Wings are runs beside its middle
export const traceContourRuns = (mesh: EdgedMesh, heights: readonly number[]): ContourRun[] => {
  const runs: ContourRun[] = [];
  let below: { contour: MeshContour; run: ContourRun }[] = [];
  let belowHeight = -Infinity;
  for (const [index, height] of heights.entries()) {
    const contours = keepOuterContours(cutMesh(mesh, height));
    const findPart = joinFacesBetween(mesh, belowHeight, height);
    const partOf = ({ faces: [face = 0] }: MeshContour): number => findPart(face);
    const parts = contours.map((contour) => partOf(contour));
    const belowParts = below.map(({ contour }) => partOf(contour));
    const previous = below;
    below = contours.map((contour, contourIndex) => {
      const part = parts[contourIndex];
      const [met, ...others] = previous.filter((_below, belowIndex) => belowParts[belowIndex] === part);
      const isAlone = others.length === 0 && parts.filter((other) => other === part).length === 1;
      if (met && isAlone) {
        met.run.contours.push(contour);
        return { contour, run: met.run };
      }
      const run: ContourRun = { contours: [contour], start: index };
      runs.push(run);
      return { contour, run };
    });
    belowHeight = height;
  }
  return runs;
};
