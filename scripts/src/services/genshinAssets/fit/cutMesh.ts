import type { EdgedMesh } from "#src/models/genshinAssets/fit/EdgedMesh";
import type { MeshContour } from "#src/models/genshinAssets/fit/MeshContour";
import type { GroundPoint } from "genshin-engine";

interface Crossing {
  corner: GroundPoint;
  edge: number;
}

interface Segment {
  crossings: Crossing[];
  face: number;
}
// A mesh cut level at a height, its vertices each as height, x and z: the contours the cut leaves, each walked from
// Face to face over the edges they share. An open sheet's contour is walked from one of its two ends
export const cutMesh = ({ faceEdges, faces, vertices }: EdgedMesh, height: number): MeshContour[] => {
  const segments: Segment[] = [];
  const edgeSegmentsMap = new Map<number, number[]>();
  for (const [face, corners] of faces.entries()) {
    const crossings: Crossing[] = [];
    for (let index = 0; index < 3; index++) {
      const first = corners[index] ?? 0;
      const second = corners[(index + 1) % 3] ?? 0;
      const [firstHeight, firstX, firstZ] = vertices[first] ?? [0, 0, 0];
      const [secondHeight, secondX, secondZ] = vertices[second] ?? [0, 0, 0];
      if (firstHeight > height === secondHeight > height) continue;
      const share = (height - firstHeight) / (secondHeight - firstHeight);
      crossings.push({
        corner: { x: firstX + (secondX - firstX) * share, z: firstZ + (secondZ - firstZ) * share },
        edge: faceEdges[face]?.[index] ?? 0,
      });
    }
    if (crossings.length === 0) continue;
    for (const { edge } of crossings)
      edgeSegmentsMap.set(edge, [...(edgeSegmentsMap.get(edge) ?? []), segments.length]);
    segments.push({ crossings, face });
  }
  const walked = new Set<number>();
  const contours: MeshContour[] = [];
  const walk = (start: number, from: Crossing): void => {
    const contour: MeshContour = { corners: [], faces: [], isClosed: false };
    let entry = from;
    let current: number | undefined = start;
    while (current !== undefined) {
      const segment: Segment | undefined = segments[current];
      const [first, second]: Crossing[] = segment?.crossings ?? [];
      const exit: Crossing | undefined = first?.edge === entry.edge ? second : first;
      if (!segment || !exit) break;
      walked.add(current);
      contour.corners.push(entry.corner);
      contour.faces.push(segment.face);
      entry = exit;
      current = edgeSegmentsMap.get(exit.edge)?.find((next) => !walked.has(next));
    }
    contour.isClosed = entry.edge === from.edge;
    if (!contour.isClosed) contour.corners.push(entry.corner);
    if (contour.faces.length > 0) contours.push(contour);
  };
  // The open contours first, each from an end no other face shares, so none is met midway
  for (const [index, { crossings }] of segments.entries()) {
    const end = crossings.find(({ edge }) => edgeSegmentsMap.get(edge)?.length === 1);
    if (end && !walked.has(index)) walk(index, end);
  }
  for (const [index, { crossings }] of segments.entries()) {
    const [first] = crossings;
    if (first && !walked.has(index)) walk(index, first);
  }
  return contours;
};
