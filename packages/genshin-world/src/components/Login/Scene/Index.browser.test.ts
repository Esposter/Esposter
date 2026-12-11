import type { Object3D, Scene } from "three";
import type { PropType } from "vue";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import LoginScene from "#src/components/Login/Scene/Index.vue";
import { LoginPartFamily } from "#src/models/login/LoginPartFamily";
import { LoginStage } from "#src/models/login/LoginStage";
import { LoginTimeOfDay } from "#src/models/login/LoginTimeOfDay";
import { readLoginData } from "#src/services/login/readLoginData";
import { SCENE_FAMILY_KEY } from "#src/services/scene/constants";
import { webGpuAdapter } from "#src/services/scene/webGpuAdapter.fixture";
import { sleep, withFinalizerAsync } from "@esposter/shared";
import { QualityTier } from "genshin-engine";
import { assert, describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

const loginData = await readLoginData(GAME_DATA_LOCAL_BASE_URL);

// The door's object, the parent of the door family's group that its pieces ride in
const findDoorObject = (scene: Scene) => {
  const families: Object3D[] = [];
  scene.traverse((object) => {
    if (object.userData[SCENE_FAMILY_KEY] === LoginPartFamily.Door) families.push(object);
  });
  return families[0]?.parent;
};

describe.skipIf(!webGpuAdapter)("loginScene", () => {
  const timeoutMs = 120_000;
  // The frames the stage change's own render lands in, and the window the door's approach is read across
  const settleMs = 300;
  const approachMs = 600;

  test(
    "a per-frame door move updates no template",
    async () => {
      expect.hasAssertions();

      // The scene's compiled template, counted each time Vue renders it.
      // The canvas renders its subtree through its own renderer, past the app's global hooks.
      // So the count wraps the render function the scene is mounted with
      let renderCount = 0;
      const sceneRender: unknown = Reflect.get(LoginScene, "render");
      if (typeof sceneRender !== "function") throw new TypeError("The login scene has no render function to count");
      Reflect.set(LoginScene, "render", function (this: unknown, ...args: unknown[]) {
        renderCount++;
        return Reflect.apply(sceneRender, this, args);
      });

      const { promise: isSceneReady, resolve: resolveSceneReady } = Promise.withResolvers<void>();
      let scene: Scene | undefined;
      const sceneProps = {
        cloudLayerTextures: loginData.cloudLayerTextures,
        clouds: loginData.clouds,
        door: loginData.door,
        hulls: loginData.hulls,
        isDoorLit: false,
        paving: loginData.paving,
        qualityTier: QualityTier.Medium,
        sceneExportBaseUrl: "",
        scroll: loginData.scroll,
        sky: loginData.sky,
        stone: loginData.stone,
        stoneLight: loginData.stoneLight,
        timeOfDay: LoginTimeOfDay.Night,
        towers: loginData.towers,
        walkway: loginData.walkway,
      };
      // The scene is read from the canvas's context by a piece under it, as a scene piece reads its canvas
      const Probe = defineComponent({
        setup: () => {
          scene = useSceneContext().scene;
          return () => null;
        },
      });
      const Host = defineComponent({
        props: { stage: { required: true, type: String as PropType<LoginStage> } },
        setup: (props) => () =>
          h(
            SceneCanvas,
            { style: { height: "100%", width: "100%" } },
            {
              default: () => [
                h(LoginScene, { ...sceneProps, onReady: resolveSceneReady, stage: props.stage }),
                h(Probe),
              ],
            },
          ),
      });

      await withFinalizerAsync(
        async () => {
          const hostProps: { stage: LoginStage } = { stage: LoginStage.Title };
          const { rerender } = await render(Host, { props: hostProps });
          await isSceneReady;
          assert.exists(scene);
          const door = findDoorObject(scene);
          assert.exists(door);

          // The title's glide turns to the door's approach, which moves the door on every frame it runs
          await rerender({ stage: LoginStage.Door });
          await sleep(settleMs);
          const doorZBefore = door.position.z;
          const rendersBefore = renderCount;
          await sleep(approachMs);

          expect(door.position.z).not.toBe(doorZBefore);
          expect(renderCount).toBe(rendersBefore);
        },
        () => {
          Reflect.set(LoginScene, "render", sceneRender);
        },
      );
    },
    timeoutMs,
  );
});
