<script setup lang="ts">
import type { HudInterfaceRects } from "#src/models/hud/HudInterfaceRects";
import type { MapCamera } from "#src/models/map/MapCamera";
import type { MapPin } from "#src/models/map/MapPin";
import type { OculusPlace } from "#src/models/oculus/OculusPlace";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { JumpLandmark } from "#src/services/world/JumpLandmark";
import type { CanvasRect } from "genshin-interface";
import type { GameText } from "genshin-text";

import MapDrawing from "#src/components/Map/Drawing/Index.vue";
import { HudInterfaceRectName } from "#src/models/hud/HudInterfaceRectName";
import { computeFilledAreaIds } from "#src/services/map/computeFilledAreaIds";
import { computeMapTurn } from "#src/services/map/computeMapTurn";
import { MAP_MARK_SHARE, MINIMAP_RADIUS } from "#src/services/map/constants";
import { OCULUS_MARK_RADIUS_SHARE } from "#src/services/statue/constants";
import { playOculusSound } from "#src/services/statue/playOculusSound";
import { GameRect } from "genshin-interface";
import { GAME_CREAM, INTERACTION_HOVER_DURATION, INTERACTION_REST_DURATION } from "genshin-interface/constants";
import { GameTextKey } from "genshin-text";
import { computed, watch } from "vue";

interface Props {
  camera: MapCamera;
  // The regions and their areas, whose drawn outlines the minimap shows
  catalogue: Catalogue;
  // The hosted game data's base, which the land is drawn from
  gameDataBaseUrl: string;
  gameText: GameText;
  // The HUD's fitted rects, the minimap's back and its marks among them
  interfaceRects: HudInterfaceRects;
  // The landmarks the player has unlocked, and the locked ones the map marks
  landmarks: JumpLandmark[];
  lockedLandmarks: JumpLandmark[];
  // The pins the player placed on the map
  mapPins: readonly MapPin[];
  // The Oculi near the player that are not yet found, each marked on the minimap with a sound as it comes near
  nearOculusPlaces: OculusPlace[];
  // The resolved rect of `GrpMiniMap`, which the tree hangs the back and the marks under
  parent: CanvasRect;
}

const { landmarks, nearOculusPlaces } = defineProps<Props>();
const emit = defineEmits<{ open: [] }>();
const litAreaIds = computed(() => computeFilledAreaIds(landmarks));
// The chime sounds as an Oculus comes into range, not on every frame it stays in range
let nearOculusIds = new Set<string>();
watch(
  () => nearOculusPlaces,
  (places) => {
    const ids = new Set(places.map(({ id }) => id));
    if ([...ids].some((id) => !nearOculusIds.has(id))) playOculusSound();
    nearOculusIds = ids;
  },
);
</script>

<template>
  <!-- The map's drawing cut to a circle round the player, north up as the game keeps it, in `GrpBackMap`'s rect.
       Pressing it opens the map, as M does -->
  <GameRect :parent :rect="interfaceRects[HudInterfaceRectName.BackMap]">
    <button class="minimap" type="button" :aria-label="gameText[GameTextKey.Map]" @click="emit('open')">
      <svg
        :viewBox="`${-MINIMAP_RADIUS} ${-MINIMAP_RADIUS} ${MINIMAP_RADIUS * 2} ${MINIMAP_RADIUS * 2}`"
        aria-hidden="true"
      >
        <MapDrawing
          :catalogue
          :centre="camera"
          :game-data-base-url
          :landmarks
          :lit-area-ids
          :locked-landmarks
          :map-pins
          :mark-radius="MINIMAP_RADIUS * 2 * MAP_MARK_SHARE"
          :metres="MINIMAP_RADIUS * 2"
        >
          <circle
            v-for="{ id, position } in nearOculusPlaces"
            :key="id"
            class="oculus"
            :cx="position.x"
            :cy="position.z"
            :r="MINIMAP_RADIUS * OCULUS_MARK_RADIUS_SHARE"
          />
        </MapDrawing>
      </svg>
    </button>
  </GameRect>
  <!-- The marks over it in `GrpMap`'s rect, as the tree places them: the N at the top of the rim, which never turns,
       the view's fan turned the way the camera looks, and the character's arrow at the centre turned the way it
       faces -->
  <GameRect #default="{ rect: marksRect }" :parent :rect="interfaceRects[HudInterfaceRectName.MapMarks]">
    <GameRect #default="{ rect: southRect }" :parent="marksRect" :rect="interfaceRects[HudInterfaceRectName.SouthMark]">
      <GameRect :parent="southRect" :rect="interfaceRects[HudInterfaceRectName.SouthImage]">
        <!-- Provisional: the N's serif capital, written from its measures at 1080 high, where its image's 28 units are
             20.16 pixels -->
        <svg class="north" viewBox="-2.28 -2.58 20.16 20.16" aria-hidden="true">
          <path d="M0 0H4.2L12.8 11.2V0.9H11.2V0H15.6V0.9H14V15H12.1L2.8 2.6V14.1H4.3V15H0.6V14.1H1.6V0.9H0Z" />
        </svg>
      </GameRect>
    </GameRect>
    <GameRect :parent="marksRect" :rect="interfaceRects[HudInterfaceRectName.SightFanMark]">
      <div class="fan" :style="{ rotate: `${computeMapTurn(camera.yaw)}deg` }" />
    </GameRect>
    <GameRect :parent="marksRect" :rect="interfaceRects[HudInterfaceRectName.LocalAvatarMark]">
      <!-- Provisional: the arrow's notched head, written from its measures at 1080 high, where its image's 50 by 52
           units are 36 by 37.44 pixels -->
      <svg
        class="arrow"
        viewBox="-18 -18.72 36 37.44"
        aria-hidden="true"
        :style="{ rotate: `${computeMapTurn(camera.facing)}deg` }"
      >
        <path d="M0 -11L11 11L0 8L-11 11Z" />
      </svg>
    </GameRect>
  </GameRect>
