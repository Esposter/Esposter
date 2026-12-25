import type { MaterialValues } from "#src/models/genshinAssets/shared/MaterialValues";
import type { Vector } from "#src/models/shared/Vector";

// The names the game's building shader reads its diffuse texture's tint by, and the switch that masks it
const TINT_PROPERTY = "_DiffuseColor";
const TINT_MASK_PROPERTY = "_DiffuseAlphaUse";
// The linear factor a material's shader multiplies its diffuse texture by, at a texel of the given alpha. A texture is
// Often painted pale and coloured by its material alone, as Snezhnograd's brick is, so its own texels are not the
// Colour drawn. With the switch at one the texture's alpha, times the tint's own, masks the tint, white where it masks
// It out. A material with no such tint draws its texture as painted
export const createDiffuseTint = ({
  colors,
  floats,
}: Pick<MaterialValues, "colors" | "floats">): ((alpha: number) => Vector) => {
  const [red, green, blue, tintAlpha] = colors[TINT_PROPERTY] ?? [1, 1, 1, 1];
  const isMasked = floats[TINT_MASK_PROPERTY] === 1;
  return (alpha) => {
    const share = isMasked ? tintAlpha * alpha : 1;
    return [1 + share * (red - 1), 1 + share * (green - 1), 1 + share * (blue - 1)];
  };
};
