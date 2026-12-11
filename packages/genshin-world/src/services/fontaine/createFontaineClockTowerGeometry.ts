import type { ClockTowerOptions } from "#src/models/fontaine/ClockTowerOptions";
import type { BufferGeometry } from "three";

import {
  FONTAINE_CLOCK_FACE_DEPTH,
  FONTAINE_CLOCK_FACE_HEIGHT_RATIO,
  FONTAINE_CLOCK_FACE_RADIAL_SEGMENTS,
  FONTAINE_CLOCK_FACE_RADIUS_RATIO,
  FONTAINE_CLOCK_SHAFT_HEIGHT_RATIO,
  FONTAINE_CLOCK_SPIRE_RADIAL_SEGMENTS,
} from "#src/services/fontaine/constants";
import { createBoxesGeometry, createLatheStackGeometry, mergeGeometryParts } from "genshin-engine";
import { CylinderGeometry } from "three";

// A clock tower as one geometry standing on the origin: a square stone shaft, a round clock face on its front at its
// Share of the height, and a four-sided spire on top. The spire's corners sit on the shaft's corners, its faces on
// Its sides
export const createFontaineClockTowerGeometry = ({ height, width }: ClockTowerOptions): BufferGeometry => {
  const halfWidth = width / 2;
  const shaftHeight = height * FONTAINE_CLOCK_SHAFT_HEIGHT_RATIO;
  const shaftGeometry = createBoxesGeometry([[-halfWidth, 0, -halfWidth, halfWidth, shaftHeight, halfWidth]]);
  const faceGeometry = new CylinderGeometry(
    width * FONTAINE_CLOCK_FACE_RADIUS_RATIO,
    width * FONTAINE_CLOCK_FACE_RADIUS_RATIO,
    FONTAINE_CLOCK_FACE_DEPTH,
    FONTAINE_CLOCK_FACE_RADIAL_SEGMENTS,
  )
    .rotateX(Math.PI / 2)
    .translate(0, height * FONTAINE_CLOCK_FACE_HEIGHT_RATIO, halfWidth);
  const spireGeometry = createLatheStackGeometry({
    isFaceted: true,
    radialSegments: FONTAINE_CLOCK_SPIRE_RADIAL_SEGMENTS,
    sections: [{ bottomRadius: halfWidth * Math.SQRT2, height: height - shaftHeight, topRadius: 0 }],
  })
    .rotateY(Math.PI / FONTAINE_CLOCK_SPIRE_RADIAL_SEGMENTS)
    .translate(0, shaftHeight, 0);
  return mergeGeometryParts([shaftGeometry, faceGeometry, spireGeometry]);
};
