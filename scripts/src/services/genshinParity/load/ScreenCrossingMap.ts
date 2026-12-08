import type { ScreenCrossing } from "#src/models/genshinParity/ScreenCrossing";

// The camera's field of view and turn at either end of the world's crossing, which turns the same way at both
const WORLD_CROSSING_CAMERA = { fov: 45, heading: 56.9, pitch: -8 };
// Each screen's crossing. The world's is into Liyue: the camera held 60 metres past Liyue's reach, so none of Liyue is
// Read before the world is ready, then moved to inside its outline, where its data and ground arrive after the move and
// The ground's tiles are rebuilt under the view, settled once every tile round the eye is settled over its ground
export const ScreenCrossingMap: Record<string, ScreenCrossing> = {
  WorldScreen: {
    fromProps: { cameraPose: { ...WORLD_CROSSING_CAMERA, position: [529.5, 200, 345] } },
    settleStep: "terrain-refresh",
    toProps: { cameraPose: { ...WORLD_CROSSING_CAMERA, position: [-1245.4, 192, -812.6] } },
  },
};
