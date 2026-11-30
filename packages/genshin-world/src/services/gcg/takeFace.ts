import type { Element } from "#src/models/shared/Element";

import { GcgDieFace } from "#src/models/gcg/GcgDieFace";

// Takes a face of the element from the faces left, or an Omni in its place, returning the faces left, or none when no
// Face was there to take
export const takeFace = (faces: (Element | GcgDieFace)[], element: Element): (Element | GcgDieFace)[] | undefined => {
  const exactIndex = faces.indexOf(element);
  const takenIndex = exactIndex === -1 ? faces.indexOf(GcgDieFace.Omni) : exactIndex;
  return takenIndex === -1 ? undefined : faces.toSpliced(takenIndex, 1);
};
