<script setup lang="ts">
import type { ExplorationArea } from "#src/models/exploration/ExplorationArea";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { MapCamera } from "#src/models/map/MapCamera";
import type { MapPin } from "#src/models/map/MapPin";
import type { MapSelection } from "#src/models/map/MapSelection";
import type { MapSubareaLabel } from "#src/models/map/MapSubareaLabel";
import type { ResinParam } from "#src/models/originalResin/ResinParam";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";
import type { JumpLandmark } from "#src/services/world/JumpLandmark";
import type { GroundPoint } from "genshin-engine";
import type { GameText } from "genshin-text";

import MapDrawing from "#src/components/Map/Drawing/Index.vue";
import MapJumpList from "#src/components/Map/JumpList/Index.vue";
import MapOverlayChoices from "#src/components/Map/Overlay/Choices/Index.vue";
import MapOverlayClose from "#src/components/Map/Overlay/Close/Index.vue";
import MapOverlayDomainsOnly from "#src/components/Map/Overlay/DomainsOnly/Index.vue";
import MapOverlayLabels from "#src/components/Map/Overlay/Labels/Index.vue";
import MapOverlayPin from "#src/components/Map/Overlay/Pin/Index.vue";
import MapOverlayRegions from "#src/components/Map/Overlay/Regions/Index.vue";
import MapOverlayRegionTag from "#src/components/Map/Overlay/RegionTag/Index.vue";
import MapOverlayResin from "#src/components/Map/Overlay/Resin/Index.vue";
import MapOverlayTeleport from "#src/components/Map/Overlay/Teleport/Index.vue";
import MapOverlayZoom from "#src/components/Map/Overlay/Zoom/Index.vue";
import MapPinList from "#src/components/Map/PinList/Index.vue";
import MapPointer from "#src/components/Map/Pointer/Index.vue";
import { useMapPan } from "#src/composables/useMapPan";
import { mapPinSchema } from "#src/models/map/MapPin";
import { MapPinKind } from "#src/models/map/MapPinKind";
import { MapSelectionKind } from "#src/models/map/MapSelectionKind";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { computeExplorationProgress } from "#src/services/exploration/computeExplorationProgress";
import { computeExploredDoingIds } from "#src/services/exploration/computeExploredDoingIds";
import { checkIsSameMapPlace } from "#src/services/map/checkIsSameMapPlace";
import { computeAreaLabels } from "#src/services/map/computeAreaLabels";
import { computeFilledAreaIds } from "#src/services/map/computeFilledAreaIds";
import { computeHeldPlace } from "#src/services/map/computeHeldPlace";
import { computePointsBox } from "#src/services/map/computePointsBox";
import {
  MAP_GROUND,
  MAP_HELD_ARROW_INSET_SHARE,
  MAP_OVERLAY_MARK_SHARE,
  MAP_SUBAREA_LABEL_OFFSETS,
} from "#src/services/map/constants";
import { findAreaAt } from "#src/services/map/findAreaAt";
import { findAreaNameAt } from "#src/services/map/findAreaNameAt";
import { findOverlappingLandmarks } from "#src/services/map/findOverlappingLandmarks";
import { getOtherMapPins } from "#src/services/map/getOtherMapPins";
import { placeMapPin } from "#src/services/map/placeMapPin";
import { projectMapPoint } from "#src/services/map/projectMapPoint";
import { unprojectMapPoint } from "#src/services/map/unprojectMapPoint";
import { useElementSize } from "@vueuse/core";
import { GameScreen } from "genshin-interface";
import { fillGameTextValues, GameTextKey, splitGameTextColors } from "genshin-text";
import { computed, ref, shallowRef, useTemplateRef, watch } from "vue";

