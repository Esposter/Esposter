/* oxlint-disable sequential-loops/no-await-in-loop -- Order is the contract: each frame lands before the next steps */
// The engine's own test scene, "block field": seeded boxes culled on the GPU, a ring of knots and domes each in its own
// Material and a pool of water, under one sun with god rays, drawn through the engine's post chain. It measures the
// Engine alone and is not any game's content
import { createDrawOrderCheck } from "#src/services/engineProbe/page/createDrawOrderCheck";
import { getQuantile } from "#src/services/shared/getQuantile";
import { getOrCreate, getResultAsync, InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import {
  createFogUniforms,
  createGenshinRenderer,
  createGodraysLight,
  createInstancedGeometry,
  createInstanceMatrixBuffer,
  createInstanceMatrixNode,
  createLightUniforms,
  createPassTimer,
  createPlantCulling,
  createPostPipeline,
  createPostUniforms,
  createRampTexture,
  createSeededRandom,
  createSkyUniforms,
  createSunLight,
  createToonMaterial,
  createWaterFlowUniforms,
  createWaterMaterial,
  createWaterUniforms,
  QualityTier,
  QualityTierSettingsMap,
} from "genshin-engine";
import {
  BoxGeometry,
  CircleGeometry,
  HemisphereLight,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  TorusKnotGeometry,
  Vector3,
} from "three";
import { uniform } from "three/tsl";
import { z } from "zod";

const BOX_COUNT = 4000;
const FIELD_SIZE = 200;
// Separate meshes, each with a material of its own, so the draws and programs a varied view costs are in the numbers
const PROP_COUNT = 120;
const PROP_COLORS = [0x4f86c6, 0xd9b44a, 0x8a5fb0, 0x5aa66a, 0xc65a5a, 0xe0e0d8];
const WARM_UP_FRAMES = 30;
const TIMED_FRAMES = 60;

const run = async () => {
  const params = new URLSearchParams(window.location.search);
  const tier = z.enum(QualityTier).parse(params.get("tier") ?? QualityTier.High);
  const isOutlined = params.get("outlines") !== "false";
  const qualityTierSettings = QualityTierSettingsMap[tier];
  const canvas = window.document.querySelector("canvas");
  if (!canvas) throw new InvalidOperationError(Operation.Read, run.name, "the page has no canvas");
  const renderer = createGenshinRenderer(canvas, { honoursPowerPreference: false });
  await renderer.init();
  renderer.shadowMap.enabled = true;
  const passTimer = createPassTimer(renderer);
  const drawOrderCheck = createDrawOrderCheck(renderer);

  const scene = new Scene();
  const camera = new PerspectiveCamera(60, canvas.width / canvas.height, 0.1, 400);
  camera.position.set(0, 12, 40);
  camera.lookAt(0, 0, 0);
  const lightUniforms = createLightUniforms();
  lightUniforms.lightColor.value.set(0xffffff);
  const rampTexture = createRampTexture({ resolution: 64, shade: 0.35, softness: 0.1, terminator: 0.5 });
  const { cascadeCount, shadowMapSize } = qualityTierSettings;
  const { cascadedShadowNode, light } = createSunLight({
    cascadeCount,
    cloudShadowSeed: 1,
    maxFar: 150,
    shadowMapSize,
  });
  light.position.set(40, 60, 30);
  light.intensity = 2;
  scene.add(light, light.target, new HemisphereLight(0x8899bb, 0x445533, 1));

  const ground = new Mesh(
    new PlaneGeometry(FIELD_SIZE, FIELD_SIZE).rotateX(-Math.PI / 2),
    createToonMaterial({ color: 0x5f7a4a, isOutlined: false, lightUniforms, rampTexture }),
  );
  ground.receiveShadow = true;
  scene.add(ground);

  const random = createSeededRandom(1);
  const matrices = Array.from({ length: BOX_COUNT }, () => {
    const height = 0.5 + random() * 3;
    return new Matrix4()
      .makeScale(1, height, 1)
      .setPosition((random() - 0.5) * FIELD_SIZE, height / 2, (random() - 0.5) * FIELD_SIZE);
  });
  const attribute = createInstanceMatrixBuffer(matrices);
  const boxGeometry = new BoxGeometry();
  const clipFromModel = uniform(new Matrix4());
  const culling = createPlantCulling({
    attribute,
    bounds: { bottom: -0.5, halfWidth: 0.5, height: 1 },
    clipFromModel,
    drawDistance: FIELD_SIZE,
    eye: uniform(new Vector3().copy(camera.position)),
    indexCount: boxGeometry.getIndex()?.count ?? 0,
  });
  const instancedGeometry = createInstancedGeometry(boxGeometry, BOX_COUNT);
  instancedGeometry.setIndirect(culling.indirect);
  const boxes = new Mesh(
    instancedGeometry,
    createToonMaterial({
      color: 0xc9784f,
      instanceMatrix: createInstanceMatrixNode(attribute, culling.survivor),
      isOutlined,
      lightUniforms,
      rampTexture,
    }),
  );
  boxes.castShadow = true;
  boxes.receiveShadow = true;
  boxes.frustumCulled = false;
  scene.add(boxes);

  const propGeometries = [new TorusKnotGeometry(1, 0.35, 96, 16), new SphereGeometry(1.4, 32, 16)];
  for (let index = 0; index < PROP_COUNT; index++) {
    const prop = new Mesh(
      propGeometries[index % propGeometries.length],
      createToonMaterial({
        color: takeOne(PROP_COLORS, index % PROP_COLORS.length),
        ...(index % 3 === 0 ? { detail: { bands: [1, 0.5], metresPerTexel: 0.05, variance: 0.2 } } : {}),
        isOutlined,
        lightUniforms,
        rampTexture,
      }),
    );
    const angle = (index / PROP_COUNT) * Math.PI * 2;
    const radius = 14 + (index % 4) * 4;
    prop.position.set(Math.sin(angle) * radius, 3 + random() * 3, Math.cos(angle) * radius);
    prop.castShadow = true;
    prop.receiveShadow = true;
    scene.add(prop);
  }

  const skyUniforms = createSkyUniforms();
  skyUniforms.horizonColor.value.set(0xaac4dd);
  skyUniforms.zenithColor.value.set(0x35609a);
  const waterUniforms = createWaterUniforms();
  waterUniforms.shallowColor.value.set(0x66c2b8);
  waterUniforms.deepColor.value.set(0x1d4f7a);
  waterUniforms.deepDepth.value = 3;
  waterUniforms.foamDepth.value = 0.6;
  const water = new Mesh(
    new CircleGeometry(12, 64).rotateX(-Math.PI / 2),
    createWaterMaterial(lightUniforms, skyUniforms, waterUniforms, createWaterFlowUniforms()),
  );
  water.position.y = 0.4;
  scene.add(water);

  const godraysLight =
    qualityTierSettings.godraysStepCount > 0 ? createGodraysLight(shadowMapSize, FIELD_SIZE / 2) : undefined;
  if (godraysLight) {
    godraysLight.position.copy(light.position);
    scene.add(godraysLight, godraysLight.target);
  }

  const postPipeline = createPostPipeline({
    camera,
    fogUniforms: createFogUniforms(),
    ...(godraysLight && { godraysLight }),
    occlusionRadius: 1,
    postUniforms: createPostUniforms(),
    qualityTierSettings,
    renderer,
    scene,
  });

  const drawFrame = async (angle: number) => {
    // The camera circles the field, so every frame culls again
    camera.position.set(Math.sin(angle) * 40, 12, Math.cos(angle) * 40);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    clipFromModel.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    // The sun stands still, so the cascades are marked by hand to time the frame that redraws them
    for (const cascade of cascadedShadowNode.lights) if (cascade.shadow) cascade.shadow.needsUpdate = true;
    await new Promise<void>((resolve) => {
      window.requestAnimationFrame(() => {
        resolve();
      });
    });
    culling.cull(renderer);
    postPipeline.renderPipeline.render();
    drawOrderCheck.checkFrame(isOutlined);
  };

  for (let frame = 0; frame < WARM_UP_FRAMES; frame++) await drawFrame(frame / 100);
  await passTimer.read();
  // Drain each frame before either the query pool or the inspector's label map fills.
  const samples = new Map<string, number[]>();
  for (let frame = 0; frame < TIMED_FRAMES; frame++) {
    await drawFrame(frame / 100);
    const timings = Object.entries(await passTimer.read());
    if (timings.length === 0) throw new InvalidOperationError(Operation.Read, run.name, "no GPU timestamps");
    for (const [label, milliseconds] of timings) getOrCreate(samples, label, () => []).push(milliseconds);
  }
  const passes: Record<string, number> = {};
  const frames: Record<string, number> = {};
  const median: Record<string, number> = {};
  const p90: Record<string, number> = {};
  for (const [label, values] of samples) {
    const sorted = values.toSorted((firstDuration, secondDuration) => firstDuration - secondDuration);
    frames[label] = values.length;
    passes[label] = values.reduce((sum, value) => sum + value, 0) / values.length;
    median[label] = getQuantile(sorted, 0.5);
    p90[label] = getQuantile(sorted, 0.9);
  }
  return { boxCount: BOX_COUNT, frames, median, outlines: isOutlined, p90, passes, tier, timedFrames: TIMED_FRAMES };
};

Object.assign(window, {
  probe: await getResultAsync(run).match(
    (result) => result,
    (error) => ({ error: error.message }),
  ),
});
