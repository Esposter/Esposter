import type { ShaderConstant } from "#src/models/genshinAssets/materials/ShaderConstant";
import type { ShaderConstantLayout } from "#src/models/genshinAssets/materials/ShaderConstantLayout";

import { checkIsDisjoint } from "#src/services/genshinAssets/materials/checkIsDisjoint";
import { computeRegisters } from "#src/services/genshinAssets/materials/computeRegisters";

// A shader's layouts as its programs are matched against them, the one naming the most first: worked out once for all
// Of its programs, since a shader of thousands carries a layout for each, most of them the same. A layout whose
// Constants share a byte is two lists read as one, and is left out
export const computeShaderConstantLayouts = (layouts: readonly ShaderConstant[][]): ShaderConstantLayout[] => {
  const distinctLayouts = new Map(layouts.map((layout) => [JSON.stringify(layout), layout]));
  return [...distinctLayouts.values()]
    .filter((layout) => layout.length > 0 && checkIsDisjoint(layout))
    .map((constants) => {
      const registers = new Set(constants.flatMap((constant) => computeRegisters(constant)));
      return { constants, lastRegister: Math.max(...registers), registers };
    })
    .toSorted((firstLayout, secondLayout) => secondLayout.constants.length - firstLayout.constants.length);
};