</template>

<style scoped>
/* Provisional: the back's ring and fade, measured at 1080 high on the English PC client's world HUD and on the Chinese
   client's over open sea. The disc is the game's terrain, a texture not drawn here, so it stands on that terrain's mean
   colour over the reference's disc, not on the open map's MAP_GROUND. It fades out over the rim's outer sixth to a thin
   light ring */
.minimap {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0;
  overflow: hidden;
  border: none;
  border-radius: 50%;
  background: none;
  box-shadow: inset 0 0 0 calc(var(--canvas-unit) * 1.25) rgb(255 255 255 / 0.2);
  cursor: inherit;
  pointer-events: auto;
}

/* The rim lit over the drawing when hovered or focused, white at half, and cream when pressed. Provisional: the HUD
   hover clip in the roadmap's References sought list has yet to show the back lit, so the rest rim is the only measured
   one */
.minimap::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  box-shadow: inset 0 0 0 calc(var(--canvas-unit) * 1.25) transparent;
  pointer-events: none;
  transition: box-shadow v-bind(INTERACTION_REST_DURATION);
}

.minimap:is(:focus-visible, [data-interaction-state="Hover"] *)::after {
  box-shadow: inset 0 0 0 calc(var(--canvas-unit) * 1.25) rgb(255 255 255 / 0.5);
  transition-duration: v-bind(INTERACTION_HOVER_DURATION);
}

@media (hover: hover) {
  .minimap:hover::after {
    box-shadow: inset 0 0 0 calc(var(--canvas-unit) * 1.25) rgb(255 255 255 / 0.5);
    transition-duration: v-bind(INTERACTION_HOVER_DURATION);
  }
}

.minimap:is(:active, [data-pressed], [data-interaction-state="Pressed"] *)::after {
  box-shadow: inset 0 0 0 calc(var(--canvas-unit) * 1.25) v-bind(GAME_CREAM);
  transition-duration: 0s;
}

.minimap svg {
  display: block;
  width: 100%;
  height: 100%;
  background: rgb(111 135 94);
  mask-image: radial-gradient(closest-side, #000 84%, transparent 96%);
  /* The drawing's marks answer the overlay's clicks, never the minimap's, whose whole face is one button */
  pointer-events: none;
}

.north {
  display: block;
  width: 100%;
  height: 100%;
  fill: rgb(255 255 255 / 0.6);
}

/* Provisional: the fan's white, measured over open sea, strongest at the centre and gone by 80 of its image's 97 units,
   across the quarter turn its image spans */
.fan {
  width: 100%;
  height: 100%;
  background: radial-gradient(
    circle calc(var(--canvas-unit) * 80) at 50% 100%,
    rgb(255 255 255 / 0.42),
    rgb(255 255 255 / 0)
  );
  clip-path: polygon(50% 100%, 0 31.4%, 0 0, 100% 0, 100% 31.4%);
  transform-origin: 50% 100%;
}

/* Provisional: the near Oculus's mark is a pale gold dot until the minimap clip in the roadmap's References sought list
   shows the game's icon */
.oculus {
  fill: rgb(255 210 127);
}

/* Provisional: the arrow's cyan, measured on the English PC client's world HUD */
.arrow {
  display: block;
  width: 100%;
  height: 100%;
  fill: rgb(2 207 251);
}
</style>
