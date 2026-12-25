import { MathUtils } from "three";

// How far a heading is turned on the map, in degrees clockwise from up. A yaw of 0 looks along the world's falling z,
// Which the map's frame lays to the left (`projectMapPoint`), and a yaw turns the other way about the vertical than the
// Screen does, since the map looks down on the ground
export const computeMapTurn = (yaw: number): number => -MathUtils.radToDeg(yaw) - 90;
