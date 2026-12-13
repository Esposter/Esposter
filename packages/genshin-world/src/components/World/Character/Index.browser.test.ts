import type { KitContext } from "#src/models/kit/KitContext";
import type { InputState } from "genshin-engine";

import WorldCharacterScene from "#src/components/World/Character/Index.vue";
import { BodyType } from "#src/models/character/BodyType";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createParty } from "#src/services/party/createParty";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { BodyTypeLocomotionMap } from "#src/services/world/locomotion/BodyTypeLocomotionMap";
import { sleep, takeOne } from "@esposter/shared";
import {
  createGrassTrail,
  createIdleInputState,
  createLandmarkCollider,
  createStamina,
  LocomotionState,
  STAMINA_MAX,
} from "genshin-engine";
import { AnimationClip, Bone, Object3D, Skeleton, SkinnedMesh, Vector3, VectorKeyframeTrack } from "three";
import { assert, describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, ScenePerspectiveCamera, useSceneFrame } from "vue-threejs-headless";

// The party's kit with no combatant on the field, so its kit plays nothing and the body's move alone is read
const createFieldKitContext = (): KitContext => {
  const fieldKitContext: Partial<KitContext> = {
    characterIdCombatantMap: new Map(),
    kitEffectState: { effects: [] },
    locomotionState: LocomotionState.Idle,
    outbox: [],
    party: createParty([TRAVELER_CHARACTER_ID]),
    stamina: createStamina(STAMINA_MAX),
    worldEffects: [],
  };
  return fieldKitContext as KitContext;
};

// Records the active camera's pose on each frame, from the frame's own clock, at the default priority
const createFramePoseReader = (poses: Vector3[]) =>
  defineComponent({
    setup: () => {
      useSceneFrame(({ camera }) => {
        if (camera) poses.push(camera.position.clone());
      });
      return () => null;
    },
  });

const createCharacterScene = (body: Object3D, inputState: InputState, isMoveHeld: boolean) =>
  h(WorldCharacterScene, {
    body,
    getGroundHeight: () => 0,
    grassTrail: createGrassTrail(),
    inputState,
    isHeld: false,
    isMoveHeld,
    isOrbiting: false,
    kitContext: createFieldKitContext(),
    landmarkCollider: createLandmarkCollider(),
    locomotion: BodyTypeLocomotionMap[BodyType.MediumFemale],
    origin: new Vector3(),
    waterLevel: -100,
  });

// The poses a default-priority frame callback reads, one set beside the character before it and one after it
const renderCharacter = (
  body: Object3D,
  inputState: InputState,
  isMoveHeld: boolean,
  framePoses?: { after: Vector3[]; before: Vector3[] },
) =>
  render(
    defineComponent({
      setup: () => () =>
        h(SceneCanvas, { createRenderer: createSceneRenderer, style: { height: "100%", width: "100%" } }, () => [
          h(ScenePerspectiveCamera, { far: 2000, fov: 45, position: [0, 2, 0] }),
          ...(framePoses ? [h(createFramePoseReader(framePoses.before))] : []),
          createCharacterScene(body, inputState, isMoveHeld),
          ...(framePoses ? [h(createFramePoseReader(framePoses.after))] : []),
        ]),
    }),
  );

describe("worldCharacterScene", () => {
  const WALK_MS = 1000;
  // The frames the follow camera takes its start in, before its eye is read off the body
  const SETTLE_MS = 500;

  test("a model attached after mount plays its idle clip and releases it when detached", async () => {
    expect.hasAssertions();

    const body = new Object3D();
    const screen = await renderCharacter(body, createIdleInputState(), false);
    const mesh = new SkinnedMesh();
    const bone = new Bone();
    mesh.add(bone);
    mesh.bind(new Skeleton([bone]));
    mesh.animations = [
      new AnimationClip(LocomotionState.Idle, 1, [new VectorKeyframeTrack(`${bone.uuid}.position`, [0], [1, 0, 0])]),
    ];
    body.add(mesh);

    await sleep(SETTLE_MS);

    expect(bone.position.x).toBe(1);

    body.remove(mesh);
    await sleep(SETTLE_MS);

    expect(bone.position.x).toBe(0);

    await screen.unmount();
  });

  test("the character walks under its move across the canvas's frames, with the camera behind it", async () => {
    expect.hasAssertions();

    const body = new Object3D();
    const inputState: InputState = { ...createIdleInputState(), moveForward: 1 };
    const screen = await renderCharacter(body, inputState, false);
    await sleep(WALK_MS);
    const start = body.position.clone();
    await sleep(WALK_MS);

    expect(body.position.distanceTo(start)).toBeGreaterThan(0.5);

    await screen.unmount();
  });

  test("the follow camera moves the camera before a default-priority frame callback reads its pose", async () => {
    expect.hasAssertions();

    const body = new Object3D();
    const inputState: InputState = { ...createIdleInputState(), moveForward: 1 };
    const framePoses: { after: Vector3[]; before: Vector3[] } = { after: [], before: [] };
    const screen = await renderCharacter(body, inputState, false, framePoses);
    await sleep(WALK_MS);

    const isCameraMoving = framePoses.after.some(
      (pose, index) => index > 0 && !pose.equals(takeOne(framePoses.after, index - 1)),
    );

    expect(isCameraMoving).toBe(true);
    expect(framePoses.before).toStrictEqual(framePoses.after);

    await screen.unmount();
  });

  test("holding Tab stops the character walking", async () => {
    expect.hasAssertions();

    const body = new Object3D();
    const inputState: InputState = { ...createIdleInputState(), moveForward: 1 };
    const screen = await renderCharacter(body, inputState, true);
    await sleep(WALK_MS);
    const start = body.position.clone();
    await sleep(WALK_MS);

    expect(body.position.distanceTo(start)).toBe(0);

    await screen.unmount();
  });

  test("the follow camera starts behind the character's facing, not the aim the camera was handed", async () => {
    expect.hasAssertions();

    const body = new Object3D();
    // The camera is handed an aim along +X, a yaw of -PI / 2, and the character faces 0 at the start. A follow camera
    // That kept the handed aim would stand its eye on that yaw, so the bearing of the eye from the body is what is read
    const { camera, screen } = await mountScene(
      h(ScenePerspectiveCamera, { far: 2000, fov: 45, lookAt: [10, 2, 0], position: [0, 2, 0] }),
      createCharacterScene(body, createIdleInputState(), false),
    );
    await sleep(SETTLE_MS);
    const sceneCamera = camera.value;
    assert.exists(sceneCamera);
    // The eye stands on the arm out from the body's pivot, so the bearing of its offset from the body is the yaw the
    // Camera starts from
    const offset = sceneCamera.position.clone().sub(body.position);

    // A bearing reads 0 for an eye on the body's own column, so the arm's length is checked before the bearing
    expect(Math.hypot(offset.x, offset.z)).toBeGreaterThan(0);
    expect(Math.atan2(offset.x, offset.z)).toBeCloseTo(body.rotation.y);

    await screen.unmount();
  });
});
