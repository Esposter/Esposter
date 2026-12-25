import type { GroundPoint } from "#src/models/world/GroundPoint";

// A still water's surface: the height it lies at and the outline it fills, a pond's shore or a piece of the sea's
export interface WaterSurface {
  level: number;
  outline: GroundPoint[];
}
