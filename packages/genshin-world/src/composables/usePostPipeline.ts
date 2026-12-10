import type { CloudLayerUniforms, PostPipeline, PostPipelineOptions, QualityTier, SkyUniforms } from "genshin-engine";
import type { PerspectiveCamera, Scene, WebGPURenderer } from "three/webgpu";
import type { MaybeRefOrGetter } from "vue";

import { SceneContextKey } from "#src/services/scene/SceneContextKey";
import { SceneWitnessKey } from "#src/services/scene/SceneWitnessKey";
import { watchImmediate } from "@vueuse/core";
import { AntialiasingMode, createPostPipeline, QualityTierSettingsMap } from "genshin-engine";

/* oxlint-disable-next-line no-restricted-imports -- exception: the parity page reaches a published scene's own parts
   with no prop for a host to see */
import { inject, onUnmounted, shallowRef, toValue } from "vue";

// What a post chain draws with: its camera, its renderer and its scene, each read when the chain is built, and the draw
// it replaces, which the host registers on its own loop. A host draws the frame with the chain's draw, and reports
// Whether it drew one
export interface PostPipelineHost {
  camera: () => PerspectiveCamera | undefined;
  draw: (draw: () => boolean) => void;
  renderer: () => WebGPURenderer | undefined;
  scene: () => Scene;
}

// The engine's post chain draws each frame in place of the host's plain render of the scene. The camera registers after
// The canvas mounts, so the chain is built once the camera exists, and rebuilt only when the camera, the tier or the
// Occlusion's reach changes. Called from a component inside the host's canvas, whose context it reads. The chain is
// Handed back so the tuning panel reaches its passes. Under the witness render the chain resolves edges without a
// Temporal history, and a host that asks is handed what it renders with
export const usePostPipeline = (
  host: PostPipelineHost,
  qualityTier: MaybeRefOrGetter<QualityTier>,
  postInputs: Pick<
    PostPipelineOptions,
    | "bloomStructure"
    | "fogUniforms"
    | "godraysLight"
    | "gradeLutTexture"
    | "isBloomed"
    | "postUniforms"
    | "sight"
    | "stoneLight"
  >,
  // How far round each pixel in metres the screen-space occlusion reaches, none where the scene draws none
  occlusionRadius: MaybeRefOrGetter<number> = 0,
  // The sky the scene draws and its cloud layer, handed on with what it renders with
  sky?: SkyUniforms,
  cloudLayer?: CloudLayerUniforms,
  // Whether the chain resolves with TRAA, which a developer's pass switch turns off for SMAA, the tier's own fallback
  isTemporalAntialiasingOn: MaybeRefOrGetter<boolean> = true,
) => {
  const witness = inject(SceneWitnessKey, null);
  const sceneContext = inject(SceneContextKey, null);
  const postPipeline = shallowRef<PostPipeline>();

  watchImmediate(
    [
      () => host.camera(),
      () => toValue(qualityTier),
      () => toValue(occlusionRadius),
      () => toValue(isTemporalAntialiasingOn),
    ],
    ([activeCamera, newQualityTier, newOcclusionRadius, newIsTemporalAntialiasingOn]) => {
      postPipeline.value?.dispose();
      // The witness settles a view in one frame, which a temporal resolve's history and jitter cannot
      const tierSettings = witness
        ? { ...QualityTierSettingsMap[newQualityTier], antialiasingMode: AntialiasingMode.Smaa }
        : QualityTierSettingsMap[newQualityTier];
      const qualityTierSettings = newIsTemporalAntialiasingOn
        ? tierSettings
        : { ...tierSettings, antialiasingMode: AntialiasingMode.Smaa };
      // The reach the frame draws, so the witness's occlusion target draws what the scene does
      const drawnOcclusionRadius = qualityTierSettings.isOcclusionEnabled ? newOcclusionRadius : 0;
      const renderer = host.renderer();
      postPipeline.value =
        activeCamera && renderer
          ? createPostPipeline({
              ...postInputs,
              camera: activeCamera,
              occlusionRadius: drawnOcclusionRadius,
              qualityTierSettings,
              renderer,
              scene: host.scene(),
            })
          : undefined;
      if (sceneContext && activeCamera && renderer)
        sceneContext.value = {
          camera: activeCamera,
          cloudLayer,
          fog: postInputs.fogUniforms,
          occlusionRadius: drawnOcclusionRadius,
          renderer,
          scene: host.scene(),
          sky,
          whiteBalance: postInputs.postUniforms.whiteBalance,
        };
    },
  );

  host.draw(() => {
    if (!postPipeline.value) return false;
    postPipeline.value.renderPipeline.render();
    return true;
  });

  onUnmounted(() => {
    postPipeline.value?.dispose();
  });

  return postPipeline;
};
