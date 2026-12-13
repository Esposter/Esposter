import type { Object3D } from "three";

import { latLngToVector3 } from "#src/services/visual/globe/latLngToVector3";
import { GlobeConfiguration } from "#src/services/visual/GlobeConfiguration";

const { radius } = GlobeConfiguration;
// Just above the sphere, so a dot or a ring never sinks into it
const SURFACE_RADIUS = radius * 1.002;

export const placeOnSurface = (object: Object3D, lat: number, lng: number) => {
  object.position.copy(latLngToVector3(lat, lng, SURFACE_RADIUS));
  object.lookAt(object.position.clone().multiplyScalar(2));
  object.updateMatrix();
};
