import type { WindriseStatue } from "#src/models/windrise/WindriseStatue";

// A statue of one part: a shaft of two sections, each a ring of three angles in one colour, for a suite that reads the
// Part's mesh and its geometry
export const createWindriseStatue = (): WindriseStatue => ({
  parts: [
    {
      part: "Shaft",
      position: [0, 0, 0],
      rotation: [0, 0, 0, 1],
      sections: [
        { centre: [0, 0], colors: [0xffffff, 0xffffff, 0xffffff], height: 0, radii: [1, 1, 1] },
        { centre: [0, 0], colors: [0xffffff, 0xffffff, 0xffffff], height: 1, radii: [1, 1, 1] },
      ],
    },
  ],
});