interface Props {
  camera: MapCamera;
  // The regions and their areas, which the map draws and names
  catalogue: Catalogue;
  // The areas whose exploration the map counts, each area's progress shown on its name once the area is filled in
  explorationAreas: ExplorationArea[];
  // The hosted game data's base, which the regions' land is drawn from
  gameDataBaseUrl: string;
  gameText: GameText;
  // The landmarks the player has unlocked, which light their areas and are jumped to
  landmarks: JumpLandmark[];
  // The locked landmarks the map marks, each of which names itself and is not jumped to
  lockedLandmarks: JumpLandmark[];
  // The game's names by text id in the reader's language, which the subarea labels are named from
  nameText: Readonly<Record<string, string>>;
  // The world's clock as the map shows it, which the Original Resin the top bar counts is read at
  now: Temporal.Instant;
  // The doings the save records as done, which an area counts alongside the statues its unlocked landmarks light
  recordedDoingIds: ReadonlySet<string>;
  // The Original Resin constants of the game, which the cap, the regeneration and the refills are read by
  resinParam: ResinParam;
  // Where the map opens, for a view that is not on the player, as the reference's is
  startCentre?: GroundPoint | undefined;
  // Each subarea's label as the open world publishes it, named by its text id.
  // It is drawn while the view is no further out than MAP_REFERENCE_ZOOM_METRES
  subareaLabels: MapSubareaLabel[];
  // The wallet, whose Original Resin the top bar counts as it regenerates to the moment the map opens
  wallet: Wallet;
}
// The pins the player placed, which the pin's panel places and removes
const mapPins = defineModel<readonly MapPin[]>("mapPins", { required: true });
// The drawn metres across the map's width, which the wheel and the slider change from the page's zoom
const metres = defineModel<number>("metres", { required: true });
const {
  camera,
  catalogue,
  explorationAreas,
  gameText,
  landmarks,
  lockedLandmarks,
  nameText,
  recordedDoingIds,
  startCentre,
  subareaLabels,
} = defineProps<Props>();
const emit = defineEmits<{ close: []; jump: [pose: WorldJumpPose]; "update:wallet": [wallet: Wallet] }>();
const map = useTemplateRef("map");
const closeButton = useTemplateRef("closeButton");
// The catalogue point the view is centred on: the player's own until the map is dragged or moved to a region
const centre = shallowRef<GroundPoint>(startCentre ?? { x: camera.x, z: camera.z });
// The box round everything drawn and where the view starts, which it stays over, so a player out past the last land is
// Not thrown back to it by the first drag
const panBox = computePointsBox([
  centre.value,
  ...catalogue.regions.flatMap(({ areas }) => areas.flatMap(({ outline }) => outline)),
]);
const { onMapClickCapture, onMapPointerDown, onMapPointerMove, onMapPointerUp, onMapWheel } = useMapPan(
  map,
  metres,
  centre,
  panBox,
);
const markRadius = computed(() => metres.value * MAP_OVERLAY_MARK_SHARE);
// Read from every unlocked landmark, so hiding a mark never darkens the land it lit
const litAreaIds = computed(() => computeFilledAreaIds(landmarks));
const isDomainsOnly = ref(false);
const checkIsShown = ({ kind }: JumpLandmark): boolean => !isDomainsOnly.value || kind === LandmarkKind.DomainEntrance;
const shownLandmarks = computed(() => landmarks.filter((landmark) => checkIsShown(landmark)));
const shownLockedLandmarks = computed(() => lockedLandmarks.filter((landmark) => checkIsShown(landmark)));
// What was chosen on the map, which the side panel holds. One landmark alone is named with its Teleport button, and
// Several under one press are each offered first. Nothing chosen jumps by itself, so a stray press never teleports
const selection = shallowRef<MapSelection>();
const closePanel = () => {
  selection.value = undefined;
};
const chooseLandmarks = (chosenLandmarks: JumpLandmark[]) => {
  selection.value = { kind: MapSelectionKind.Landmarks, landmarkIds: chosenLandmarks.map(({ id }) => id) };
};
const choosePin = (pin: MapPin) => {
  selection.value = { kind: MapSelectionKind.Pin, pin };
};
const showPlace = ({ x, z }: GroundPoint) => {
  centre.value = { x, z };
  closePanel();
};
// A region read can replace the records while the panel is open. Keep the order of the choices and read their
// Current lock and arrival from the same records as the map.
const chosenLandmarks = computed(() => {
  if (selection.value?.kind !== MapSelectionKind.Landmarks) return [];
  return selection.value.landmarkIds.flatMap(
    (id) =>
      landmarks.find((landmark) => landmark.id === id) ?? lockedLandmarks.find((landmark) => landmark.id === id) ?? [],
  );
});
const chosenLandmark = computed(() => (chosenLandmarks.value.length === 1 ? chosenLandmarks.value[0] : undefined));
const selectedPin = computed(() => (selection.value?.kind === MapSelectionKind.Pin ? selection.value.pin : undefined));
const placedPin = computed(() => {
  const pin = selectedPin.value;
  return pin && mapPins.value.find((mapPin) => checkIsSameMapPlace(mapPin, pin));
});
const chosenPin = computed(() => placedPin.value ?? selectedPin.value);
// The chosen pin is drawn at its place while its panel is open, before it is placed and while the switch hides the rest
const shownPins = computed(() => {
  const pin = chosenPin.value;
  const pins = isDomainsOnly.value ? [] : mapPins.value;
  return pin && (isDomainsOnly.value || !placedPin.value) ? [...pins, pin] : pins;
});
// A new pin at a place, to the metre, offered in its panel before it is placed, and none where the save holds no pin,
// Since one pin the save refuses would refuse the whole save
const offerPin = ({ x, z }: GroundPoint) => {
  const pin: MapPin = { kind: MapPinKind.Star, name: "", x: Math.round(x), z: Math.round(z) };
  if (mapPinSchema.safeParse(pin).success) choosePin(pin);
};
// A press on open land offers a pin there
const chooseOpenLand = (event: MouseEvent) => {
  if (!map.value) return;
  const bounds = map.value.getBoundingClientRect();
  const metresPerPixel = metres.value / Math.max(bounds.width, bounds.height);
  const place = unprojectMapPoint(
    {
      x: (event.clientX - bounds.left - bounds.width / 2) * metresPerPixel,
      y: (event.clientY - bounds.top - bounds.height / 2) * metresPerPixel,
    },
    centre.value,
  );
  offerPin(place);
};
// The player's place in the view, and where the view's edge holds their arrow once they are out of it. The view is
// Drawn over the screen's larger side
const playerPlace = computed(() => projectMapPoint(camera, centre.value));
const { height, width } = useElementSize(map);
const heldPlace = computed(() => {
  const largerSide = Math.max(width.value, height.value);
  if (!largerSide) return undefined;
  const inset = MAP_HELD_ARROW_INSET_SHARE;
  return computeHeldPlace(playerPlace.value, {
    x: metres.value * (width.value / largerSide / 2 - inset),
    y: metres.value * (height.value / largerSide / 2 - inset),
  });
});
// Each counted area's progress line as the unlocked landmarks and the recorded doings leave it, in the game's words and
// Their colours, keyed by its catalogue area: a fully explored area's percentage turns gold
const progressSegmentsMap = computed(
  () =>
    new Map(
      explorationAreas.map((area) => {
        const percentage = computeExplorationProgress(area, computeExploredDoingIds(area, landmarks, recordedDoingIds));
        const text =
          gameText[percentage === 100 ? GameTextKey.ExplorationProgressComplete : GameTextKey.ExplorationProgress];
        return [area.areaId, splitGameTextColors(fillGameTextValues(text, percentage))];
      }),
    ),
);
// The catalogue's labels read no pan, so a drag reruns only the projection of each label
const catalogueAreaLabels = computed(() => computeAreaLabels(catalogue, landmarks));
const areaLabels = computed(() =>
  catalogueAreaLabels.value.map(({ id, name, x, z }) => {
    const projectedPoint = projectMapPoint({ x, z }, centre.value);
    return {
      id,
      name,
      progressSegments: progressSegmentsMap.value.get(id) ?? [],
      x: projectedPoint.x,
      y: projectedPoint.y,
    };
  }),
);
// The names of the subareas on lit land, since the map names nothing it has not filled in
const litSubareaLabels = computed(() =>
  subareaLabels.filter(({ x, z }) => {
    const area = findAreaAt(catalogue, x, z);
    return Boolean(area && litAreaIds.value.has(area.id));
  }),
);
// Each lit subarea's name at its place, in the reader's language; one whose text the language lacks is left out
const subareaNames = computed(() =>
  litSubareaLabels.value.flatMap(({ nameTextId, x, z }) => {
    const name = nameText[nameTextId];
    const offset = MAP_SUBAREA_LABEL_OFFSETS[nameTextId] ?? { x: 0, z: 0 };
    return name ? [{ name, ...projectMapPoint({ x: x + offset.x, z: z + offset.z }, centre.value) }] : [];
  }),
);
// The place the character stands in, named at the bottom right with its progress line as the map names it: its city
// Where it stands in one, else its area, whose progress line it carries
const regionTag = computed(() => {
  const area = findAreaAt(catalogue, camera.x, camera.z);
  return (
    area && {
      name: findAreaNameAt(area, camera.x, camera.z),
      progressSegments: progressSegmentsMap.value.get(area.id) ?? [],
    }
  );
});
// The filled areas' progress, read out of the hidden drawing by a screen reader as a list of its own
const areaProgresses = computed(() => areaLabels.value.filter(({ progressSegments }) => progressSegments.length > 0));
// A panel gives the focus back to what opened it. Where that is gone with the panel, as a removed pin's row is, the
// Focus would fall to the page behind the map, so the close button takes it
watch(
  [selection, chosenLandmarks],
  ([newSelection, currentLandmarks]) => {
    if (newSelection?.kind === MapSelectionKind.Landmarks && currentLandmarks.length === 0) closePanel();
    else if (!newSelection && window.document.activeElement === window.document.body) closeButton.value?.focus();
  },
  { flush: "post" },
);
</script>

