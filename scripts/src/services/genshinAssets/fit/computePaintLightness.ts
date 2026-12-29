import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";

export const computePaintLightness = ({ colour: [red, green, blue] }: Pick<SurfacePaint, "colour">): number =>
  (red + green + blue) / 3;
