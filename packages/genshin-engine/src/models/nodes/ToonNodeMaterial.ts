import type { ToonEdge } from "#src/models/nodes/ToonEdge";
import type { MeshToonNodeMaterialParameters, Node, NodeBuilder, Texture } from "three/webgpu";

import { readVec3Node } from "#src/nodes/readVec3Node";
import { MeshToonNodeMaterial } from "three/webgpu";

// Three's toon material, whose emissive node the rim is written into so it lights on top of the ramp. Three's outline
// Pass outlines a material by its toon flag alone, so ground that is not outlined, as the game draws none around its
// Terrain, clears the flag while keeping the toon lighting. A material outlined with its own edge is drawn in that
// Edge's colour and width, and its sphere map is held here so its image is released with the material
export class ToonNodeMaterial extends MeshToonNodeMaterial {
  edge?: ToonEdge | undefined;
  // The matrix a placed copy is drawn by, read by its outline as by its fill, so the two stay in one place
  instanceMatrix?: Node<"mat4">;
  readonly isMeshToonMaterial: boolean;
  override readonly isMeshToonNodeMaterial: boolean;
  // What the lamps throw off the surface where it stands, beside the sun's light and the sky's
  lampLightNode?: Node<"vec3">;
  sphereMap?: Texture;

  constructor(parameters: MeshToonNodeMaterialParameters, isOutlined: boolean, edge?: ToonEdge) {
    super(parameters);
    this.edge = edge;
    this.isMeshToonMaterial = isOutlined;
    this.isMeshToonNodeMaterial = isOutlined;
  }

  override setupLighting(builder: NodeBuilder): Node {
    const outgoingLight = super.setupLighting(builder);
    if (!this.lampLightNode) return outgoingLight;
    return readVec3Node(outgoingLight, builder).add(this.lampLightNode);
  }
}
