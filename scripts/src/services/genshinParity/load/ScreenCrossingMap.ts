import type { ScreenCrossing } from "#src/models/genshinParity/ScreenCrossing";

// The camera's field of view and turn at either end of the world's crossings, which turns the same way at both
const WORLD_CROSSING_CAMERA = { fov: 45, heading: 56.9, pitch: -8 };
// Where the world's crossings start: 60 metres past Liyue's reach, so nothing of the region crossed into is read before
// The world is ready
const WORLD_CROSSING_START = { cameraPose: { ...WORLD_CROSSING_CAMERA, position: [529.5, 200, 345] } };
// Each screen's crossings by the name `load --crossing` takes. The world's move the camera into a region, where its
// Data and ground arrive after the move and the ground's tiles are rebuilt under the view: into Liyue, settled once
// Every tile round the eye is settled over its ground, and into Snezhnograd, settled once the last of the city's parts
// Is drawn
export const ScreenCrossingMap: Record<string, Record<string, ScreenCrossing>> = {
  WorldScreen: {
    Liyue: {
      fromProps: WORLD_CROSSING_START,
      settleStep: "terrain-refresh",
      toProps: { cameraPose: { ...WORLD_CROSSING_CAMERA, position: [-1245.4, 192, -812.6] } },
    },
    Snezhnograd: {
      fromProps: WORLD_CROSSING_START,
      settleStep: "lofts",
      toProps: { cameraPose: { ...WORLD_CROSSING_CAMERA, position: [6662.722, 60, -9048.637] } },
    },
  },
};
