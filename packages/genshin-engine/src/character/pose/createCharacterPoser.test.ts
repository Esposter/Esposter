import type { Locomotion } from "#src/models/locomotion/Locomotion";

import { POSE_CHEST_BREATH_RADIANS } from "#src/character/pose/constants";
import { createCharacterPoser } from "#src/character/pose/createCharacterPoser";
import { expectRotation } from "#src/character/pose/expectRotation.test";
import { MmdBoneName } from "#src/models/character/MmdBoneName";
import { LocomotionState } from "#src/models/locomotion/LocomotionState";
import { Bone, Quaternion, Skeleton, SkinnedMesh, Vector3 } from "three";
import { describe, expect, test } from "vitest";

// A chain of two bones, the upper's rest and the head's rest given by the caller, the head held on the upper
const createChain = (upperRest: Quaternion, headRest: Quaternion, names: [string, string]): SkinnedMesh => {
  const [upperName, headName] = names;
  const upper = new Bone();
  upper.name = upperName;
  upper.quaternion.copy(upperRest);
  const head = new Bone();
  head.name = headName;
  head.position.set(0, 1, 0);
  head.quaternion.copy(headRest);
  upper.add(head);
  const mesh = new SkinnedMesh();
  mesh.add(upper);
  mesh.bind(new Skeleton([upper, head]));
  return mesh;
};
const getWorldRotation = (mesh: SkinnedMesh, name: string): Quaternion =>
  mesh.skeleton.getBoneByName(name)?.getWorldQuaternion(new Quaternion()) ?? new Quaternion();
// A left arm whose shoulder rests at the rotation given, its elbow and wrist each a unit along the bone before it
const createArm = (armRest: Quaternion): SkinnedMesh => {
  const arm = new Bone();
  arm.name = MmdBoneName.LeftArm;
  arm.quaternion.copy(armRest);
  const elbow = new Bone();
  elbow.name = MmdBoneName.LeftElbow;
  elbow.position.set(1, 0, 0);
  const wrist = new Bone();
  wrist.name = MmdBoneName.LeftWrist;
  wrist.position.set(1, 0, 0);
  arm.add(elbow);
  elbow.add(wrist);
  const mesh = new SkinnedMesh();
  mesh.add(arm);
  mesh.bind(new Skeleton([arm, elbow, wrist]));
  return mesh;
};
const getWorldPosition = (mesh: SkinnedMesh, name: string): Vector3 =>
  mesh.skeleton.getBoneByName(name)?.getWorldPosition(new Vector3()) ?? new Vector3();

describe(createCharacterPoser, () => {
  const LOCOMOTION: Locomotion = {
    capsuleHeight: 2,
    capsuleRadius: 0.5,
    climbJumpHeight: 1,
    climbJumpSeconds: 1,
    climbSpeed: 1,
    dashSeconds: 1,
    dashSpeed: 1,
    drownSeconds: 1,
    glideForwardSpeed: 1,
    glideMinHeight: 1,
    glideSinkSpeed: 1,
    gravity: 10,
    jumpHeight: 1,
    maxFallSpeed: 5,
    maxWalkableSlope: 1,
    plungeSpeed: 1,
    runSpeed: 6,
    sprintSpeed: 1,
    stepHeight: 0.5,
    swimDashSpeed: 1,
    swimDepth: 1,
    swimSpeed: 1,
    walkSpeed: 1,
  };
  const update = { delta: 1, locomotion: LOCOMOTION, phase: { state: LocomotionState.Idle, stateSeconds: 1 } };

  test("a partial clip keeps its rotation while the other joints still move", () => {
    expect.hasAssertions();

    const mesh = createChain(new Quaternion(), new Quaternion(), [MmdBoneName.LeftArm, MmdBoneName.RightArm]);
    const poser = createCharacterPoser(mesh);
    const [left, right] = mesh.skeleton.bones;
    poser.update({ ...update, checkIsRotationControlled: (bone) => bone === left });

    expect(left?.quaternion.z).toBe(0);
    expect(right?.quaternion.z).not.toBe(0);

    poser.update(update);

    expect(left?.quaternion.z).not.toBe(0);
  });

  test("poses a bone in its rest frame, so a rotated rest holds the same pose as an identity one", () => {
    expect.hasAssertions();

    const upperRest = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), 0.7);
    const headRest = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.4);
    const identity = createChain(new Quaternion(), new Quaternion(), [MmdBoneName.Upper, MmdBoneName.Head]);
    const rotated = createChain(upperRest, headRest, [MmdBoneName.Upper, MmdBoneName.Head]);
    createCharacterPoser(identity).update(update);
    createCharacterPoser(rotated).update(update);

    expectRotation(
      getWorldRotation(rotated, MmdBoneName.Head),
      getWorldRotation(identity, MmdBoneName.Head).multiply(upperRest.clone().multiply(headRest)),
    );
  });

  test("raises an arm resting lowered to the T first, so an A-pose arm holds the same pose as a T one", () => {
    expect.hasAssertions();

    const tArm = createArm(new Quaternion());
    const aArm = createArm(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -0.7));
    createCharacterPoser(tArm).update(update);
    createCharacterPoser(aArm).update(update);

    for (const name of [MmdBoneName.LeftElbow, MmdBoneName.LeftWrist])
      expect(getWorldPosition(aArm, name).distanceTo(getWorldPosition(tArm, name))).toBeCloseTo(0);
  });

  test("poses only the bones its name map names, under the model's own names", () => {
    expect.hasAssertions();

    const mesh = createChain(new Quaternion(), new Quaternion(), ["Spine", "Head"]);
    createCharacterPoser(mesh, { [MmdBoneName.Upper]: "Spine" }).update(update);

    // The idle breath at its crest lifts the chest by its breath's radians
    expect(getWorldRotation(mesh, "Spine").angleTo(new Quaternion())).toBeCloseTo(POSE_CHEST_BREATH_RADIANS, 10);
    expect(mesh.skeleton.getBoneByName("Head")?.quaternion.toArray()).toStrictEqual(new Quaternion().toArray());
  });
});
