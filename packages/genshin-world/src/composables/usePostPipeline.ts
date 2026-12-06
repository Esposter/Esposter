import type { CloudLayerUniforms, PostPipeline, PostPipelineOptions, QualityTier, SkyUniforms } from "genshin-engine";
import type { MaybeRefOrGetter } from "vue";

import { SceneContextKey } from "#src/services/scene/SceneContextKey";
import { SceneWitnessKey } from "#src/services/scene/SceneWitnessKey";
import { isWebGPURenderer, useLoop, useTres } from "@tresjs/core";
import { watchImmediate } from "@vueuse/core";
import { AntialiasingMode, createPostPipeline, QualityTierSettingsMap } from "genshin-engine";
import { inject, onUnmounted, shallowRef, toValue } from "vue";

// The engine's post chain draws each frame in place of TresJS's plain render of the scene. The camera registers after
// The canvas mounts, so the chain is built once the camera exists, and rebuilt only when the camera, the tier or the
// Occlusion's reach changes. Called from a component inside the canvas, whose context it reads. The chain is handed
// Back so the tuning panel reaches its passes. Under the witness render the chain resolves edges without a temporal
// History, and a host that asks is handed what it renders with
export const usePostPipeline = (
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
  const { camera, renderer, scene } = useTres();
  /* oxlint-disable no-restricted-globals -- exception: the parity page reaches a published scene's own parts with no
     prop for a host to see */
  const witness = inject(SceneWitnessKey, null);
  const sceneContext = inject(SceneContextKey, null);
  /* oxlint-enable no-restricted-globals */
  const { render } = useLoop();
  const postPipeline = shallowRef<PostPipeline>();

  watchImmediate(
    [
      () => camera.value,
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
      postPipeline.value =
        activeCamera && isWebGPURenderer(renderer)
          ? createPostPipeline({
              ...postInputs,
              camera: activeCamera,
              occlusionRadius: drawnOcclusionRadius,
              qualityTierSettings,
              renderer,
              scene: scene.value,
            })
          : undefined;
      if (sceneContext && activeCamera && isWebGPURenderer(renderer))
        sceneContext.value = {
          camera: activeCamera,
          cloudLayer,
          fog: postInputs.fogUniforms,
          occlusionRadius: drawnOcclusionRadius,
          renderer,
          scene: scene.value,
          sky,
          whiteBalance: postInputs.postUniforms.whiteBalance,
        };
    },
  );

  render((notifySuccess) => {
    if (!postPipeline.value) return;
    postPipeline.value.renderPipeline.render();
    notifySuccess();
  });

  onUnmounted(() => {
    postPipeline.value?.dispose();
  });

  return postPipeline;
};
