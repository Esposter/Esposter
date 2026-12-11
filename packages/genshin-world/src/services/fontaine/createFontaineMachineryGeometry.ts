import type { MachineryOptions } from "#src/models/fontaine/MachineryOptions";
import type { BufferGeometry } from "three";

import {
  FONTAINE_GEAR_DEPTH,
  FONTAINE_GEAR_RADIAL_SEGMENTS,
  FONTAINE_GEAR_SPACING_RATIO,
} from "#src/services/fontaine/constants";
import { mergeGeometryParts } from "genshin-engine";
import { CylinderGeometry } from "three";

// A row of gears as one geometry standing on the origin, each a short cylinder whose face lies in the wall's plane, its
// Centre at its own radius above the ground and spaced along the row
export const createFontaineMachineryGeometry = ({ gearCount, gearRadius }: MachineryOptions): BufferGeometry =>
  mergeGeometryParts(
    Array.from({ length: gearCount }, (_value, index) =>
      new CylinderGeometry(gearRadius, gearRadius, FONTAINE_GEAR_DEPTH, FONTAINE_GEAR_RADIAL_SEGMENTS)
        .rotateX(Math.PI / 2)
        .translate((index - (gearCount - 1) / 2) * gearRadius * FONTAINE_GEAR_SPACING_RATIO, gearRadius, 0),
    ),
  );
