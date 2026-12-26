import { computeJumpHeight } from "#src/services/map/computeJumpHeight";
import { createLandmarkCollider } from "genshin-engine";
import { BoxGeometry, Group, Mesh } from "three";
import { describe, expect, test } from "vitest";

describe(computeJumpHeight, () => {
  const RADIUS = 0.5;
  const GROUND_HEIGHT = 1;
  const pose = { heightOffset: 10, point: { x: 0, z: 0 }, yaw: 0 };

  test("a jump into a city lands on its street", () => {
    expect.hasAssertions();

    const street = new Mesh(new BoxGeometry(4, 2, 4).translate(0, 9, 0));
    const landmarkCollider = createLandmarkCollider();
    landmarkCollider.syncLandmarks(new Group().add(street));

    // The street's top is ten metres up, and the cast stops the stride short of it that the body then drops
    expect(computeJumpHeight(pose, () => GROUND_HEIGHT, landmarkCollider, RADIUS)).toBe(10.25);
  });

  test("a jump where nothing is built lands on the ground", () => {
    expect.hasAssertions();

    expect(computeJumpHeight(pose, () => GROUND_HEIGHT, createLandmarkCollider(), RADIUS)).toBe(GROUND_HEIGHT);
  });

  test("a jump onto a floor just under the place looked from stands over it", () => {
    expect.hasAssertions();

    // The floor's top is under the lowest point of the clear start by less than the cast's first stride
    const floorHeight = GROUND_HEIGHT + 0.9;
    const terrace = new Mesh(new BoxGeometry(4, 2, 4).translate(0, floorHeight - 1, 0));
    const landmarkCollider = createLandmarkCollider();
    landmarkCollider.syncLandmarks(new Group().add(terrace));

    expect(
      computeJumpHeight({ ...pose, heightOffset: 0 }, () => GROUND_HEIGHT, landmarkCollider, RADIUS),
    ).toBeGreaterThan(floorHeight);
  });

  test("a jump into something built keeps the game's height", () => {
    expect.hasAssertions();

    const post = new Mesh(new BoxGeometry(RADIUS, 40, RADIUS));
    const landmarkCollider = createLandmarkCollider();
    landmarkCollider.syncLandmarks(new Group().add(post));

    expect(computeJumpHeight(pose, () => GROUND_HEIGHT, landmarkCollider, RADIUS)).toBe(
      GROUND_HEIGHT + pose.heightOffset,
    );
  });
});
