import { webGpuAdapter } from "#src/services/scene/webGpuAdapter.fixture";
import {
  createGenshinRenderer,
  createGrassCulling,
  createGrassTrail,
  createGroundCapture,
  createWindUniforms,
  CULLING_INSTANCE_COUNT_INDEX,
  GRASS_TRAIL_EXTENT,
  stepGrassTrail,
} from "genshin-engine";
import { Matrix4, Vector2 } from "three";
import { uniform } from "three/tsl";
import { describe, expect, onTestFinished, test } from "vitest";

// A single cell on uniformly green ground. Project its root just outside the right edge so only a leftward
// Bend can bring it into view. Read the instance count the draw itself consumes.
const createCell = async () => {
  const renderer = createGenshinRenderer(document.createElement("canvas"), { honoursPowerPreference: false });
  await renderer.init();
  const groundCapture = createGroundCapture(4 * GRASS_TRAIL_EXTENT, 4);
  renderer.setRenderTarget(groundCapture.renderTarget);
  renderer.setClearColor(0x00ff00, 1);
  renderer.clear();
  renderer.setRenderTarget(null);
  const grassTrail = createGrassTrail();
  const cameraGround = uniform(new Vector2());
  const clipFromModel = uniform(new Matrix4());
  const culling = createGrassCulling({
    bladeHeight: 1,
    cameraGround,
    clipFromModel,
    density: uniform(1),
    grassTrail,
    groundCapture,
    ring: { cellsPerSide: 1, fadeEnd: 2, fadeStart: 1, innerRadius: -1, scale: 1, spacing: 0.01 },
    segmentCount: 3,
    waterUniforms: { level: uniform(0) },
    windUniforms: createWindUniforms(),
  });
  onTestFinished(async () => {
    culling.dispose();
    grassTrail.texture.dispose();
    groundCapture.material.dispose();
    groundCapture.renderTarget.dispose();
    await renderer.dispose();
  });
  const count = async (clipX: number, groundX = 0) => {
    cameraGround.value.x = groundX;
    clipFromModel.value.set(1, 0, 0, clipX - groundX, 0, 0.1, 0, 0, 0, 0, 0, 0.5, 0, 0, 0, 1);
    culling.cull(renderer);
    return new Uint32Array(await renderer.getArrayBufferAsync(culling.indirect))[CULLING_INSTANCE_COUNT_INDEX];
  };
  return { count, grassTrail };
};

describe.skipIf(!webGpuAdapter)("grass culling", () => {
  test("grass out of view is not drawn", async () => {
    expect.hasAssertions();

    const { count } = await createCell();

    await expect(count(0)).resolves.toBe(1);
    await expect(count(1.2)).resolves.toBe(0);
  });

  test("grass whose bent tip enters view is drawn", async () => {
    expect.hasAssertions();

    const { count, grassTrail } = await createCell();

    await expect(count(1.2)).resolves.toBe(0);

    stepGrassTrail(grassTrail, new Vector2(), new Vector2(-1, 0), 0.1);

    await expect(count(1.2)).resolves.toBe(1);
  });

  test("grass beyond the trail stands upright", async () => {
    expect.hasAssertions();

    const { count, grassTrail } = await createCell();
    stepGrassTrail(grassTrail, new Vector2(), new Vector2(-1, 0), 0.1);

    await expect(count(1.2, GRASS_TRAIL_EXTENT)).resolves.toBe(0);

    stepGrassTrail(grassTrail, new Vector2(GRASS_TRAIL_EXTENT, 0), new Vector2(-1, 0), 0.1);

    await expect(count(1.2, GRASS_TRAIL_EXTENT)).resolves.toBe(1);
  });
});
