import { computeGrassTrailTexelIndex } from "#src/vegetation/computeGrassTrailTexelIndex";
import { GRASS_TRAIL_EXTENT, GRASS_TRAIL_FADE_SECONDS } from "#src/vegetation/constants";
import { createGrassTrail } from "#src/vegetation/createGrassTrail";
import { stepGrassTrail } from "#src/vegetation/stepGrassTrail";
import { Vector2 } from "three";
import { describe, expect, test } from "vitest";

describe(stepGrassTrail, () => {
  const FRAME_SECONDS = 0.1;
  const SETTLED_SECONDS = 100;

  test("a negative stamp fades back to the untouched texture", () => {
    expect.hasAssertions();

    const trail = createGrassTrail();
    const untouched = structuredClone(trail.data);
    stepGrassTrail(trail, new Vector2(), new Vector2(-1, 0), FRAME_SECONDS);

    expect(trail.data).not.toStrictEqual(untouched);

    stepGrassTrail(trail, new Vector2(), new Vector2(), 6 * GRASS_TRAIL_FADE_SECONDS);

    expect(trail.data).toStrictEqual(untouched);
  });

  test("grass bends where the character walks", () => {
    expect.hasAssertions();

    const trail = createGrassTrail();
    stepGrassTrail(trail, new Vector2(0, 0), new Vector2(1, 0), FRAME_SECONDS);

    const stampedIndex = computeGrassTrailTexelIndex(0, 0);

    expect(trail.bends.slice(stampedIndex * 2, stampedIndex * 2 + 2)).toStrictEqual(new Float32Array([1, 0]));

    const farIndex = computeGrassTrailTexelIndex(3, 0);

    expect(trail.bends.slice(farIndex * 2, farIndex * 2 + 2)).toStrictEqual(new Float32Array([0, 0]));
  });

  test("a stamp fades over the trail's fade time", () => {
    expect.hasAssertions();

    const trail = createGrassTrail();
    stepGrassTrail(trail, new Vector2(0, 0), new Vector2(1, 0), FRAME_SECONDS);
    stepGrassTrail(trail, new Vector2(0, 0), new Vector2(), GRASS_TRAIL_FADE_SECONDS);

    const stampedIndex = computeGrassTrailTexelIndex(0, 0);

    expect(trail.bends[stampedIndex * 2]).toBeCloseTo(Math.exp(-1), 5);
  });

  test("uploads the trail only while a bend's byte changes", () => {
    expect.hasAssertions();

    const trail = createGrassTrail();
    stepGrassTrail(trail, new Vector2(0, 0), new Vector2(1, 0), FRAME_SECONDS);
    // Long enough for every bend to decay past the byte's resolution, so the trail is settled and still
    stepGrassTrail(trail, new Vector2(0, 0), new Vector2(), SETTLED_SECONDS);
    const settledVersion = trail.texture.version;
    stepGrassTrail(trail, new Vector2(0, 0), new Vector2(), FRAME_SECONDS);

    expect(trail.texture.version).toBe(settledVersion);

    stepGrassTrail(trail, new Vector2(0, 0), new Vector2(1, 0), FRAME_SECONDS);

    expect(trail.texture.version).toBe(settledVersion + 1);
  });

  test("a still trail's neutral bends are marked for upload before anything moves", () => {
    expect.hasAssertions();

    const trail = createGrassTrail();
    stepGrassTrail(trail, new Vector2(0, 0), new Vector2(), FRAME_SECONDS);

    expect(trail.texture.version).toBe(1);
  });

  test("crossing the trail edge clears only the cells left behind", () => {
    expect.hasAssertions();

    const trail = createGrassTrail();
    stepGrassTrail(trail, new Vector2(), new Vector2(1, 0), FRAME_SECONDS);
    stepGrassTrail(trail, new Vector2(GRASS_TRAIL_EXTENT / 2, 0), new Vector2(), FRAME_SECONDS);

    expect(trail.data[computeGrassTrailTexelIndex(-1, 0) * 2]).toBe(0);
    expect(trail.data[computeGrassTrailTexelIndex(0, 0) * 2]).toBeGreaterThan(0);
  });

  test("the trail follows the character", () => {
    expect.hasAssertions();

    const trail = createGrassTrail();
    stepGrassTrail(trail, new Vector2(0, 0), new Vector2(1, 0), FRAME_SECONDS);
    stepGrassTrail(trail, new Vector2(100, 100), new Vector2(), FRAME_SECONDS);

    expect(trail.center.value.toArray()).toStrictEqual([100.125, 100.125]);

    const formerIndex = computeGrassTrailTexelIndex(0, 0);

    expect(trail.bends.slice(formerIndex * 2, formerIndex * 2 + 2)).toStrictEqual(new Float32Array([0, 0]));
  });
});
