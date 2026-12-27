import type { PlacedGeometry } from "genshin-engine";
import type { LoftsRecord } from "genshin-world";

import { createLoftsGeometry } from "genshin-engine";
import { Matrix4, Quaternion, Vector3 } from "three";

// What of a region's lofts the body cannot walk through, as the geometry of each part and the places it stands
export const toPlacedLoftsGeometry = ({ lofts, placements }: LoftsRecord): PlacedGeometry[] =>
  Array.from(
    Map.groupBy(placements, ({ mesh }) => mesh),
    ([mesh, places]) => ({
      geometry: createLoftsGeometry((lofts[mesh] ?? []).filter(({ isPassable }) => !isPassable)),
      matrices: places.map(({ position, rotation, scale }) =>
        new Matrix4().compose(new Vector3(...position), new Quaternion(...rotation).normalize(), new Vector3(...scale)),
      ),
    }),
  );
