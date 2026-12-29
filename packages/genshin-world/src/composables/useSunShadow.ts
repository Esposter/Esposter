import type { Enemy } from "#src/models/enemy/Enemy";
import type { Locomotion, SunLight } from "genshin-engine";
import type { Object3D } from "three";

import { BODY_SHADOW_CASCADES, SHADOW_FRAME_PRIORITY } from "#src/services/constants";
import { checkEnemiesMoved } from "#src/services/shadow/checkEnemiesMoved";
import { writeEnemyPoses } from "#src/services/shadow/writeEnemyPoses";
import { checkSunTurned, FOLLOW_CAMERA_PIVOT_SHARE } from "genshin-engine";
import { Matrix4, Vector3 } from "three";
import { watch } from "vue";
import { useSceneFrame } from "vue-threejs-headless";

interface SunShadowOptions {
  enemyMap: Map<string, Enemy>;
  // What has arrived in the world to cast a shadow, whose change draws every cascade again
  getArrivals: () => readonly unknown[];
  // The character's body, whose moves redraw the shadow it casts where a character stands on the field, read each frame
  // Since the body is given only once the character's locomotion has loaded
  getCharacterBody: () => Object3D | undefined;
  // How the character on the body moves, whose body's height lifts the cascades' anchor to the camera's pivot
  getCharacterLocomotion: () => Locomotion | undefined;
  sunLight: SunLight;
}
// The sun's cascades are drawn only when something they show has changed: the sun, the character's body or an enemy has
// Moved, or a part of the world has arrived, which a held clock's still sun would else never draw. They are centred on
// The camera's pivot above the body, not the view, so an orbit draws nothing, and a walk draws the nearest two once the
// Body has moved, and each once its anchor has moved a step of its map. Where no body stands, as under a held camera,
// They are centred on the eye. Each frame that decides it, after the sky has turned the sun and the origin has shifted
export const useSunShadow = ({
  enemyMap,
  getArrivals,
  getCharacterBody,
  getCharacterLocomotion,
  sunLight,
}: SunShadowOptions): void => {
  const { cascadedShadowNode, light } = sunLight;
  // What the cascades were last drawn for, from which the frame is compared; the first frame draws them all
  const drawnSunDirection = new Vector3();
  const sunDirection = new Vector3();
  const drawnBodyMatrix = new Matrix4();
  const drawnEnemyPoses: number[] = [];
  let isArrivalDrawn = true;
  // After the arrivals' own meshes are placed, so the next frame draws them
  watch(
    getArrivals,
    () => {
      isArrivalDrawn = false;
    },
    { flush: "post" },
  );
  // Registers the shadow's frame, which runs after the sky has turned the sun
  useSceneFrame(() => {
    sunDirection.subVectors(light.position, light.target.position).normalize();
    const characterBody = getCharacterBody();
    const characterLocomotion = getCharacterLocomotion();
    if (characterBody && characterLocomotion) {
      characterBody.updateMatrix();
      characterBody.getWorldPosition(cascadedShadowNode.anchor);
      cascadedShadowNode.anchor.y += characterLocomotion.capsuleHeight * FOLLOW_CAMERA_PIVOT_SHARE;
    } else cascadedShadowNode.camera?.getWorldPosition(cascadedShadowNode.anchor);
    const isBodyMoved = characterBody !== undefined && !characterBody.matrix.equals(drawnBodyMatrix);
    const isEveryCascadeDue =
      !isArrivalDrawn ||
      checkSunTurned(drawnSunDirection, sunDirection) ||
      checkEnemiesMoved(enemyMap, drawnEnemyPoses);
    isArrivalDrawn = true;
    const isMoved = isEveryCascadeDue || isBodyMoved;
    // Set on the frame the cascades are drawn and cleared on every other: three leaves a shadow's flag standing after
    // It draws whenever its depth map's version has moved meanwhile, so a flag left to the shadow would draw it
    // Every frame. The cascades' node sets their flag again when its anchor has moved a texel, after this and before
    // The frame draws. The body casts only into the nearest cascades, the others' slices lying past the reach of its
    // Shadow
    light.shadow.needsUpdate = isMoved;
    const { lights } = cascadedShadowNode;
    for (let index = 0; index < lights.length; index++) {
      const shadow = lights[index]?.shadow;
      if (shadow) shadow.needsUpdate = isEveryCascadeDue || (isBodyMoved && index < BODY_SHADOW_CASCADES);
    }
    if (!isMoved) return;
    drawnSunDirection.copy(sunDirection);
    if (characterBody) drawnBodyMatrix.copy(characterBody.matrix);
    writeEnemyPoses(enemyMap, drawnEnemyPoses);
  }, SHADOW_FRAME_PRIORITY);
};
