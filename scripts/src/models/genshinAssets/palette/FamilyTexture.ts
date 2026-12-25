import type { Vector } from "#src/models/shared/Vector";

// A family's diffuse texture as its file, with the linear factor its material multiplies a texel of a given alpha by,
// Absent where no exported material is named after the family
export interface FamilyTexture {
  getTint?: ((alpha: number) => Vector) | undefined;
  path: string;
}
