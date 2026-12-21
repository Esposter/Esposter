// The engine's own test scene, "block field": seeded boxes on a plane under one sun, drawn through the engine's post
// Chain with each box culled on the GPU. It measures the engine alone and is not any game's content
import {
  createFogUniforms,
  createGenshinRenderer,
  createInstancedGeometry,
  createInstanceMatrixBuffer,
  createLightUniforms,
  createPassTimer,
  createPlantCulling,
  createPostPipeline,
  createPostUniforms,
  createRampTexture,
  createSeededRandom,
  createSunLight,
  createToonMaterial,
  createInstanceMatrixNode,
  QualityTier,
  QualityTierSettingsMap,
} from "genshin-engine";
import { BoxGeometry, HemisphereLight, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, Scene, Vector3 } from "three";
import { uniform } from "three/tsl";

const BOX_COUNT = 4000;
const FIELD_SIZE = 200;
const WARM_UP_FRAMES = 30;
const TIMED_FRAMES = 60;

const run = async () => {
  const canvas = document.querySelector("canvas");
  if (!canvas) throw new Error("no canvas");
  const renderer = createGenshinRenderer(canvas, { honoursPowerPreference: false, isTimed: true });
  await renderer.init();
  renderer.shadowMap.enabled = true;
  const passTimer = createPassTimer(renderer);

  const scene = new Scene();
  const camera = new PerspectiveCamera(60, canvas.width / canvas.height, 0.1, 400);
  camera.position.set(0, 12, 40);
  camera.lookAt(0, 0, 0);
  const lightUniforms = createLightUniforms();
  lightUniforms.lightColor.value.set(0xffffff);
  const rampTexture = createRampTexture({ resolution: 64, shade: 0.35, softness: 0.1, terminator: 0.5 });
  const { cascadedShadowNode, light } = createSunLight({ cascadeCount: 4, maxFar: 150, shadowMapSize: 2048 });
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
      lightUniforms,
      rampTexture,
    }),
  );
  boxes.castShadow = true;
  boxes.receiveShadow = true;
  boxes.frustumCulled = false;
  scene.add(boxes);

  const postPipeline = createPostPipeline({
    camera,
    fogUniforms: createFogUniforms(),
    occlusionRadius: 1,
    postUniforms: createPostUniforms(),
    qualityTierSettings: QualityTierSettingsMap[QualityTier.High],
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
    await new Promise(requestAnimationFrame);
    culling.cull(renderer);
    postPipeline.renderPipeline.render();
  };

  for (let frame = 0; frame < WARM_UP_FRAMES; frame++) await drawFrame(frame / 100);
  await passTimer.read();
  for (let frame = 0; frame < TIMED_FRAMES; frame++) await drawFrame(frame / 100);
  const passes = await passTimer.read();
  return { boxCount: BOX_COUNT, passes };
};

Object.assign(window, {
  probe: run().catch((error: unknown) => ({ error: error instanceof Error ? error.message : String(error) })),
});
