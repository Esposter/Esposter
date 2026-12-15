import type { CharacterMotionRecord } from "#src/models/character/CharacterMotion";
import type { Kit } from "#src/models/kit/Kit";
import type { KitAction } from "#src/models/kit/KitAction";

import { createCharacterClipPlayer } from "#src/services/character/motion/createCharacterClipPlayer";
import { createCharacterClips } from "#src/services/character/motion/createCharacterClips";
import { createKitState } from "#src/services/kit/createKitState";
import { LocomotionState, POSE_CROSSFADE_SECONDS } from "genshin-engine";
import { Bone, Skeleton, SkinnedMesh } from "three";
import { assert, describe, expect, test } from "vitest";

const clip = (end: number) => ({
  bones: {
    a: {
      position: [
        [0, 0, 0],
        [end, 0, 0],
      ],
      rotation: [],
      scale: [],
    },
  },
  duration: 1,
});
const createFixture = (record: CharacterMotionRecord) => {
  const bone = new Bone();
  bone.name = "a";
  const mesh = new SkinnedMesh();
  mesh.add(bone);
  mesh.bind(new Skeleton([bone]));
  mesh.animations = createCharacterClips(mesh.skeleton, record);
  const player = createCharacterClipPlayer(mesh);
  assert.isDefined(player);
  return { bone, player };
};

describe(createCharacterClipPlayer, () => {
  const TARGETING_AREA = { angle: 1, height: 1, radius: 1 };

  test("only the incoming rotation tracks remain controlled after a blend", () => {
    expect.hasAssertions();

    const root = new Bone();
    root.name = "a";
    const child = new Bone();
    child.name = "b";
    root.add(child);
    const mesh = new SkinnedMesh();
    mesh.add(root);
    mesh.bind(new Skeleton([root, child]));
    const turn = { position: [], rotation: [[0, 0, 1, 1]], scale: [] };
    mesh.animations = createCharacterClips(mesh.skeleton, {
      Idle: { bones: { a: turn, "a/b": turn }, duration: 1 },
      Walk: { bones: { a: turn }, duration: 1 },
    });
    const player = createCharacterClipPlayer(mesh);
    assert.isDefined(player);
    const state = createKitState();
    player.update({ state: LocomotionState.Idle, stateSeconds: 0 }, state, undefined, 1);
    const walk = { state: LocomotionState.Walk, stateSeconds: 0 };
    player.update(walk, state, undefined, POSE_CROSSFADE_SECONDS / 2);

    expect(mesh.skeleton.bones.map(player.checkIsRotationControlled)).toStrictEqual([true, true]);

    player.update(walk, state, undefined, POSE_CROSSFADE_SECONDS / 2);

    expect(mesh.skeleton.bones.map(player.checkIsRotationControlled)).toStrictEqual([true, false]);

    player.dispose();
  });

  test("a named locomotion track plays unless the pack provides a state override", () => {
    expect.hasAssertions();

    const { bone, player } = createFixture({
      Ani_Avatar_Girl_RunCycle: clip(4),
      Ani_Avatar_Girl_WalkCycle: clip(6),
      Walk: clip(2),
    });
    const state = createKitState();
    player.update({ state: LocomotionState.Run, stateSeconds: 1.5 }, state, undefined, 1);

    expect(bone.position.x).toBeCloseTo(2);

    player.update({ state: LocomotionState.Walk, stateSeconds: 0.5 }, state, undefined, 1);

    expect(bone.position.x).toBeCloseTo(1);

    player.dispose();
  });

  test("cycles use simulation time, a one-shot holds its end and a missing clip releases the skeleton", () => {
    expect.hasAssertions();

    const { bone, player } = createFixture({ Idle: clip(2), Plunge: clip(3) });
    const state = createKitState();
    const idle = { state: LocomotionState.Idle, stateSeconds: 1.5 };
    player.update(idle, state, undefined, 1);
    player.update(idle, state, undefined, 0);

    expect(bone.position.x).toBeCloseTo(1);

    player.update({ state: LocomotionState.Plunge, stateSeconds: 2 }, state, undefined, 1);

    expect(bone.position.x).toBeCloseTo(3);
    expect(player.update({ state: LocomotionState.Walk, stateSeconds: 0 }, state, undefined, 1)).toBe(false);
    expect(bone.position.x).toBe(0);

    player.dispose();
  });

  test("the actual combo strike overrides locomotion at its action time and releases on a swap", () => {
    expect.hasAssertions();

    const { bone, player } = createFixture({ Idle: clip(1), NormalAttack: clip(2), NormalAttack2: clip(4) });
    const first: KitAction = { hits: [], seconds: 2, targetingArea: TARGETING_AREA };
    const second = { ...first };
    const kit = { normalAttacks: [first, second] } as Kit;
    const phase = { state: LocomotionState.Idle, stateSeconds: 0 };
    const state = { ...createKitState(), action: second, actionLengthSeconds: 2, actionSeconds: 0.5 };
    player.update(phase, state, kit, 1);

    expect(bone.position.x).toBeCloseTo(1);

    state.action = first;
    state.actionSeconds = 1.5;
    player.update(phase, state, kit, 1);

    expect(bone.position.x).toBeCloseTo(1.5);

    player.update(phase, createKitState(), kit, 1);

    expect(bone.position.x).toBe(0);

    player.dispose();
  });

  test("blends from a cycle into a landing without continuing the airborne clock", () => {
    expect.hasAssertions();

    const { bone, player } = createFixture({ Fall: clip(2), HighPlunge: clip(4) });
    const highPlunge: KitAction = { hits: [], seconds: 1, targetingArea: TARGETING_AREA };
    const kit = { highPlunge, normalAttacks: [] as KitAction[] } as Kit;
    const phase = { state: LocomotionState.Fall, stateSeconds: 0.5 };
    player.update(phase, createKitState(), kit, 1);
    const state = { ...createKitState(), action: highPlunge, actionLengthSeconds: 1, actionSeconds: 0.75 };
    player.update(phase, state, kit, POSE_CROSSFADE_SECONDS / 2);

    expect(bone.position.x).toBeCloseTo(2);

    player.update(phase, state, kit, POSE_CROSSFADE_SECONDS / 2);

    expect(bone.position.x).toBeCloseTo(3);

    player.dispose();
  });

  test("binds a path-specific rotation and a constant scale on a rig with repeated leaf names", () => {
    expect.hasAssertions();

    const root = new Bone();
    root.name = "a";
    const child = new Bone();
    child.name = "b";
    root.add(child);
    const other = new Bone();
    other.name = child.name;
    const mesh = new SkinnedMesh();
    mesh.add(root, other);
    mesh.bind(new Skeleton([root, child, other]));
    const track = {
      position: [],
      rotation: [
        [0, 0, 0, 1],
        [0, 0, 1, 0],
      ],
      scale: [[2, 2, 2]],
    };
    mesh.animations = createCharacterClips(mesh.skeleton, {
      Idle: { bones: { b: track }, duration: 1 },
      Run: { bones: { "a/b": track }, duration: 1 },
    });
    const player = createCharacterClipPlayer(mesh);
    assert.isDefined(player);
    const state = createKitState();

    expect(player.update({ state: LocomotionState.Idle, stateSeconds: 0 }, state, undefined, 1)).toBe(false);

    player.update({ state: LocomotionState.Run, stateSeconds: 0.5 }, state, undefined, 1);

    expect(child.quaternion.z).toBeCloseTo(Math.SQRT1_2);
    expect(child.scale.x).toBe(2);
    expect(other.scale.x).toBe(1);

    player.dispose();
  });
});
