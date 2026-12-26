<script setup lang="ts">
import type { Reaction } from "#src/models/combat/Reaction";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { OreHit } from "#src/models/gathering/OreHit";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBody } from "#src/models/kit/KitBody";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitHit } from "#src/models/kit/KitHit";
import type { PartyHealthChange } from "#src/models/party/PartyHealthChange";
import type { PuzzleHit } from "#src/models/puzzle/PuzzleHit";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";
import type {
  CharacterPoser,
  FollowCamera,
  GrassTrail,
  InputState,
  LandmarkCollider,
  Locomotion,
} from "genshin-engine";
import type { Object3D, SkinnedMesh } from "three";

import { useCanvasPointerLock } from "#src/composables/useCanvasPointerLock";
import { useFollowCameraSettings } from "#src/composables/useFollowCameraSettings";
import { useStoredGenshinSettings } from "#src/composables/useStoredGenshinSettings";
import { Attribute } from "#src/models/character/Attribute";
import { Element } from "#src/models/shared/Element";
import { createSkinnedMeshFinder } from "#src/services/character/createSkinnedMeshFinder";
import { createCharacterClipPlayer } from "#src/services/character/motion/createCharacterClipPlayer";
import { CAMERA_FRAME_PRIORITY, FIXED_STEP_SECONDS } from "#src/services/constants";
import { createKitState } from "#src/services/kit/createKitState";
import { getBuffedCombatant } from "#src/services/kit/effects/getBuffedCombatant";
import { stepActiveKit } from "#src/services/kit/stepActiveKit";
import { computeJumpHeight } from "#src/services/map/computeJumpHeight";
import { GENSHIN_SETTINGS_DEFAULTS } from "#src/services/menu/constants";
import { checkIsCharacterDown } from "#src/services/party/checkIsCharacterDown";
import { PARTY_MEMBER_BURST_INPUT_ACTIONS } from "#src/services/party/constants";
import { drownParty } from "#src/services/party/drownParty";
import { getActiveCharacterId } from "#src/services/party/getActiveCharacterId";
import { getImpetuousWindsLocomotion } from "#src/services/party/getImpetuousWindsLocomotion";
import { getMovementSpeedLocomotion } from "#src/services/party/getMovementSpeedLocomotion";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { stepPartyCooldowns } from "#src/services/party/stepPartyCooldowns";
import { stepPartyElementalStates } from "#src/services/party/stepPartyElementalStates";
import { stepPartyFall } from "#src/services/party/stepPartyFall";
import { WINDRISE_START_POINT } from "#src/services/windrise/constants";
import {
  applyBlink,
  createCharacterController,
  createCharacterPoser,
  createFixedStepLoop,
  createFollowCamera,
  createGroundQuery,
  FOLLOW_CAMERA_PIVOT_SHARE,
  GROUND_CONTACT_DISTANCE,
  InputAction,
  LocomotionState,
  stepGrassTrail,
} from "genshin-engine";
import { PerspectiveCamera, Vector2, Vector3 } from "three";
import { onBeforeUnmount } from "vue";
import { useSceneContext, useSceneFrame, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // What the character is drawn on, which the scene places in the floating origin's group: it is stood at the body's
  // Feet in the world's own coordinates and turned the way the body faces
  body: Object3D;
  // The world's ground at a point in its own coordinates, which the body stands and walks on
  getGroundHeight: (x: number, z: number) => number;
  // The water's level at a point, below which the body swims
  getWaterLevel: (x: number, z: number) => number;
  // The bends the character leaves as it walks through the grass, which it writes each step the body moves
  grassTrail: GrassTrail;
  // The frame's input, which the world screen reads once a frame before the body moves
  inputState: InputState;
  // Whether the body holds where it stands and the follow camera lets go of the view, as a menu or photo mode holds it
  isHeld: boolean;
  // Whether the body holds still on the move while the Shortcut Wheel is open, which reads the move as its pick, and
  // Its presses still play
  isMoveHeld: boolean;
  // Whether a held body still has its camera orbit it, as photo mode's does: the look turns and zooms the view round
  // The body, which neither steps nor moves
  isOrbiting: boolean;
  // The world's combat state the character's kit steps in: the deployed team's party and combatants, whose HP, energy
  // And cooldowns the kit reads and writes, the enemies it strikes and aims at, and the effects on the team, which
  // Outlive a switch as the field's buffs and infusions do, and are cleared on a drown or a jump, which the screen
  // Answers
  kitContext: KitContext;
  landmarkCollider: LandmarkCollider;
  // How the character the body carries moves, its body type's, which a party switch changes
  locomotion: Locomotion;
  // The world coordinate the scene's origin stands on, which the floating origin moves
  origin: Vector3;
}

