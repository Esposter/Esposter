<script setup lang="ts">
import type { ChestLockSource } from "#src/models/chest/ChestLockSource";
import type { Reaction } from "#src/models/combat/Reaction";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyDrops } from "#src/models/enemy/EnemyDrops";
import type { ClearedCamp } from "#src/models/exploration/ClearedCamp";
import type { OreHit } from "#src/models/gathering/OreHit";
import type { HomeRealmVisit } from "#src/models/home/HomeRealmVisit";
import type { KitBody } from "#src/models/kit/KitBody";
import type { KitTaunt } from "#src/models/kit/KitTaunt";
import type { PartyHealthChange } from "#src/models/party/PartyHealthChange";
import type { PuzzleHit } from "#src/models/puzzle/PuzzleHit";
import type { WorldCanvasInstance } from "#src/models/world/WorldCanvasInstance";
import type { WorldScreenProps } from "#src/models/world/WorldScreenProps";
import type { WorldTables } from "#src/models/world/WorldTables";
import type { ShallowRef } from "vue";

import WorldCharacter from "#src/components/World/Character/Index.vue";
import WorldFreeCamera from "#src/components/World/FreeCamera/Index.vue";
import WorldRealm from "#src/components/World/Realm/Index.vue";
import WorldSessionLoop from "#src/components/World/Session/Canvas/Loop/Index.vue";
import WorldWindrise from "#src/components/World/Windrise/Index.vue";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { Euler, Quaternion } from "three";
import { computed } from "vue";
import { SceneCanvas, ScenePerspectiveCamera } from "vue-threejs-headless";

type CharacterProps = InstanceType<typeof WorldCharacter>["$props"];
// The world on its canvas: the camera and the character the player walks, and the free camera the tuning panel moves.
// Windrise is the scene the ground, landmarks and enemies are drawn in.
// Those children use the renderer's context, so they mount only inside it.
// Its refs are the session's, which reads the scene's parts through them
interface Props
  extends
    Pick<
      WorldScreenProps,
      | "cameraPose"
      | "createTerrainWorker"
      | "devRegistry"
      | "gameDataBaseUrl"
      | "heldMinutes"
      | "isPaused"
      | "isTuning"
      | "regionDataBaseUrl"
      | "sceneExportBaseUrl"
    >,
    Pick<
      WorldTables,
      | "adventureRankTables"
      | "catalogue"
      | "characterIdPackReaderMap"
      | "enemyTables"
      | "frostbearingTreePlaces"
      | "windriseData"
    > {
  activeCharacterId: WindriseProps["activeCharacterId"];
  bossDefeatMap: WindriseProps["bossDefeatMap"];
  bountyTrailEnds: WindriseProps["bountyTrailEnds"];
  cameraRotation?: Euler | undefined;
  canvasDpr: [number, number];
  characterBody: CharacterProps["body"];
  elementalSight: WindriseProps["elementalSight"];
  enemyRespawnMap: WindriseProps["enemyRespawnMap"];
  fightingCamps: WindriseProps["outcropCamps"];
  fishingProps: WindriseProps["fishingProps"];
  fishingScene: WindriseProps["fishingScene"];
  getAntiColdRatio: WindriseProps["getAntiColdRatio"];
  getCurrentGroundHeight: WindriseProps["getCurrentGroundHeight"];
  getGroundHeight: CharacterProps["getGroundHeight"];
  getMaxHealth: WindriseProps["getMaxHealth"];
  getPhase: WindriseProps["getPhase"];
  getWorldNow: WindriseProps["getWorldNow"];
  grassTrail: CharacterProps["grassTrail"];
  homeRealmVisit?: HomeRealmVisit | undefined;
  inputState: CharacterProps["inputState"];
  interactables: WindriseProps["interactables"];
  isScreenHeld: boolean;
  isShortcutWheelOpen: boolean;
  isStormRestored: boolean;
  isWitnessed: boolean;
  kitContext: CharacterProps["kitContext"];
  landmarkCollider: CharacterProps["landmarkCollider"];
  lastTeleportAts: WindriseProps["lastTeleportAts"];
  locomotion: CharacterProps["locomotion"];
  materialSources: WindriseProps["materialSources"];
  origin: CharacterProps["origin"];
  questTargetId: WindriseProps["questTargetId"];
  questTargetIds: WindriseProps["questClueTargetIds"];
  // The session holds the scene's parts by these refs, which the children are bound to here
  sceneRefs: {
    canvas: ShallowRef<null | WorldCanvasInstance>;
    character: ShallowRef<InstanceType<typeof WorldCharacter> | null>;
    windrise: ShallowRef<InstanceType<typeof WorldWindrise> | null>;
  };
  screenKind: ScreenKind;
  seelies: WindriseProps["seelies"];
  standingMiningOutcrops: WindriseProps["miningOutcropPlaces"];
  trounceBlossoms: WindriseProps["trounceBlossoms"];
  unfoundOculusPlaces: WindriseProps["oculusPlaces"];
  worldLevel: WindriseProps["worldLevel"];
  worldQualityTier: WindriseProps["qualityTier"];
}

