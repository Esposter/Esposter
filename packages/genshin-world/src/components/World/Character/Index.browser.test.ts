import type { KitContext } from "#src/models/kit/KitContext";
import type { InputState } from "genshin-engine";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import WorldCharacterScene from "#src/components/World/Character/Index.vue";
import { BodyType } from "#src/models/character/BodyType";
import { CHARACTER_MOTION_PATH, CHARACTER_TERMS_PATH, TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { createCharacterPackReader } from "#src/services/character/createCharacterPackReader";
import { getCharacterPackCacheUrl } from "#src/services/character/getCharacterPackCacheUrl";
import { readCharacterMesh } from "#src/services/character/readCharacterMesh";
import { createParty } from "#src/services/party/createParty";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { BodyTypeLocomotionMap } from "#src/services/world/locomotion/BodyTypeLocomotionMap";
import { sleep, takeOne } from "@esposter/shared";
import {
  createGrassTrail,
  createIdleInputState,
  createLandmarkCollider,
  createLightUniforms,
  createStamina,
  InputAction,
  LocomotionState,
  STAMINA_MAX,
} from "genshin-engine";
import { HOSTED_ASSETS_CACHE_NAME } from "hosted-assets";
import { DataTexture, Object3D, Vector3 } from "three";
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

const createCharacterScene = (
  body: Object3D,
  inputState: InputState,
  isMoveHeld: boolean,
  grassTrail = createGrassTrail(),
) =>
  h(WorldCharacterScene, {
    body,
    getGroundHeight: () => 0,
    grassTrail,
    inputState,
    isHeld: false,
    isMoveHeld,
    isOrbiting: false,
    kitContext: createFieldKitContext(),
    landmarkCollider: createLandmarkCollider(),
    locomotion: BodyTypeLocomotionMap[BodyType.MediumFemale],
    origin: new Vector3(),
    getWaterLevel: () => -100,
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

const createHingeJoint = (name: string, x: number, parent: number) =>
  new Blob([
    new Int32Array([name.length]),
    name,
    new Int32Array([0]),
    new Float32Array([x, 0, 0]),
    new Int8Array([parent]),
    new Uint8Array(18),
  ]);
// A two-joint hinge. The PMX uses UTF-8 names and byte indices, with no materials or physics.
const createHingeModel = (): Blob =>
  new Blob([
    "PMX ",
    new Float32Array([2]),
    new Uint8Array([8, 1, 0, 1, 1, 1, 1, 1, 1]),
    // Four empty strings and one vertex at (2, 0, 0), weighted a quarter to the root and the rest to its child
    new Int32Array([0, 0, 0, 0, 1]),
    new Float32Array([2, 0, 0, 0, 1, 0, 0, 0]),
    new Uint8Array([1, 0, 1]),
    new Float32Array([0.25, 1]),
    new Int32Array([0, 0, 0, 2]),
    createHingeJoint("root", 0, -1),
    createHingeJoint("pin", 1, 0),
    new Int32Array(4),
  ]);
// Resolves on the first drawn frame where the scene has reached what a test waits on
const waitForSceneFrame = (check: () => boolean): Promise<void> =>
  new Promise((resolve) => {
    const onFrame = () => {
      if (check()) resolve();
      else window.requestAnimationFrame(onFrame);
    };
    window.requestAnimationFrame(onFrame);
  });

describe("worldCharacterScene", () => {
  const WALK_MS = 1000;
  // The frames the follow camera takes its start in, before its eye is read off the body
  const SETTLE_MS = 500;

  test("a model attached after mount plays its idle clip and releases it when detached", async ({ onTestFinished }) => {
    expect.hasAssertions();

    const turn = { position: [], rotation: [[0, 0, 1, 1]], scale: [] };
    const motion = { Idle: { bones: { root: turn, "root/pin": turn }, duration: 1 } };
    const pack = {
      "hinge/test.pmx": createHingeModel(),
      [`hinge/${CHARACTER_MOTION_PATH}`]: new Blob([JSON.stringify(motion)]),
      [CHARACTER_TERMS_PATH]: new Blob(),
    };
    const avatarId = 1;
    const cache = await caches.open(HOSTED_ASSETS_CACHE_NAME);
    const files = await Promise.all(
      Object.entries(pack).map(async ([path, blob]) => {
        const sha256 = new Uint8Array(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer())).toHex();
        const url = getCharacterPackCacheUrl(GAME_DATA_LOCAL_BASE_URL, avatarId, path, sha256);
        await cache.put(url, new Response(blob));
        onTestFinished(async () => {
          await cache.delete(url);
        });
        return { bytes: blob.size, path, sha256 };
      }),
    );
    const reader = createCharacterPackReader(GAME_DATA_LOCAL_BASE_URL, { avatarId, files, name: "hinge" });
    const body = new Object3D();
    const screen = await renderCharacter(body, createIdleInputState(), false);
    const result = await readCharacterMesh(reader, {
      characterId: avatarId,
      gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL,
      lightUniforms: createLightUniforms(),
      rampTexture: new DataTexture(),
    });
    const mesh = result.match(
      (value) => value,
      (error) => {
        throw error;
      },
    );
    const vertex = () => {
      mesh.updateMatrixWorld(true);
      return mesh.getVertexPosition(0, new Vector3());
    };

    expect(vertex().x).toBeCloseTo(2);

    body.add(mesh);

    await sleep(SETTLE_MS);

    // Two quarter turns carry the vertex to (0, 2) under the root and (-1, 1) under the child
    expect(vertex().x).toBeCloseTo(-0.75);
    expect(vertex().y).toBeCloseTo(1.25);

    body.remove(mesh);
    await sleep(SETTLE_MS);

    expect(vertex().x).toBeCloseTo(2);
    expect(vertex().y).toBeCloseTo(0);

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

  test("a moving jump bends grass only on contact with the ground", async ({ onTestFinished }) => {
    expect.hasAssertions();

    const body = new Object3D();
    const grassTrail = createGrassTrail();
    const untouchedVersion = grassTrail.texture.version;
    const pressedActions = new Set([InputAction.Jump]);
    const inputState = { ...createIdleInputState(), moveForward: 1, pressedActions };
    const { screen } = await mountScene(
      h(ScenePerspectiveCamera, { far: 2000, fov: 45, position: [0, 2, 0] }),
      createCharacterScene(body, inputState, false, grassTrail),
    );
    onTestFinished(() => screen.unmount());

    await waitForSceneFrame(() => body.position.y > 0.2);

    pressedActions.clear();
    const takeoff = grassTrail.center.value.clone();

    await waitForSceneFrame(() => grassTrail.center.value.distanceTo(takeoff) > 0);

    expect(body.position.y).toBeGreaterThan(0);
    expect(grassTrail.texture.version).toBe(untouchedVersion);

    await waitForSceneFrame(() => body.position.y === 0);

    expect(grassTrail.texture.version).toBeGreaterThan(untouchedVersion);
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
