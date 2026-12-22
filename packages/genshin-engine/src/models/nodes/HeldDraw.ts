import type { Renderer } from "three/webgpu";

// What three's renderer draws one object with
export type HeldDraw = Parameters<Renderer["renderObject"]>;
