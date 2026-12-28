import type { MaterialValues } from "#src/models/genshinAssets/shared/MaterialValues";

import { parseShaderProperties } from "#src/services/genshinAssets/materials/parseShaderProperties";

// Whether a shader's raw export is one a material could draw with: it declares every value the material saves. An
// Export is nameless, so this is what tells a material's own shader from the others of its block
export const checkIsMaterialShader = (
  data: Buffer,
  { colors, floats, textures }: Pick<MaterialValues, "colors" | "floats" | "textures">,
): boolean => {
  const names = new Set(parseShaderProperties(data).map(({ name }) => name));
  return [colors, floats, textures].every((values) => Object.keys(values).every((name) => names.has(name)));
};
