import type { AqueductOptions } from "#src/models/fontaine/AqueductOptions";
import type { BufferGeometry } from "three";

import {
  FONTAINE_AQUEDUCT_ARCH_RADIAL_SEGMENTS,
  FONTAINE_AQUEDUCT_ARCH_TUBE_RADIUS,
  FONTAINE_AQUEDUCT_ARCH_TUBULAR_SEGMENTS,
  FONTAINE_AQUEDUCT_CHANNEL_HEIGHT,
  FONTAINE_AQUEDUCT_PIER_DEPTH,
  FONTAINE_AQUEDUCT_PIER_WIDTH,
  FONTAINE_AQUEDUCT_SPRING_HEIGHT,
} from "#src/services/fontaine/constants";
import { createBoxesGeometry, mergeGeometryParts } from "genshin-engine";
import { TorusGeometry } from "three";

// An aqueduct as one geometry standing on the origin: a square pier at each end of every arch, a half-ring arch between
// Each pair of piers, and the channel along the top. An arch's radius is half its spacing less half a pier, so it
// Springs from the faces of the piers either side of it
export const createFontaineAqueductGeometry = ({ archCount, archSpacing }: AqueductOptions): BufferGeometry => {
  const halfPierWidth = FONTAINE_AQUEDUCT_PIER_WIDTH / 2;
  const halfPierDepth = FONTAINE_AQUEDUCT_PIER_DEPTH / 2;
  const archRadius = archSpacing / 2 - halfPierWidth;
  const channelBaseY = FONTAINE_AQUEDUCT_SPRING_HEIGHT + archRadius;
  const pierBoxes = Array.from({ length: archCount + 1 }, (_value, index) => {
    const pierX = index * archSpacing;
    return [
      pierX - halfPierWidth,
      0,
      -halfPierDepth,
      pierX + halfPierWidth,
      FONTAINE_AQUEDUCT_SPRING_HEIGHT,
      halfPierDepth,
    ];
  });
  const channelBox = [
    -halfPierWidth,
    channelBaseY,
    -halfPierDepth,
    archCount * archSpacing + halfPierWidth,
    channelBaseY + FONTAINE_AQUEDUCT_CHANNEL_HEIGHT,
    halfPierDepth,
  ];
  const archParts = Array.from({ length: archCount }, (_value, index) =>
    new TorusGeometry(
      archRadius,
      FONTAINE_AQUEDUCT_ARCH_TUBE_RADIUS,
      FONTAINE_AQUEDUCT_ARCH_RADIAL_SEGMENTS,
      FONTAINE_AQUEDUCT_ARCH_TUBULAR_SEGMENTS,
      Math.PI,
    ).translate((index + 0.5) * archSpacing, FONTAINE_AQUEDUCT_SPRING_HEIGHT, 0),
  );
  return mergeGeometryParts([createBoxesGeometry([...pierBoxes, channelBox]), ...archParts]);
};