const {
  body,
  getGroundHeight,
  getWaterLevel,
  grassTrail,
  inputState,
  isHeld,
  isMoveHeld,
  isOrbiting,
  kitContext,
  landmarkCollider,
  locomotion,
  origin,
} = defineProps<Props>();
// The party went down through a drown, which the world screen answers with the respawn
const emit = defineEmits<{
  clearKitEffects: [];
  drown: [];
  strikeOre: [body: KitBody, hit: OreHit];
  strikePuzzle: [body: KitBody, hit: PuzzleHit];
  triggerHealthChange: [change: PartyHealthChange];
  triggerReaction: [enemy: Enemy, reactions: Reaction[]];
}>();
const { party } = kitContext;
const { camera, renderer } = useSceneContext();
// The body moves in the world's own coordinates, read straight off the terrain's height function, so the floating
// Origin moves only what is drawn
const ground = createGroundQuery(getGroundHeight, getWaterLevel);
// Whether the character on the field has Anemo's resonance, which Impetuous Winds is, read as it is asked
const checkIsImpetuousWinds = (): boolean =>
  kitContext.characterIdCombatantMap.get(getActiveCharacterId(party))?.elementalResonances.includes(Element.Anemo) ??
  false;
// The locomotion the body steps by, at the Movement SPD of the character on the field, under Impetuous Winds when that
// Character has the Resonance. It is worked out again only when the character, its share of HP, which its passives are
// Handed, the team's effects or the body's locomotion is a different one: a write that adds or drops an effect
// Assigns a new list, and the combatant map is rebuilt when the party's combat changes
interface StepLocomotionCache {
  activeCombatant?: Combatant | undefined;
  effects: KitEffect[];
  healthShare: number;
  locomotion: Locomotion;
  stepLocomotion: Locomotion;
}
let stepLocomotionCache: StepLocomotionCache | undefined;
const getStepLocomotion = (): Locomotion => {
  const activeCharacterId = getActiveCharacterId(party);
  const activeCombatant = kitContext.characterIdCombatantMap.get(activeCharacterId);
  const { effects } = kitContext.kitEffectState;
  const healthShare = getPartyMember(party, activeCharacterId).healthShare;
  if (
    stepLocomotionCache &&
    stepLocomotionCache.activeCombatant === activeCombatant &&
    stepLocomotionCache.effects === effects &&
    stepLocomotionCache.healthShare === healthShare &&
    stepLocomotionCache.locomotion === locomotion
  )
    return stepLocomotionCache.stepLocomotion;
  const movementSpeed = activeCombatant
    ? getBuffedCombatant(activeCombatant, effects, party, kitContext.characterIdCombatantMap).attributes
        .attributeTotalMap[Attribute.MovementSpeed]
    : 0;
  const stepLocomotion = getMovementSpeedLocomotion(
    checkIsImpetuousWinds() ? getImpetuousWindsLocomotion(locomotion) : locomotion,
    movementSpeed,
  );
  stepLocomotionCache = { activeCombatant, effects, healthShare, locomotion, stepLocomotion };
  return stepLocomotion;
};
const characterController = createCharacterController({
  ground,
  landmarkCollider,
  position: new Vector3(
    WINDRISE_START_POINT.x,
    getGroundHeight(WINDRISE_START_POINT.x, WINDRISE_START_POINT.z),
    WINDRISE_START_POINT.z,
  ),
  stamina: kitContext.stamina,
});
// The stored settings the follow camera reads its sensitivities, distance and slope pitch from, written into the one
// Object it keeps as the Settings screen changes them
const followCameraSettings = useFollowCameraSettings(useStoredGenshinSettings(GENSHIN_SETTINGS_DEFAULTS));
let followCamera: FollowCamera | undefined;
// The poser of the body's model, which is found again once the model arrives or is taken away, as a pack switch does
let poser: CharacterPoser | undefined;
let clipPlayer: ReturnType<typeof createCharacterClipPlayer>;
let posedMesh: SkinnedMesh | undefined;
// Blend and blink follow simulated time. The gait follows the body's interpolated horizontal travel.
let poseDelta = 0;
let elapsed = 0;
const { own } = useSceneOwned();
const skinnedMeshFinder = own(createSkinnedMeshFinder(body));
// The kit of the character on the field, which starts over when a switch brings another on
let kitState = createKitState();
let kitCharacterId: number | undefined;
// The strikes a step lands, emptied once each has struck the enemies in its area
const landedHits: KitHit[] = [];
// Where the character is on the ground and how fast it moves across it, which the grass trail is stamped from
const trailPosition = new Vector2();
const trailVelocity = new Vector2();
// The input an action or the open wheel plays under: the same presses with no move, so the body holds still while it
// Plays
const stillInput: InputState = { ...inputState, moveForward: 0, moveRight: 0 };
const fixedStepLoop = createFixedStepLoop(FIXED_STEP_SECONDS, () => {
  poseDelta += FIXED_STEP_SECONDS;
  // The controller's step spends the frame's presses, so the kit reads them first
  const { heldPresses, phase, position } = characterController;
  const previousState = phase.state;
  const isAttackPressed = heldPresses.has(InputAction.NormalAttack);
  // A switch with a burst uses the burst once its member is on the field, the world screen having switched to it this
  // Frame, so a refused switch uses none
  const burstSwitchIndex = PARTY_MEMBER_BURST_INPUT_ACTIONS.findIndex((action) => heldPresses.has(action));
  const isBurstPressed =
    heldPresses.has(InputAction.ElementalBurst) || (burstSwitchIndex !== -1 && burstSwitchIndex === party.activeIndex);
  const isSkillPressed = heldPresses.has(InputAction.ElementalSkill);
  characterController.step(
    kitState.action || isMoveHeld ? stillInput : inputState,
    followCamera?.yaw ?? 0,
    getStepLocomotion(),
    FIXED_STEP_SECONDS,
  );
  stepPartyCooldowns(party, FIXED_STEP_SECONDS);
  stepPartyElementalStates(party, FIXED_STEP_SECONDS);
  const heightAboveGround = position.y - ground.getHeight(position.x, position.z);
  trailPosition.set(position.x, position.z);
  // Keep the trail centred and fading even when the body passes above the grass.
  if (heightAboveGround <= GROUND_CONTACT_DISTANCE)
    trailVelocity
      .set(position.x - characterController.previousPosition.x, position.z - characterController.previousPosition.z)
      .divideScalar(FIXED_STEP_SECONDS);
  else trailVelocity.set(0, 0);
  stepGrassTrail(grassTrail, trailPosition, trailVelocity, FIXED_STEP_SECONDS);
  stepPartyFall(party, FIXED_STEP_SECONDS);
  if (phase.state === LocomotionState.Drown && previousState !== LocomotionState.Drown) {
    drownParty(party);
    emit("clearKitEffects");
    emit("drown");
  }

  const characterId = getActiveCharacterId(party);
  if (characterId !== kitCharacterId) {
    kitState = createKitState();
    kitCharacterId = characterId;
  }
  // A member who is down plays its fall with no presses, so its kit starts nothing while the team's effects still run
  const isFieldStanding = !checkIsCharacterDown(party, characterId);
  stepActiveKit(
    kitState,
    {
      height: heightAboveGround,
      isAttackHeld: isFieldStanding && inputState.heldActions.has(InputAction.NormalAttack),
      isAttackPressed: isFieldStanding && isAttackPressed,
      isBurstPressed: isFieldStanding && isBurstPressed,
      isSkillHeld: isFieldStanding && inputState.heldActions.has(InputAction.ElementalSkill),
      isSkillPressed: isFieldStanding && isSkillPressed,
      locomotionState: phase.state,
    },
    FIXED_STEP_SECONDS,
    kitContext,
    {
      aimYaw: followCamera?.yaw ?? 0,
      characterController,
      isAimHeld: inputState.heldActions.has(InputAction.Aim),
      landedHits,
      strikeOre: (kitBody, oreHit) => emit("strikeOre", kitBody, oreHit),
      strikePuzzle: (kitBody, puzzleHit) => emit("strikePuzzle", kitBody, puzzleHit),
      triggerHealthChange: (change) => emit("triggerHealthChange", change),
      triggerReaction: (enemy, reactions) => emit("triggerReaction", enemy, reactions),
    },
  );
});
const pivot = new Vector3();
// Ahead of the floating origin's shift, whatever order it mounts in: the frame's look turns the camera once, the steps
// Move the body, and the body is drawn and the camera follows it at its place between its last two steps, by how far
// The frame has come into the next. A held body stays drawn where it stands, and only an orbit turns its camera
useSceneFrame(({ delta }) => {
  poseDelta = 0;
  const activeCamera = camera.value;
  const isFollowing = (!isHeld || isOrbiting) && activeCamera instanceof PerspectiveCamera;
  if (isFollowing) {
    if (!followCamera) {
      followCamera = createFollowCamera({
        camera: activeCamera,
        ground,
        landmarkCollider,
        settings: followCameraSettings,
      });
      // The camera the world hands over may be aimed anywhere, so the follow camera starts behind the character as a
      // Reset does, rather than from the aim it was handed
      followCamera.reset(characterController.facing);
    }
    followCamera.look(inputState, characterController.facing);
    if (!isHeld) {
      characterController.holdPresses(inputState);
      fixedStepLoop.advance(delta);
    }
  }

  const skinnedMesh = skinnedMeshFinder.find();
  if (skinnedMesh !== posedMesh) {
    clipPlayer?.dispose();
    poser?.dispose();
    posedMesh = skinnedMesh;
    clipPlayer = skinnedMesh && createCharacterClipPlayer(skinnedMesh);
    poser = skinnedMesh && createCharacterPoser(skinnedMesh);
  }
  // Read the phase after the fixed steps so a transition and its pose start on the same frame
  const { phase } = characterController;
  const previousX = body.position.x;
  const previousZ = body.position.z;
  body.position.lerpVectors(
    characterController.previousPosition,
    characterController.position,
    fixedStepLoop.getStepShare(),
  );
  clipPlayer?.update(phase, kitState, kitState.action ? kitContext.activeCombatant.kit : undefined, poseDelta);
  poser?.update({
    checkIsRotationControlled: clipPlayer?.checkIsRotationControlled,
    delta: poseDelta,
    phase,
    travelMetres: Math.hypot(body.position.x - previousX, body.position.z - previousZ),
  });
  elapsed += poseDelta;
  if (skinnedMesh) applyBlink(skinnedMesh, elapsed);
  body.rotation.set(0, characterController.facing, 0);
  if (!isFollowing) return;
  pivot.copy(body.position);
  pivot.y += locomotion.capsuleHeight * FOLLOW_CAMERA_PIVOT_SHARE;
  followCamera?.follow(pivot, origin, delta);
}, CAMERA_FRAME_PRIORITY);
// The effects are the screen's, and they stop with the character that steps them, so none outlives its unmount
onBeforeUnmount(() => {
  clipPlayer?.dispose();
  poser?.dispose();
  emit("clearKitEffects");
});
useCanvasPointerLock(renderer.domElement);
const placedPosition = new Vector3();
// The party's stamina is read by the HUD's meter
defineExpose({
  // The locomotion phase the Sheer Cold gauge reads its swimming off
  get phase() {
    return characterController.phase;
  },
  // A jump stands the body at its pose's point, on what is built there or on the ground, facing the pose's yaw, with
  // The camera level behind it. A jump ends an action in progress
  place: (pose: WorldJumpPose) => {
    const { point, yaw } = pose;
    const height = computeJumpHeight(pose, getGroundHeight, landmarkCollider, locomotion.capsuleRadius);
    characterController.place(placedPosition.set(point.x, height, point.z), yaw);
    kitState = createKitState();
    emit("clearKitEffects");
    followCamera?.reset(yaw);
  },
  returnToDefaultDistance: () => followCamera?.returnToDefaultDistance(),
  stamina: characterController.stamina,
});
</script>

<template></template>
