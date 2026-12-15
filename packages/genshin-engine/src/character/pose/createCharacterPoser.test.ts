import { POSE_CHEST_BREATH_RADIANS, POSE_GAITS } from "#src/character/pose/constants";
import { createCharacterPoser } from "#src/character/pose/createCharacterPoser";
import { expectRotation } from "#src/character/pose/expectRotation.test";
import { MmdBoneName } from "#src/models/character/MmdBoneName";
import { LocomotionState } from "#src/models/locomotion/LocomotionState";
import { Bone, Quaternion, Skeleton, SkinnedMesh, Vector3 } from "three";
import { assert, describe, expect, test } from "vitest";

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

const createLegRig = (length: number) => {
  const center = new Bone();
  center.name = MmdBoneName.Center;
  center.position.y = 10;
  const bones = [center];
  for (const [leg, knee, ankle] of [
    [MmdBoneName.LeftLeg, MmdBoneName.LeftKnee, MmdBoneName.LeftAnkle],
    [MmdBoneName.RightLeg, MmdBoneName.RightKnee, MmdBoneName.RightAnkle],
  ] as const) {
    let parent = center;
    for (const name of [leg, knee, ankle]) {
      const bone = new Bone();
      bone.name = name;
      if (parent !== center) bone.position.y = -5;
      parent.add(bone);
      bones.push(bone);
      parent = bone;
    }
  }
  const mesh = new SkinnedMesh();
  mesh.scale.setScalar(length / 10);
  mesh.add(center);
  mesh.bind(new Skeleton(bones));
  return { center, mesh };
};

describe(createCharacterPoser, () => {
  const update = { delta: 1, phase: { state: LocomotionState.Idle, stateSeconds: 1 }, travelMetres: 0 };

  test.each([
    [LocomotionState.Walk, 1, 0.2, undefined],
    // The short leg reaches 0.35 radians at the end of a quarter stride.
    [LocomotionState.Walk, 0.6, 0.2, 4 * 0.6 * Math.sin(0.35)],
    [LocomotionState.Run, 0.8, 0.14, undefined],
    [LocomotionState.Sprint, 1.1, 0.12, undefined],
  ] as const)(
    "the supporting foot stays level and holds its ground along a %s stride on %f m legs",
    (state, length, halfContact, shortenedStride) => {
      expect.hasAssertions();

      const { center, mesh } = createLegRig(length);
      const poser = createCharacterPoser(mesh);
      const gait = POSE_GAITS[state];
      assert.isDefined(gait);
      const phase = { state, stateSeconds: 1 };
      const stride = shortenedStride ?? gait.strideMetres;
      poser.update({ ...update, phase });

      expect(getWorldPosition(mesh, MmdBoneName.RightAnkle).y).toBeCloseTo(0);
      expect(getWorldPosition(mesh, MmdBoneName.LeftAnkle).y).toBeGreaterThan(0);

      let previous = 0;
      let drift = 0;
      let lift = 0;
      let tilt = 0;
      for (let frame = -10; frame <= 10; frame++) {
        const distance = (0.5 + (halfContact * frame) / 10) * stride;
        const travelMetres = distance - previous;
        mesh.position.z = distance;
        poser.update({ ...update, delta: 1 / 60, phase, travelMetres });
        previous = distance;
        const position = getWorldPosition(mesh, MmdBoneName.LeftAnkle);
        drift = Math.max(drift, Math.abs(position.z - stride / 2));
        lift = Math.max(lift, Math.abs(position.y));
        tilt = Math.max(tilt, getWorldRotation(mesh, MmdBoneName.LeftAnkle).angleTo(new Quaternion()));
      }

      expect(drift).toBeLessThan(0.001);
      expect(lift).toBeLessThan(0.001);
      expect(tilt).toBeLessThan(0.001);

      const planted = getWorldPosition(mesh, MmdBoneName.LeftAnkle);
      poser.update({ ...update, phase });

      expect(getWorldPosition(mesh, MmdBoneName.LeftAnkle).distanceTo(planted)).toBeLessThan(0.001);

      poser.dispose();

      expect(center.position.y).toBe(10);
    },
  );

  test("a short sprinter can reach the whole swing without bringing the ankle up to the hip", () => {
    expect.hasAssertions();

    const { mesh } = createLegRig(0.5);
    const poser = createCharacterPoser(mesh);
    const phase = { state: LocomotionState.Sprint, stateSeconds: 1 };
    let clearance = Infinity;
    for (let frame = 0; frame < 320; frame++) {
      poser.update({ delta: 1 / 60, phase, travelMetres: 0.01 });
      const hip = getWorldPosition(mesh, MmdBoneName.RightLeg);
      const foot = getWorldPosition(mesh, MmdBoneName.RightAnkle);
      clearance = Math.min(clearance, hip.y - foot.y);
    }

    expect(clearance).toBeGreaterThan(0.001);
  });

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