<template>
  <!-- The map on M, full screen as the game shows it: the one drawing of the catalogue, north up, each lit area's name,
    the player's arrow, the close button, the zoom slider, the domains switch and the place the player stands in, which
    opens the regions to move the map to. The jump list and the pin list are kept for the keyboard and a screen reader,
    since the game shows neither, and each filled area's progress is listed for a screen reader beside the hidden
    drawing -->
  <GameScreen class="map-overlay" role="dialog" aria-modal="true" :aria-label="gameText[GameTextKey.Map]">
    <svg
      ref="map"
      class="map"
      :viewBox="`${-metres / 2} ${-metres / 2} ${metres} ${metres}`"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      @click="(event) => chooseOpenLand(event)"
      @click.capture="(event) => onMapClickCapture(event)"
      @lostpointercapture.self="(event) => onMapPointerUp(event)"
      @pointercancel="(event) => onMapPointerUp(event)"
      @pointerdown="(event) => onMapPointerDown(event)"
      @pointerleave="(event) => onMapPointerUp(event)"
      @pointermove="(event) => onMapPointerMove(event)"
      @pointerup="(event) => onMapPointerUp(event)"
      @wheel="(event) => onMapWheel(event)"
    >
      <MapDrawing
        :catalogue
        :centre
        :game-data-base-url
        :landmarks="shownLandmarks"
        :lit-area-ids
        :locked-landmarks="shownLockedLandmarks"
        :map-pins="shownPins"
        :mark-radius
        :metres
        @select="(landmark) =>
          chooseLandmarks(findOverlappingLandmarks(landmark, [...shownLandmarks, ...shownLockedLandmarks], markRadius))"
        @select-pin="(mapPin) => choosePin(mapPin)"
      >
        <template #names>
          <MapOverlayLabels :area-labels :metres :subarea-names />
        </template>
      </MapDrawing>
      <MapPointer
        :held-place
        :size="markRadius"
        :x="playerPlace.x"
        :y="playerPlace.y"
        :yaw="camera.yaw"
        @select="showPlace(camera)"
      />
    </svg>
    <MapOverlayZoom v-model:metres="metres" :game-text />
    <ul class="progress-list">
      <li v-for="{ id, name, progressSegments } of areaProgresses" :key="id">
        {{ name }} <span v-for="({ text }, index) of progressSegments" :key="index">{{ text }}</span>
      </li>
    </ul>
    <MapJumpList class="jumps" :catalogue :game-text :landmarks @jump="(landmark) => chooseLandmarks([landmark])" />
    <MapPinList
      class="pins"
      :catalogue
      :game-text
      :map-pins
      @add="offerPin(centre)"
      @select="(mapPin) => choosePin(mapPin)"
    />
    <MapOverlayRegionTag
      :name="regionTag?.name || gameText[GameTextKey.Map]"
      :progress-segments="regionTag?.progressSegments ?? []"
      @open="selection = { kind: MapSelectionKind.Regions }"
    />
    <MapOverlayResin
      :game-text
      :now
      :resin-param
      :wallet
      @update:wallet="(nextWallet) => emit('update:wallet', nextWallet)"
    />
    <MapOverlayDomainsOnly v-model="isDomainsOnly" :game-text />
    <MapOverlayClose ref="closeButton" :game-text @close="emit('close')" />
    <MapOverlayRegions
      v-if="selection?.kind === MapSelectionKind.Regions"
      :catalogue
      :game-text
      @choose="(regionCentre) => showPlace(regionCentre)"
      @close="closePanel()"
    />
    <MapOverlayTeleport
      v-else-if="chosenLandmark"
      :catalogue
      :game-text
      :is-locked="!landmarks.includes(chosenLandmark)"
      :landmark="chosenLandmark"
      @close="closePanel()"
      @jump="(pose) => emit('jump', pose)"
    />
    <MapOverlayPin
      v-else-if="chosenPin"
      :key="`${chosenPin.x},${chosenPin.z}`"
      :game-text
      :is-placed="placedPin !== undefined"
      :map-pin="chosenPin"
      :placed-count="mapPins.length"
      @close="closePanel()"
      @place="(mapPin) => {
        mapPins = placeMapPin(mapPins, mapPin);
        closePanel();
      }"
      @remove="() => {
        if (chosenPin) mapPins = getOtherMapPins(mapPins, chosenPin);
        closePanel();
      }"
    />
    <MapOverlayChoices
      v-else-if="chosenLandmarks.length > 1"
      :catalogue
      :game-text
      :landmarks="chosenLandmarks"
      @choose="(landmark) => chooseLandmarks([landmark])"
      @close="closePanel()"
    />
  </GameScreen>
</template>

<style scoped>
/* Provisional: the night past the land, read off the English PC client's map over Jueyun Karst at 1080 high */
.map-overlay {
  background: v-bind(MAP_GROUND);
}

.map {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  touch-action: none;
}

.jumps,
.pins,
.progress-list {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
