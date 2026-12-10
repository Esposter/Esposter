import type { GroundPoint } from "genshin-engine";

// An oasis in metres: a pool of still water at its centre, and palms standing round its rim
export interface OasisOptions {
  palmCount: number;
  pondRadius: number;
  position: GroundPoint;
}
