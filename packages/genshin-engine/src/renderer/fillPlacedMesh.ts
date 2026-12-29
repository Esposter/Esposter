import type { PlacedMeshFiller } from "#src/models/renderer/PlacedMeshFiller";

// Fills a placed mesh until it is whole or the page's clock passes a time, answering whether any of it is left. It
// Places one geometry whatever the time, so a mesh asked often enough is always filled
export const fillPlacedMesh = ({ placeNext }: PlacedMeshFiller, untilMs: number = Infinity): boolean => {
  let isLeft = placeNext();
  while (isLeft && performance.now() < untilMs) isLeft = placeNext();
  return isLeft;
};
