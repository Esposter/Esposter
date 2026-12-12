import type { SurfaceDetail } from "#src/models/nodes/SurfaceDetail";
import type { ColorRepresentation, Object3D } from "three";

import { ObjectSurface } from "#src/models/nodes/ObjectSurface";
import { computeSurfaceOctaves } from "#src/nodes/computeSurfaceOctaves";
import { OBJECT_SURFACE_KEY } from "#src/nodes/constants";
import { Color } from "three";

// The user data that gives a mesh its own colour and detail, which a toon material made with `isObjectSurface` draws it
// In, for a mesh that takes its user data as a record rather than being handed an object to write it on
export const createObjectSurfaceUserData = (
  color: ColorRepresentation,
  detail?: SurfaceDetail,
): Record<string, ObjectSurface> => {
  const amplitudes = detail ? computeSurfaceOctaves(detail).map(({ amplitude }) => amplitude) : [];
  const texelsPerMetre = detail ? 1 / detail.metresPerTexel : 0;
  return { [OBJECT_SURFACE_KEY]: new ObjectSurface(new Color(color), amplitudes, texelsPerMetre) };
};
// Gives a mesh its own colour and detail, which a toon material made with `isObjectSurface` draws it in
export const setObjectSurface = (object: Object3D, color: ColorRepresentation, detail?: SurfaceDetail): void => {
  Object.assign(object.userData, createObjectSurfaceUserData(color, detail));
};
