import type { Node } from "three/webgpu";

// What a copy's outline reads from the material it outlines: the matrix the copy is placed by, the cut its fill is
// Drawn through, and the position its fill is moved to, so the outline follows the fill where the wind moves it
export interface OutlineMaterialOptions {
  instanceMatrix?: Node<"mat4">;
  maskNode?: Node | null;
  positionNode?: Node<"vec3"> | null;
}
