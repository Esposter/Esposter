import type { ShaderConstant } from "#src/models/genshinAssets/materials/ShaderConstant";

// One program's layout of its first constant buffer, with the registers its constants span
export interface ShaderConstantLayout {
  constants: ShaderConstant[];
  lastRegister: number;
  registers: ReadonlySet<number>;
}