type WindriseProps = InstanceType<typeof WorldWindrise>["$props"];
const { cameraRotation } = defineProps<Props>();
const emit = defineEmits<{
  beforeLoop: [context: { delta: number; elapsed: number }];
  campLocks: [locks: ChestLockSource[]];
  charge: [];
  clearCamp: [camp: ClearedCamp];
  clearKitEffects: [];
  coldDamage: [damage: number];
  defeat: [enemy: Enemy, enemyDrops: EnemyDrops];
  drown: [];
  enterCombat: [];
  error: [error: unknown];
  leaveCombat: [];
  loop: [context: { delta: number; elapsed: number }];
  ready: [];
  respawn: [spawnKey: string];
  saveBossDefeat: [spawnKey: string, defeatedAt: string];
  saveRespawn: [spawnKey: string, respawnAt: string];
  sheerCold: [value: number];
  shieldBreak: [enemy: Enemy];
  strike: [enemy: Enemy, taunt: KitTaunt | undefined];
  strikeOre: [body: KitBody, hit: OreHit];
  strikePuzzle: [body: KitBody, hit: PuzzleHit];
  triggerHealthChange: [change: PartyHealthChange];
  triggerReaction: [enemy: Enemy, reactions: Reaction[]];
}>();
// The camera's pose is a YXZ rotation, and a scene piece takes an XYZ one, so the rotation is converted
// Through a quaternion
const cameraRotationXYZ = computed((): [number, number, number] | undefined => {
  if (!cameraRotation) return undefined;
  const rotation = new Euler().setFromQuaternion(new Quaternion().setFromEuler(cameraRotation), "XYZ");
  return [rotation.x, rotation.y, rotation.z];
});
</script>

