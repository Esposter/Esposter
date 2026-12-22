/* oxlint-disable no-underscore-dangle -- runtime: three names the hooks the pass overrides and reads this way */
import type { HeldDraw } from "#src/models/nodes/HeldDraw";
import type { ToonEdge } from "#src/models/nodes/ToonEdge";
import type { Material, Node, NodeFrame, NodeMaterial, Renderer } from "three/webgpu";

import { createOutlineScaleNode } from "#src/character/shading/createOutlineScaleNode";
import { ToonNodeMaterial } from "#src/models/nodes/ToonNodeMaterial";
import { createGameOutlineMaterial, createOutlineMaterial } from "#src/services/nodes/createOutlineMaterial";
import { float, vec4, vertexColor } from "three/tsl";
import { PassNode, ToonOutlinePassNode } from "three/webgpu";

// Three's renderer draws each of its lists through `_renderObjects`, in the render context it holds as current, both of
// Which its types leave out
type ListRenderer = Renderer & { _currentRenderContext: object; _renderObjects: (...args: unknown[]) => void };
const checkIsListRenderer = (renderer: Renderer): renderer is ListRenderer => "_renderObjects" in renderer;
// Three keys an outline material by the toon material it outlines and builds each one from scratch, though every one is
// The same: the pass's own thickness, colour and alpha nodes, with nothing of the toon material read. So each toon
// Material met for the first time paid a node build and often a pipeline mid-frame. One material serves them all, built
// Once from the pass's nodes, and an object's skinned, instanced or morphed variant still compiles as its own pipeline.
// A material with its own edge is outlined by one material per distinct edge, built once and shared the same way, save
// A game model's colour read per pixel: it samples its own material's textures, so its outline material is that
// Colour's alone, and is dropped with it.
// The outlines are drawn together once the opaque list's fills are, not each before its own fill as three draws them:
// Switching pipeline at every object costs far more than either set of draws
export class SharedToonOutlinePassNode extends ToonOutlinePassNode {
  declare alphaNode: Node<"float">;
  // The pass's nodes, which three types untyped, as the outline materials built from them read them
  declare colorNode: Node<"vec3">;
  declare thicknessNode: Node<"float">;
  // One frame's draw answers every compile asked for before it
  #drawn?: PromiseWithResolvers<void> | undefined;
  // The outline draws held for the end of their list, the arrays kept from frame to frame
  #heldContext?: object | undefined;
  #heldCount = 0;
  readonly #heldDraws: HeldDraw[] = [];
  readonly #edgeOutlineMaterials = new Map<string, NodeMaterial>();
  readonly #instancedOutlineMaterials = new WeakMap<Node<"mat4">, NodeMaterial>();
  #outlineMaterial?: NodeMaterial;
  readonly #pixelEdgeOutlineMaterials = new WeakMap<Node<"vec4">, Map<string, NodeMaterial>>();
  // A placed copy is outlined through the matrix its fill reads, a material with its own edge in that edge, and every
  // Other toon material by the one shared material
  _getOutlineMaterial(originalMaterial: Material): NodeMaterial {
    if (originalMaterial instanceof ToonNodeMaterial) {
      if (originalMaterial.instanceMatrix) return this.#getInstancedOutlineMaterial(originalMaterial.instanceMatrix);
      if (originalMaterial.edge) return this.#getEdgeOutlineMaterial(originalMaterial.edge);
    }
    return this.#getSharedOutlineMaterial();
  }
  // Waits for the next frame to draw the view, then for the GPU to finish it: each node material, program and pipeline
  // The view shows is then built where the frame draws it, so the frame that first shows it builds none. What the view
  // Does not show builds as it is first drawn. Three's own compile cannot stand in: it keys what it builds by a
  // Render's nesting, which it always takes as the outermost, and builds after its first await, by when the renderer's
  // MRT a frame set is no longer the pass's
  override async compileAsync(renderer: Renderer): Promise<void> {
    this.#drawn ??= Promise.withResolvers<void>();
    await this.#drawn.promise;
    // A WebGL fallback has no device, and three compiles its programs as it draws them
    const { backend } = renderer;
    if ("device" in backend && backend.device instanceof GPUDevice) await backend.device.queue.onSubmittedWorkDone();
  }
  // The frame's own draw, which answers every compile waiting on it
  override updateBefore(frame: NodeFrame): boolean | undefined {
    const { renderer } = frame;
    if (renderer) this.#drawGrouped(renderer, frame);
    this.#drawn?.resolve();
    this.#drawn = undefined;
    return undefined;
  }
  // The game's offset is the size, scaled by the vertex's blue less a half where the block-B flag is below a half, and
  // By one where it is not, as the program's form reads it. This is the TSL form of getGameOutlineOffset, the rule's
  // Reference, and the two hold one rule
  #createGameOffsetNode(offset: ToonEdge["offset"]): Node<"float"> {
    if (offset === undefined) return float(0);
    const scale = offset.blockBChannel < 0.5 ? vertexColor().b.sub(0.5) : float(1);
    return float(offset.size).mul(scale);
  }
  // Three's own pass with the draw order changed: each fill as it comes, and the outlines after the list's last fill,
  // So whatever is transparent still draws over them. A renderer without the list hook draws each outline at once
  #drawGrouped(renderer: Renderer, frame: NodeFrame): void {
    const listRenderer = checkIsListRenderer(renderer) ? renderer : undefined;
    const renderObjects = listRenderer?._renderObjects;
    if (listRenderer && renderObjects)
      listRenderer._renderObjects = (...args) => {
        renderObjects.apply(listRenderer, args);
        this.#drawHeld(listRenderer);
      };
    const renderObjectFunction = renderer.getRenderObjectFunction();
    renderer.setRenderObjectFunction(
      (object, scene, camera, geometry, material, group, lightsNode, clippingContext) => {
        const isToon = "isMeshToonMaterial" in material || "isMeshToonNodeMaterial" in material;
        if (isToon && !("wireframe" in material && material.wireframe)) {
          const outlineMaterial = this._getOutlineMaterial(material);
          const context = listRenderer?._currentRenderContext;
          // A render nested inside this one, in a context of its own, draws its outlines at once
          if (context && (this.#heldContext ?? context) === context) {
            this.#heldContext = context;
            const slot = this.#heldCount++;
            const held = this.#heldDraws[slot];
            if (held) {
              held[0] = object;
              held[1] = scene;
              held[2] = camera;
              held[3] = geometry;
              held[4] = outlineMaterial;
              held[5] = group;
              held[6] = lightsNode;
              held[7] = clippingContext;
            } else
              this.#heldDraws[slot] = [
                object,
                scene,
                camera,
                geometry,
                outlineMaterial,
                group,
                lightsNode,
                clippingContext,
              ];
          } else
            renderer.renderObject(object, scene, camera, geometry, outlineMaterial, group, lightsNode, clippingContext);
        }
        renderer.renderObject(object, scene, camera, geometry, material, group, lightsNode, clippingContext);
      },
    );
    PassNode.prototype.updateBefore.call(this, frame);
    renderer.setRenderObjectFunction(renderObjectFunction);
    if (listRenderer && renderObjects) listRenderer._renderObjects = renderObjects;
  }

  #drawHeld(renderer: ListRenderer): void {
    if (this.#heldContext !== renderer._currentRenderContext) return;
    for (let index = 0; index < this.#heldCount; index++) {
      const held = this.#heldDraws[index];
      if (held) renderer.renderObject(...held);
    }
    this.#heldContext = undefined;
    this.#heldCount = 0;
  }

  #getEdgeOutlineMaterial({ color, isVertexWeighted, offset, size, widthKnots }: ToonEdge): NodeMaterial {
    const shapeKey = `${size}:${widthKnots.depths.join(",")}:${widthKnots.scales.join(",")}:${isVertexWeighted}:${offset?.size}:${offset?.blockBChannel}`;
    let edgeOutlineMaterials = this.#edgeOutlineMaterials;
    let key = shapeKey;
    if (Array.isArray(color)) key = `${color.join(",")}:${shapeKey}`;
    else {
      edgeOutlineMaterials = this.#pixelEdgeOutlineMaterials.get(color) ?? new Map<string, NodeMaterial>();
      this.#pixelEdgeOutlineMaterials.set(color, edgeOutlineMaterials);
    }
    let edgeOutlineMaterial = edgeOutlineMaterials.get(key);
    if (edgeOutlineMaterial === undefined) {
      const scale = createOutlineScaleNode(widthKnots.depths, widthKnots.scales);
      const edgeColour = Array.isArray(color) ? vec4(...color) : color;
      // A game edge is pushed as the game's program pushes it: its own width, weighted by the vertex colour's alpha,
      // And its offset along the ray from the vertex's blue, which the program reads per vertex
      edgeOutlineMaterial = isVertexWeighted
        ? createGameOutlineMaterial(
            edgeColour,
            float(size).mul(scale).mul(vertexColor().a),
            this.#createGameOffsetNode(offset),
          )
        : createOutlineMaterial(edgeColour, this.thicknessNode.mul(float(size)).mul(scale));
      edgeOutlineMaterials.set(key, edgeOutlineMaterial);
    }
    return edgeOutlineMaterial;
  }
  // One outline material per matrix, which every copy the matrix places shares: it reads the very node its fill reads,
  // So the outline and the fill take their place from one read
  #getInstancedOutlineMaterial(instanceMatrix: Node<"mat4">): NodeMaterial {
    let instancedOutlineMaterial = this.#instancedOutlineMaterials.get(instanceMatrix);
    if (instancedOutlineMaterial === undefined) {
      instancedOutlineMaterial = createOutlineMaterial(
        vec4(this.colorNode, this.alphaNode),
        this.thicknessNode,
        instanceMatrix,
      );
      this.#instancedOutlineMaterials.set(instanceMatrix, instancedOutlineMaterial);
    }
    return instancedOutlineMaterial;
  }

  #getSharedOutlineMaterial(): NodeMaterial {
    this.#outlineMaterial ??= createOutlineMaterial(vec4(this.colorNode, this.alphaNode), this.thicknessNode);
    return this.#outlineMaterial;
  }
}
