<script setup lang="ts">
import type { WorldLevelRow } from "#src/models/adventureRank/WorldLevelRow";
import type { TrounceBlossom } from "#src/models/bosses/TrounceBlossom";
import type { ChestLockSource } from "#src/models/chest/ChestLockSource";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyCamp } from "#src/models/enemy/EnemyCamp";
import type { EnemyDrops } from "#src/models/enemy/EnemyDrops";
import type { EnemyTables } from "#src/models/enemy/EnemyTables";
import type { ClearedCamp } from "#src/models/exploration/ClearedCamp";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitTaunt } from "#src/models/kit/KitTaunt";
import type { RegionData } from "#src/models/world/RegionData";
import type { GroundPoint, LightUniforms } from "genshin-engine";
import type { DataTexture, Scene } from "three";

import { useEnemyCampLocks } from "#src/composables/useEnemyCampLocks";
import { useEnemySimulation } from "#src/composables/useEnemySimulation";
import { useEnemySpawns } from "#src/composables/useEnemySpawns";
import { computeEnemySightColor } from "#src/services/elementalSight/computeEnemySightColor";
import { createSightProxy } from "#src/services/elementalSight/createSightProxy";
import {
  ENEMY_CAPACITY,
  ENEMY_CAPSULE_HEIGHT,
  ENEMY_CAPSULE_RADIUS,
  ENEMY_HIT_FLASH_RADIUS,
  ENEMY_HIT_FLASH_SECONDS,
  ENEMY_HIT_TINT_SECONDS,
  ENEMY_TELEGRAPH_COLOR,
  ENEMY_TELEGRAPH_OPACITY,
  HIT_TINT_COLOR,
} from "#src/services/enemy/constants";
import { EnemyStateColorMap } from "#src/services/enemy/EnemyStateColorMap";
import { selectDrawnEnemies } from "#src/services/enemy/selectDrawnEnemies";
import { writeTelegraphs } from "#src/services/enemy/writeTelegraphs";
import { composeHeadingMatrix } from "#src/services/world/composeHeadingMatrix";
import { useWorldGroundStore } from "#src/store/ground";
import { takeOne } from "@esposter/shared";
import { createInstancedMesh, createToonMaterial } from "genshin-engine";
import { CapsuleGeometry, CircleGeometry, Color, Matrix4, MeshBasicMaterial, SphereGeometry, Vector3 } from "three";
import { SceneObject, SceneRoot, useSceneFrame, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The moments the defeated bosses fell, by their spawn keys, as the save holds them: each boss stays down from its
  // Defeat until its blossom is claimed or a teleport out of its area comes after it
  bossDefeatMap: ReadonlyMap<string, string>;
  // The enemies in the world by their spawn key, which this writes as the camps load and unload and as enemies die
  enemyMap: Map<string, Enemy>;
  // The moments the defeated enemies come back, by their spawn keys, for the camps with no boss among them
  // As the save holds them
  enemyRespawnMap: ReadonlyMap<string, string>;
  // The game's enemy tables, which each spawn's kind, stats and drops are read from
  enemyTables: EnemyTables;
  // The world's ground at a point in its own coordinates, which each enemy stands on
  getGroundHeight: (x: number, z: number) => number;
  // The world's clock, the server's where it is known, against which each defeat, load and jump is read
  getWorldNow: () => Temporal.Instant;
  // Whether a screen over the world holds it, as the game's menus pause its enemies
  isHeld: boolean;
  // Whether something covers the world, which then draws no frames, so its enemies stand still as well
  isPaused: boolean;
  // The effects on the team, whose live taunts draw the enemies' strikes within their aggro range
  kitEffectState: KitEffectState;
  // The last teleport into each area, by the area's id and the one outside every area under the empty id, which holds a
  // Boss down until a teleport lands outside its area after its defeat
  lastTeleportAts: ReadonlyMap<string, Temporal.Instant>;
  lightUniforms: LightUniforms;
  // The camps of the ley line outcrops whose fights run: each spawns whole as its fight starts, and is dropped as it is
  // Won
  outcropCamps: EnemyCamp[];
  rampTexture: DataTexture;
  regionDataMap: ReadonlyMap<string, RegionData>;
  // The scene the sight's mask is drawn from, which each enemy's stand-in is added to, lit in its element's colour
  sightScene: Scene;
  // The point the enemies target, the character's feet, which none is given while no character stands in the world
  target?: GroundPoint | undefined;
  // Each defeated boss's Trounce Blossom where it fell, which holds the boss until it is claimed or a teleport out of
  // Its area comes
  trounceBlossoms: ReadonlyMap<string, TrounceBlossom>;
  // The World Level the camps spawn at, which a change of it spawns every camp anew at
  worldLevel: number;
  // The game's world level table, which a camp's level under a World Level is read from
  worldLevelRows: readonly WorldLevelRow[];
}