<template>
  <SceneCanvas
    :ref="sceneRefs.canvas"
    class="world-canvas"
    :create-renderer="createSceneRenderer"
    has-shadows
    :pixel-ratio="canvasDpr"
    :render-mode="isPaused ? 'manual' : 'always'"
    @error="(error) => emit('error', error)"
  >
    <WorldSessionLoop @before-loop="(clock) => emit('beforeLoop', clock)" @loop="(clock) => emit('loop', clock)" />
    <ScenePerspectiveCamera
      v-if="cameraPose && cameraRotationXYZ"
      :far="2000"
      :fov="cameraPose.fov"
      :position="cameraPose.position"
      :rotation="cameraRotationXYZ"
    />
    <template v-else>
      <ScenePerspectiveCamera :far="2000" :fov="45" :look-at="[0, 14, 0]" :position="[62, 26, 58]" />
      <!-- The character walks the world with the camera behind it, held under any screen but the world, as a
          menu, photo mode or a talk holds it. Photo mode's camera orbits the held character, and under the tuning
          panel it flies free from where the orbit left it -->
      <WorldCharacter
        v-if="!isWitnessed && locomotion"
        :ref="sceneRefs.character"
        :body="characterBody"
        :get-ground-height
        :grass-trail
        :input-state
        :is-held="screenKind !== ScreenKind.World"
        :is-move-held="isShortcutWheelOpen"
        :is-orbiting="screenKind === ScreenKind.PhotoMode && !isTuning"
        :kit-context
        :landmark-collider
        :locomotion
        :origin
        :water-level="windriseData.water.level"
        @clear-kit-effects="emit('clearKitEffects')"
        @drown="emit('drown')"
        @strike-ore="(body, hit) => emit('strikeOre', body, hit)"
        @strike-puzzle="(body, hit) => emit('strikePuzzle', body, hit)"
        @trigger-health-change="(change) => emit('triggerHealthChange', change)"
        @trigger-reaction="(enemy, reactions) => emit('triggerReaction', enemy, reactions)"
      />
      <WorldFreeCamera
        v-if="!isWitnessed && screenKind === ScreenKind.PhotoMode && isTuning"
        :get-ground-height
        :input-state
        :is-held="isScreenHeld"
        :origin
        :water-level="windriseData.water.level"
      />
    </template>
    <WorldRealm v-if="homeRealmVisit" />
    <WorldWindrise
      v-else
      :ref="sceneRefs.windrise"
      :last-teleport-ats
      :trounce-blossoms
      :mining-outcrop-places="standingMiningOutcrops"
      :oculus-places="unfoundOculusPlaces"
      :active-character-id
      :catalogue
      :character-body="cameraPose || isWitnessed || !locomotion ? undefined : characterBody"
      :character-locomotion="locomotion"
      :get-phase
      :get-max-health
      :get-anti-cold-ratio
      :get-current-ground-height
      :character-id-pack-reader-map
      :create-terrain-worker
      :dev-registry
      :kit-effect-state="kitContext.kitEffectState"
      :elemental-sight
      :enemy-map="kitContext.enemyMap"
      :enemy-respawn-map
      :boss-defeat-map
      :enemy-tables
      :grass-trail
      :game-data-base-url
      :get-ground-height
      :get-world-now
      :held-minutes
      :is-held="isScreenHeld"
      :interactables
      :outcrop-camps="fightingCamps"
      :is-paused
      :is-storm-restored
      :landmark-collider
      :material-sources="materialSources"
      :origin
      :quality-tier="worldQualityTier"
      :quest-clue-target-ids="questTargetIds"
      :quest-target-id
      :region-data-base-url
      :scene-export-base-url
      :frostbearing-tree-places
      :bounty-trail-ends
      :seelies
      :fishing-props
      :fishing-scene
      :wildlife-list="kitContext.wildlifeList"
      :windrise-data
      :world-level
      :world-level-rows="adventureRankTables.worldLevelRows"
      @charge="emit('charge')"
      @clear-camp="(camp) => emit('clearCamp', camp)"
      @camp-locks="(locks) => emit('campLocks', locks)"
      @defeat="(enemy, enemyDrops) => emit('defeat', enemy, enemyDrops)"
      @enter-combat="emit('enterCombat')"
      @leave-combat="emit('leaveCombat')"
      @shield-break="(enemy) => emit('shieldBreak', enemy)"
      @ready="emit('ready')"
      @respawn="(spawnKey) => emit('respawn', spawnKey)"
      @save-boss-defeat="(spawnKey, defeatedAt) => emit('saveBossDefeat', spawnKey, defeatedAt)"
      @save-respawn="(spawnKey, respawnAt) => emit('saveRespawn', spawnKey, respawnAt)"
      @sheer-cold="(value) => emit('sheerCold', value)"
      @cold-damage="(damage) => emit('coldDamage', damage)"
      @strike="(enemy, taunt) => emit('strike', enemy, taunt)"
    />
  </SceneCanvas>
</template>

<style scoped>
/* The canvas's wrapper takes its box from the screen, which the renderer sizes to. The package sets the wrapper's
   position inline, so only its size is the host's to give */
.world-canvas {
  height: 100%;
  width: 100%;
}
</style>
