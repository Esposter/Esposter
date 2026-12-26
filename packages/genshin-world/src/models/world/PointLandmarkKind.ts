import type { PointLandmarkKindIdWordMap } from "#src/services/world/PointLandmarkKindIdWordMap";

// A kind of landmark that stands at a transport point of the scene, each a row of `PointLandmarkKindIdWordMap`
export type PointLandmarkKind = keyof typeof PointLandmarkKindIdWordMap;
