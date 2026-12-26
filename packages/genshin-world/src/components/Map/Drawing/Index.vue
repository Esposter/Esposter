<script setup lang="ts">
import type { MapPin } from "#src/models/map/MapPin";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { JumpLandmark } from "#src/services/world/JumpLandmark";
import type { GroundPoint } from "genshin-engine";

import MapDrawingDefs from "#src/components/Map/Drawing/Defs/Index.vue";
import MapDrawingMark from "#src/components/Map/Drawing/Mark/Index.vue";
import { checkIsBoxInView } from "#src/services/map/checkIsBoxInView";
import { computeMapFrameTransform } from "#src/services/map/computeMapFrameTransform";
import { computeMapReliefs } from "#src/services/map/computeMapReliefs";
import { computed, useId } from "vue";

interface Props {
  // The regions and their areas, whose outlines the map draws
  catalogue: Catalogue;
  // The catalogue point the view is centred on
  centre: GroundPoint;
  // The hosted game data's base, which the regions' land is drawn from
  gameDataBaseUrl: string;
  // The unlocked landmarks the map marks
  landmarks: JumpLandmark[];
  // The areas the player's unlocked landmarks light (`computeFilledAreaIds`), whether or not each is marked
  litAreaIds: ReadonlySet<string>;
  // The locked landmarks the map marks (`computeShownLockedLandmarks`), under the unlocked ones
  lockedLandmarks: JumpLandmark[];
  // The pins the player placed, over the landmarks
  mapPins: readonly MapPin[];
  // How far a landmark's mark reaches from its point, in metres, so a mark is drawn one size at any view's scale
  markRadius: number;
  // The metres across the view, which only the land it shows is loaded for
  metres: number;
}

defineSlots<{ default?: () => unknown; names?: () => unknown }>();
const { catalogue, centre, gameDataBaseUrl, litAreaIds, metres } = defineProps<Props>();
const emit = defineEmits<{ select: [landmark: JumpLandmark]; selectPin: [mapPin: MapPin] }>();
const drawingId = useId();
const frameTransform = computed(() => computeMapFrameTransform(centre));
const areaOutlines = computed(() =>
  catalogue.regions.flatMap(({ areas }) =>
    areas
      .filter(({ outline }) => outline.length > 0)
      .map(({ id, outline }) => ({ id, points: outline.map(({ x, z }) => `${x},${z}`).join(" ") })),
  ),
);
const litAreaOutlines = computed(() => areaOutlines.value.filter(({ id }) => litAreaIds.has(id)));
const reliefs = computed(() => computeMapReliefs(catalogue, litAreaIds, gameDataBaseUrl));
const shownReliefs = computed(() => reliefs.value.filter((relief) => checkIsBoxInView(relief, centre, metres / 2)));
</script>

<template>
  <!-- The map's one drawing, which the overlay and the minimap each view: the catalogue's areas, dark until one of
    their landmarks is unlocked and then showing their land, and the landmarks over them, in the catalogue's metres
    turned into the view's frame. A lit area is one flat colour until its region's land has loaded.
    The names slot is drawn between the two in the view's own metres, as the game sets its marks over its names, and the
    default slot over the landmarks in the catalogue's -->
  <MapDrawingDefs :drawing-id />
  <g :transform="frameTransform">
    <polygon
      v-for="{ id, points } of areaOutlines"
      :key="id"
      class="area"
      :class="{ 'area-lit': litAreaIds.has(id) }"
      :points
    />
    <clipPath :id="`${drawingId}-lit`">
      <polygon v-for="{ id, points } of litAreaOutlines" :key="id" :points />
    </clipPath>
    <g :clip-path="`url(#${drawingId}-lit)`">
      <image
        v-for="{ maxX, maxZ, minX, minZ, regionId, url } of shownReliefs"
        :key="regionId"
        :height="maxZ - minZ"
        :href="url"
        preserveAspectRatio="none"
        :width="maxX - minX"
        :x="minX"
        :y="minZ"
      />
    </g>
  </g>
  <slot name="names" />
  <g :transform="frameTransform">
    <MapDrawingMark
      v-for="landmark of lockedLandmarks"
      :key="landmark.id"
      :def-id="`${drawingId}-${landmark.kind}-locked`"
      :mark-radius
      :position="landmark.position"
      @select="emit('select', landmark)"
    />
    <MapDrawingMark
      v-for="landmark of landmarks"
      :key="landmark.id"
      :def-id="`${drawingId}-${landmark.kind}`"
      :mark-radius
      :position="landmark.position"
      @select="emit('select', landmark)"
    />
    <MapDrawingMark
      v-for="mapPin of mapPins"
      :key="`${mapPin.x},${mapPin.z}`"
      :def-id="`${drawingId}-pin-${mapPin.kind}`"
      :mark-radius
      :position="mapPin"
      @select="emit('selectPin', mapPin)"
    />
    <slot />
  </g>
</template>

<style scoped>
/* Provisional: an area not yet lit, the land the reference shows past its lit edge, under the cyan line it draws there */
.area {
  fill: #22333c;
  stroke: rgb(68 155 167 / 0.45);
  stroke-width: 1.5;
  vector-effect: non-scaling-stroke;
}

/* Provisional: a lit area's flat colour before its land has loaded, measured off the game's map with the HUD's
   reference */
.area-lit {
  fill: rgb(214 201 168);
  stroke: rgb(120 104 74);
}
</style>
