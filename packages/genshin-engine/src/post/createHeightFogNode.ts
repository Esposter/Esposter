import type { StoneLightUniforms } from "#src/models/nodes/StoneLightUniforms";
import type { FogUniforms } from "#src/models/post/FogUniforms";
import type { Camera } from "three";
import type { Node, TextureNode } from "three/webgpu";

import { createHazeNodes } from "#src/post/createHazeNodes";
import { Fn, getViewPosition, If, mix, uniform, uv, vec4 } from "three/tsl";

// Fog as a haze over the finished frame, from the eye to what each pixel shows (`createHazeNodes`): the far world is
// Hidden no more than the most opacity. Applied after the scene pass, so the outlines fade with what they outline, and
// Never to the sky, which already is the fog's colour. Where a scene hazes its stone apart, the stone's mask turns the
// Haze to the stone light's own colours, at the same opacity and scatter
export const createHeightFogNode = (
  colorNode: Node<"vec4">,
  depthNode: TextureNode,
  camera: Camera,
  fogUniforms: FogUniforms,
  stoneHaze?: { maskNode: TextureNode } & Pick<StoneLightUniforms, "hazeColor" | "hazeScatterColor">,
): Node<"vec4"> => {
  const cameraWorldMatrix = uniform(camera.matrixWorld);
  const cameraProjectionMatrixInverse = uniform(camera.projectionMatrixInverse);
  return Fn(() => {
    const depth = depthNode.sample(uv()).r;
    const output = colorNode.toVar();
    If(depth.lessThan(1), () => {
      const viewPosition = getViewPosition(uv(), depth, cameraProjectionMatrixInverse);
      const eye = cameraWorldMatrix.mul(vec4(0, 0, 0, 1)).xyz;
      const point = cameraWorldMatrix.mul(vec4(viewPosition, 1)).xyz;
      const { colorNode: hazeColor, opacityNode, scatterNode } = createHazeNodes(eye, point, fogUniforms);
      const shownColor = stoneHaze
        ? mix(
            hazeColor,
            mix(stoneHaze.hazeColor, stoneHaze.hazeScatterColor, scatterNode),
            stoneHaze.maskNode.sample(uv()).r,
          )
        : hazeColor;
      output.assign(vec4(mix(output.rgb, shownColor, opacityNode), output.a));
    });
    return output;
  })();
};
