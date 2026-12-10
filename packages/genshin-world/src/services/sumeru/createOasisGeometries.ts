import type { OasisOptions } from "#src/models/sumeru/OasisOptions";

import {
  OASIS_CROWN_HEIGHT,
  OASIS_CROWN_RADIUS,
  OASIS_PALM_HEIGHT,
  OASIS_PALM_RADIAL_SEGMENTS,
  OASIS_PALM_RING_RATIO,
  OASIS_TRUNK_RADIUS,
  OASIS_TRUNK_TAPER,
  OASIS_WATER_LEVEL,
  OASIS_WATER_SEGMENTS,
} from "#src/services/sumeru/constants";
import { createLatheStackGeometry, mergeGeometryParts } from "genshin-engine";
import { CircleGeometry } from "three";

// An oasis as its pool of still water, lying flat at the water level, and a ring of palms standing round its rim, each a
// Tapering trunk under a crown of fronds
export const createOasisGeometries = ({ palmCount, pondRadius, position }: OasisOptions) => {
  const waterGeometry = new CircleGeometry(pondRadius, OASIS_WATER_SEGMENTS)
    .rotateX(-Math.PI / 2)
    .translate(position.x, OASIS_WATER_LEVEL, position.z);
  const ringRadius = pondRadius * OASIS_PALM_RING_RATIO;
  const palmGeometries = Array.from({ length: palmCount }, (_value, index) => {
    const angle = (index / palmCount) * Math.PI * 2;
    return createLatheStackGeometry({
      isFaceted: false,
      radialSegments: OASIS_PALM_RADIAL_SEGMENTS,
      sections: [
        {
          bottomRadius: OASIS_TRUNK_RADIUS,
          height: OASIS_PALM_HEIGHT,
          topRadius: OASIS_TRUNK_RADIUS * OASIS_TRUNK_TAPER,
        },
        { bottomRadius: OASIS_CROWN_RADIUS, height: OASIS_CROWN_HEIGHT, topRadius: 0 },
      ],
    }).translate(
      position.x + Math.cos(angle) * ringRadius,
      OASIS_WATER_LEVEL,
      position.z + Math.sin(angle) * ringRadius,
    );
  });
  return { palmGeometry: mergeGeometryParts(palmGeometries), waterGeometry };
};
