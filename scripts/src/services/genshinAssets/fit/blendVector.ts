import { takeOne } from "@esposter/shared";

// A vector blended from one toward another by a fraction of the way between them
export const blendVector = (from: number[], to: number[], fraction: number): number[] =>
  from.map((component, index) => component + (takeOne(to, index) - component) * fraction);
