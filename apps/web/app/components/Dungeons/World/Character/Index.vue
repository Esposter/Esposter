<script setup lang="ts">
import type { CharacterProps } from "#src/components/Dungeons/World/Character/CharacterProps";
import type { GridEngine, GridEngineEvents, Position } from "grid-engine-headless";
import type { GameObjects } from "phaser";
import type { SceneWithPlugins } from "vue-phaserjs";

import { createCharacterSpriteWriter } from "#src/services/dungeons/gridEngine/createCharacterSpriteWriter";
import { useWorldSceneStore } from "#src/store/dungeons/world/scene";
import { omitUndefined } from "@esposter/shared";
import { Direction } from "grid-engine-headless";
import { Sprite } from "vue-phaserjs";

const position = defineModel<Position>("position", { required: true });
const direction = defineModel<Direction | undefined>("direction", { required: true });
const isMoving = defineModel<boolean>("isMoving", { required: true });
const { id, onComplete, onPositionChangeFinished, onPositionChangeStarted, speed, walkingAnimationMapping } =
  defineProps<CharacterProps>();
const worldSceneStore = useWorldSceneStore();
const { characterIdSpriteWriterMap } = worldSceneStore;
const { gridEngine, tilemap } = storeToRefs(worldSceneStore);
// Every subscription this character holds on the engine, released when the sprite is created again and on teardown
const unsubscribes: (() => void)[] = [];

const releaseCharacter = () => {
  for (const unsubscribe of unsubscribes) unsubscribe();
  unsubscribes.length = 0;
  characterIdSpriteWriterMap.delete(id);
};
// The engine emits for every character, so each listener checks the payload's id before it reads the event
const subscribeToCharacter = <TEvent extends keyof GridEngineEvents>(
  engine: GridEngine,
  event: TEvent,
  onEvent: (payload: GridEngineEvents[TEvent]) => void,
) => {
  unsubscribes.push(
    engine.on(event, (payload) => {
      if (payload.id === id) onEvent(payload);
    }),
  );
};

const attachSprite = (scene: SceneWithPlugins, sprite: GameObjects.Sprite) => {
  // The sprite can be created again, and each creation adds its subscriptions, so the last set is released first
  releaseCharacter();
  // The world camera's zoom scales every sprite, which the default rounding skips, so a pixel sprite walking
  // Between tiles would land between screen pixels and smear across both
  sprite.setVertexRoundMode("fullAuto");
  const engine = gridEngine.value;
  // A character the engine refuses never joins, so it draws no sprite and listens to no events, and its failure is
  // Logged once here rather than on every frame the sprite writer would read it
  if (engine && tilemap.value)
    engine
      .addCharacter({
        id,
        startPosition: position.value,
        ...omitUndefined({ facingDirection: direction.value, speed }),
      })
      .match(() => {
        characterIdSpriteWriterMap.set(
          id,
          createCharacterSpriteWriter(engine, tilemap.value, id, sprite, walkingAnimationMapping),
        );
        subscribeToCharacter(engine, "movementStarted", () => {
          isMoving.value = true;
        });
        subscribeToCharacter(engine, "movementStopped", () => {
          isMoving.value = false;
        });
        subscribeToCharacter(engine, "positionChangeStarted", (positionChange) => {
          direction.value = positionChange.direction;
          onPositionChangeStarted?.(scene, positionChange);
        });
        subscribeToCharacter(engine, "positionChangeFinished", (positionChange) => {
          position.value = positionChange.enterTile;
          direction.value = positionChange.direction;
          onPositionChangeFinished?.(scene, positionChange);
        });
        subscribeToCharacter(engine, "directionChanged", ({ direction: newDirection }) => {
          direction.value = newDirection;
        });
      }, console.error);
  onComplete?.(scene, sprite);
};

onUnmounted(releaseCharacter);
</script>

<template>
  <Sprite
    :configuration="{
      flipX:
        (singleSidedSpritesheetDirection === Direction.Left && direction === Direction.Right) ||
        (singleSidedSpritesheetDirection === Direction.Right && direction === Direction.Left),
      ...spriteConfiguration,
    }"
    :on-complete="attachSprite"
  />
</template>