const {
  bossDefeatMap,
  enemyMap,
  enemyRespawnMap,
  enemyTables,
  getGroundHeight,
  getWorldNow,
  isHeld,
  isPaused,
  kitEffectState,
  lastTeleportAts,
  lightUniforms,
  outcropCamps,
  rampTexture,
  regionDataMap,
  target,
  trounceBlossoms,
  worldLevel,
  worldLevelRows,
} = defineProps<Props>();
// A strike for combat to land on the active character, and a defeated enemy's drops for the bag and the party
const emit = defineEmits<{
  // Each camp as a lock on the chests within its reach, done once every member is dead or not spawned
  campLocks: [locks: ChestLockSource[]];
  clearCamp: [camp: ClearedCamp];
  defeat: [enemy: Enemy, enemyDrops: EnemyDrops];
  // The party entering combat once an enemy is aggravated on it, and leaving it once none has been for the grace period
  enterCombat: [];
  leaveCombat: [];
  // A boss comes back at its spawn, so its defeat and the blossom it left are gone
  respawn: [spawnKey: string];
  // A defeated boss's moment of defeat, which the save keeps until the boss comes back
  saveBossDefeat: [spawnKey: string, defeatedAt: string];
  // A defeated member of a camp with no boss comes back at this instant, which the save keeps
  saveRespawn: [spawnKey: string, respawnAt: string];
  // An enemy whose shield a hit broke, once for each time it breaks, which a boss's fight counts as its shield breaks
  shieldBreak: [enemy: Enemy];
  strike: [enemy: Enemy, taunt: KitTaunt | undefined];
}>();
const { own } = useSceneOwned();
const campLocks = useEnemyCampLocks((locks) => emit("campLocks", locks));
// Whether a camp loaded, spawned or was removed since the held picture was last written, which that picture must show
let isLoadChanged = false;
const { getCampEnemyTypes, getEnemyCamps, spawnKeyDefeatedAtMap } = useEnemySpawns({
  bossDefeatMap,
  enemyMap,
  enemyRespawnMap: () => enemyRespawnMap,
  enemyTables: () => enemyTables,
  getWorldNow,
  lastTeleportAts: () => lastTeleportAts,
  onLoad: () => {
    isLoadChanged = true;
    campLocks.reset();
  },
  onRespawn: (spawnKey) => emit("respawn", spawnKey),
  outcropCamps: () => outcropCamps,
  regionDataMap: () => regionDataMap,
  trounceBlossoms: () => trounceBlossoms,
  worldLevel: () => worldLevel,
  worldLevelRows: () => worldLevelRows,
});
const fixedStepLoop = useEnemySimulation({
  campLocks,
  enemyMap,
  enemyTables: () => enemyTables,
  getCampEnemyTypes,
  getEnemyCamps,
  getWorldNow,
  kitEffectState: () => kitEffectState,
  onCampCleared: (camp) => emit("clearCamp", camp),
  onDefeat: (enemy, enemyDrops) => emit("defeat", enemy, enemyDrops),
  onEnterCombat: () => emit("enterCombat"),
  onLeaveCombat: () => emit("leaveCombat"),
  onSaveBossDefeat: (spawnKey, defeatedAt) => emit("saveBossDefeat", spawnKey, defeatedAt),
  onSaveRespawn: (spawnKey, respawnAt) => emit("saveRespawn", spawnKey, respawnAt),
  onShieldBreak: (enemy) => emit("shieldBreak", enemy),
  onStrike: (enemy, taunt) => emit("strike", enemy, taunt),
  spawnKeyDefeatedAtMap,
  target: () => target,
});
// Every enemy is one capsule of one instanced draw, stood on the ground, turned to its heading and tinted by its state,
// And one that was hit in the last moments is tinted by the hit, with a small flash drawn at its middle
const enemyGeometry = own(new CapsuleGeometry(ENEMY_CAPSULE_RADIUS, ENEMY_CAPSULE_HEIGHT - ENEMY_CAPSULE_RADIUS * 2));
const enemyMaterial = own(createToonMaterial({ color: "#ffffff", lightUniforms, rampTexture }));
const enemyMesh = own(createInstancedMesh(enemyGeometry, enemyMaterial, ENEMY_CAPACITY));
enemyMesh.castShadow = true;
// The capsules move, so the mesh's bounds, measured once, would cull them where they once stood
enemyMesh.frustumCulled = false;
const hitFlashGeometry = own(new SphereGeometry(ENEMY_HIT_FLASH_RADIUS));
const hitFlashMaterial = own(new MeshBasicMaterial({ color: HIT_TINT_COLOR }));
const hitFlashMesh = own(createInstancedMesh(hitFlashGeometry, hitFlashMaterial, ENEMY_CAPACITY));
hitFlashMesh.frustumCulled = false;
// Each windup's telegraph is a flat disc of its attack's reach, translucent so the ground still reads beneath it
const telegraphGeometry = own(new CircleGeometry(1, 32));
const telegraphMaterial = own(
  new MeshBasicMaterial({
    color: ENEMY_TELEGRAPH_COLOR,
    depthWrite: false,
    opacity: ENEMY_TELEGRAPH_OPACITY,
    transparent: true,
  }),
);
const telegraphMesh = own(createInstancedMesh(telegraphGeometry, telegraphMaterial, ENEMY_CAPACITY));
telegraphMesh.frustumCulled = false;
// The sight's stand-in of the capsules, drawn from the same matrices and lit in each enemy's colour under the sight
const sightProxy = own(createSightProxy(enemyMesh));
own(sightProxy.material);
const color = new Color();
const sightColor = new Color();
const matrix = new Matrix4();
const point = new Vector3();
// The draw's enemies and their distances, overwritten each frame rather than allocated
const drawnEnemies: Enemy[] = [];
const drawnDistances: number[] = [];
// The tint is written for every instance up front, so the material is built reading it
for (let index = 0; index < ENEMY_CAPACITY; index += 1) {
  enemyMesh.setColorAt(index, color);
  sightProxy.setColorAt(index, sightColor);
}
// Whether the held picture is written, and the target and the ground it was written for. While held or paused nothing
// Moves, so one write after a hold or a pause begins stands until a load, a spawn, a removal, a move of the target or a
// Change of the ground's heights writes it again
const worldGroundStore = useWorldGroundStore();
const { getCurrentGroundHeight } = worldGroundStore;
let isHeldPictureSettled = false;
let drawnTargetX: number | undefined;
let drawnTargetZ: number | undefined;
let drawnGroundHeight: ((x: number, z: number) => number) | undefined;
useSceneFrame(({ delta }) => {
  const isStill = isHeld || isPaused;
  if (!isHeld && !isPaused) fixedStepLoop.advance(delta);
  const isTargetMoved = target?.x !== drawnTargetX || target?.z !== drawnTargetZ;
  const isGroundChanged = getCurrentGroundHeight() !== drawnGroundHeight;
  if (isStill && isHeldPictureSettled && !isTargetMoved && !isLoadChanged && !isGroundChanged) return;
  isHeldPictureSettled = isStill;
  isLoadChanged = false;
  drawnTargetX = target?.x;
  drawnTargetZ = target?.z;
  drawnGroundHeight = getCurrentGroundHeight();
  let flashCount = 0;
  const drawnCount = selectDrawnEnemies(enemyMap.values(), target, ENEMY_CAPACITY, drawnEnemies, drawnDistances);
  for (let index = 0; index < drawnCount; index += 1) {
    const { elementalState, heading, hitSeconds, position, state, traits } = takeOne(drawnEnemies, index);
    point.set(position.x, getGroundHeight(position.x, position.z) + ENEMY_CAPSULE_HEIGHT / 2, position.z);
    enemyMesh.setMatrixAt(index, composeHeadingMatrix(matrix, point, heading));
    enemyMesh.setColorAt(
      index,
      color.setHex(hitSeconds < ENEMY_HIT_TINT_SECONDS ? HIT_TINT_COLOR : EnemyStateColorMap[state]),
    );
    sightProxy.setColorAt(index, sightColor.set(computeEnemySightColor(elementalState, traits.element)));
    if (hitSeconds < ENEMY_HIT_FLASH_SECONDS) {
      hitFlashMesh.setMatrixAt(flashCount, matrix.makeTranslation(point.x, point.y, point.z));
      flashCount += 1;
    }
  }
  enemyMesh.count = drawnCount;
  sightProxy.count = drawnCount;
  hitFlashMesh.count = flashCount;
  telegraphMesh.count = writeTelegraphs(telegraphMesh, drawnEnemies, drawnCount, getGroundHeight);
  enemyMesh.instanceMatrix.needsUpdate = true;
  if (enemyMesh.instanceColor) enemyMesh.instanceColor.needsUpdate = true;
  if (sightProxy.instanceColor) sightProxy.instanceColor.needsUpdate = true;
  hitFlashMesh.instanceMatrix.needsUpdate = true;
  telegraphMesh.instanceMatrix.needsUpdate = true;
});
</script>

<template>
  <SceneObject :object="enemyMesh" />
  <SceneObject :object="hitFlashMesh" />
  <SceneObject :object="telegraphMesh" />
  <!-- The sight's stand-in is drawn in the sight's scene, not the canvas's -->
  <SceneRoot :object="sightScene">
    <SceneObject :object="sightProxy" />
  </SceneRoot>
</template>
