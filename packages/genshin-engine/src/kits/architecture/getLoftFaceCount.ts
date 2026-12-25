import type { Loft } from "#src/models/kits/architecture/Loft";

// The faces a loft has before any is left out: one a side of its outline in each band between two rings, and its caps
export const getLoftFaceCount = ({ outline, rings }: Pick<Loft, "outline" | "rings">): number =>
  outline.length * (rings.length - 1) + 2;
