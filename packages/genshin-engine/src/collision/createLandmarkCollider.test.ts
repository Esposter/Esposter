import { createLandmarkCollider } from "#src/collision/createLandmarkCollider";
import { BoxGeometry, Group, Matrix4, Mesh, Vector3 } from "three";
import { Capsule } from "three/examples/jsm/math/Capsule.js";
import { describe, expect, test } from "vitest";

// A two metre cube whose west face stands at x = 9 in its root's frame, in a root the floating origin has moved
const createRoot = (): Group => {
  const root = new Group();
  root.position.set(-100, 0, 0);
  const landmark = new Group();
  landmark.position.set(10, 0, 0);
  landmark.add(new Mesh(new BoxGeometry(2, 2, 2)));
  root.add(landmark);
  return root;
};

// A bar a metre square and ten long, reaching along its own x from the origin
const createBarGeometry = (): BoxGeometry => new BoxGeometry(10, 1, 1).translate(5, 0, 0);

describe(createLandmarkCollider, () => {
  const RADIUS = 0.5;
  const capsule = new Capsule(new Vector3(8.75, 0, 0), new Vector3(8.75, 0.5, 0), RADIUS);

  test("pushes a capsule out of a landmark's face along its normal, in the root's frame", () => {
    expect.hasAssertions();

    const landmarkCollider = createLandmarkCollider();
    landmarkCollider.syncLandmarks(createRoot());
    const capsulePush = landmarkCollider.pushCapsule(capsule);

    expect(capsulePush?.depth).toBeCloseTo(0.25, 9);
    expect(capsulePush?.normal.toArray()).toStrictEqual([-1, 0, 0]);
  });

  test("lets go of a landmark no longer among the root's children", () => {
    expect.hasAssertions();

    const landmarkCollider = createLandmarkCollider();
    const root = createRoot();
    landmarkCollider.syncLandmarks(root);
    root.clear();
    landmarkCollider.syncLandmarks(root);

    expect(landmarkCollider.pushCapsule(capsule)).toBeUndefined();
  });

  test("casts a sphere until it touches a landmark", () => {
    expect.hasAssertions();

    const landmarkCollider = createLandmarkCollider();
    landmarkCollider.syncLandmarks(createRoot());
    const travelled = landmarkCollider.castSphere(new Vector3(0, 0, 0), new Vector3(1, 0, 0), 20, RADIUS);

    expect(travelled).toBe(8.25);
  });

  test("keeps the last clear stride when only the end of a short final stride touches", () => {
    expect.hasAssertions();

    const landmarkCollider = createLandmarkCollider();
    landmarkCollider.syncLandmarks(createRoot());
    // The face at 9 first touches the sphere after 0.4 metres, beyond the clear stride at 0.25.
    const travelled = landmarkCollider.castSphere(new Vector3(8.1, 0, 0), new Vector3(1, 0, 0), 0.45, RADIUS);

    expect(travelled).toBe(0.25);
  });

  test("casts a sphere no distance onto a landmark a stride away, and not at all where it starts touching one", () => {
    expect.hasAssertions();

    const landmarkCollider = createLandmarkCollider();
    landmarkCollider.syncLandmarks(createRoot());
    const direction = new Vector3(1, 0, 0);

    expect(landmarkCollider.castSphere(new Vector3(8.4, 0, 0), direction, 20, RADIUS)).toBe(0);
    expect(landmarkCollider.castSphere(new Vector3(8.75, 0, 0), direction, 20, RADIUS)).toBeUndefined();
  });

  test("pushes a capsule out of a placed copy where its place turns it", () => {
    expect.hasAssertions();

    // Turned a quarter about the upright, the bar reaches along z from x = 9.5, and nothing of it lies along x
    const matrix = new Matrix4().makeRotationY(-Math.PI / 2).setPosition(9.5, 0, 0);
    const landmarkCollider = createLandmarkCollider();
    landmarkCollider.syncPlacedGeometries("", [{ geometry: createBarGeometry(), matrices: [matrix] }]);
    const besideBar = new Capsule(new Vector3(8.75, 0, 5), new Vector3(8.75, 0.25, 5), RADIUS);
    const capsulePush = landmarkCollider.pushCapsule(besideBar);

    expect(capsulePush?.depth).toBeCloseTo(0.25, 6);
    expect(capsulePush?.normal.x).toBeCloseTo(-1, 6);
    expect(
      landmarkCollider.pushCapsule(new Capsule(new Vector3(15, 0, 0), new Vector3(15, 0.25, 0), RADIUS)),
    ).toBeUndefined();
  });

  test("pushes a capsule out of a mirrored copy, not through it", () => {
    expect.hasAssertions();

    // Mirrored across x, the bar reaches from the origin to x = -10
    const landmarkCollider = createLandmarkCollider();
    landmarkCollider.syncPlacedGeometries("", [
      { geometry: createBarGeometry(), matrices: [new Matrix4().makeScale(-1, 1, 1)] },
    ]);
    const capsulePush = landmarkCollider.pushCapsule(
      new Capsule(new Vector3(-5, 0, 0.75), new Vector3(-5, 0.25, 0.75), RADIUS),
    );

    expect(capsulePush?.depth).toBeCloseTo(0.25, 6);
    expect(capsulePush?.normal.z).toBeCloseTo(1, 6);
  });

  test("lets a capsule through a passable copy", () => {
    expect.hasAssertions();

    const landmarkCollider = createLandmarkCollider();
    landmarkCollider.syncPlacedGeometries("", [
      { geometry: createBarGeometry(), isPassable: true, matrices: [new Matrix4()] },
    ]);
    const insideBar = new Capsule(new Vector3(5, 0, 0), new Vector3(5, 0.25, 0), RADIUS);

    expect(landmarkCollider.pushCapsule(insideBar)).toBeUndefined();
  });

  test("casts a sphere onto the copies last placed and none placed before", () => {
    expect.hasAssertions();

    const landmarkCollider = createLandmarkCollider();
    const geometry = createBarGeometry();
    const castDown = (): number =>
      landmarkCollider.castSphere(new Vector3(5, 20, 0), new Vector3(0, -1, 0), 40, RADIUS) ?? 0;
    landmarkCollider.syncPlacedGeometries("", [{ geometry, matrices: [new Matrix4().makeTranslation(0, 10, 0)] }]);
    const highTravelled = castDown();
    landmarkCollider.syncPlacedGeometries("", [{ geometry, matrices: [new Matrix4()] }]);
    const lowTravelled = castDown();
    landmarkCollider.syncPlacedGeometries("", []);

    expect(lowTravelled - highTravelled).toBeCloseTo(10, 0);
    expect(castDown()).toBe(40);
  });

  test("an owner's copies are replaced without dropping another's", () => {
    expect.hasAssertions();

    const landmarkCollider = createLandmarkCollider();
    const geometry = createBarGeometry();
    const castDown = (): number =>
      landmarkCollider.castSphere(new Vector3(5, 20, 0), new Vector3(0, -1, 0), 40, RADIUS) ?? 0;
    landmarkCollider.syncPlacedGeometries("a", [{ geometry, matrices: [new Matrix4()] }]);
    landmarkCollider.syncPlacedGeometries("b", [{ geometry, matrices: [new Matrix4().makeTranslation(0, 10, 0)] }]);
    const highTravelled = castDown();
    landmarkCollider.syncPlacedGeometries("b", []);

    expect(castDown() - highTravelled).toBeCloseTo(10, 0);
  });
});
