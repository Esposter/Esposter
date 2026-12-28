import type { LightUniforms } from "#src/models/nodes/LightUniforms";
import type { SurfaceDetail } from "#src/models/nodes/SurfaceDetail";
import type { ColorRepresentation, DataTexture } from "three";
import type { Node } from "three/webgpu";

export interface ToonMaterialOptions {
  color?: ColorRepresentation;
  // The procedural detail the colour is modulated by, where the export's surface carries one
  detail?: SurfaceDetail;
  // The matrix each vertex is placed by, for a mesh drawn once for all its instances from a storage buffer
  instanceMatrix?: Node<"mat4">;
  // Whether each vertex gives off light of its own (`GLOW_ATTRIBUTE`), as a window does, while the lamps are lit
  isGlowing?: boolean;
  // The colour and detail each mesh carries (`setObjectSurface`) in place of `color` and `detail`, so every part that
  // Differs only in its surface shares the one material
  isObjectSurface?: boolean;
  // False for ground, which the game draws no outline around
  isOutlined?: boolean;
  // Whether each vertex gives off a crystal's light (`createShineNode`), at every hour
  isShining?: boolean;
  isVertexColors?: boolean;
  // The lamps' light round what the material draws, which lights its colour while the lamps are lit
  lampLightNode?: Node<"vec3">;
  lightUniforms: LightUniforms;
  rampTexture: DataTexture;
}
