import type { MapBox } from "#src/models/map/MapBox";
import type { GroundPoint } from "genshin-engine";
import type { Ref } from "vue";

import { clampToBox } from "#src/services/map/clampToBox";
import { computeWheelZoomMetres } from "#src/services/map/computeWheelZoomMetres";
import { MAP_DRAG_THRESHOLD_PIXELS } from "#src/services/map/constants";
import { unprojectMapPoint } from "#src/services/map/unprojectMapPoint";

// The map's pan and its wheel zoom: a press that travels past the drag threshold moves the view's centre, and the
// Pointer is captured only then, since a captured press's click lands on the map rather than on the landmark it was
// Made on
export const useMapPan = (
  map: Readonly<Ref<null | SVGSVGElement>>,
  metres: Ref<number>,
  // The catalogue point the view is centred on, which a drag moves
  centre: Ref<GroundPoint>,
  // The box a drag keeps the centre in, so the view never leaves the land behind
  panBox: MapBox,
) => {
  // A press's start and last place, and whether it has travelled far enough to pan. These are not drawn, so they are
  // Plain variables rather than state
  let pressStart = { x: 0, y: 0 };
  let pointer = { x: 0, y: 0 };
  let isPanning = false;
  let isDragged = false;
  const onMapPointerDown = (event: PointerEvent) => {
    isPanning = true;
    isDragged = false;
    pressStart = { x: event.clientX, y: event.clientY };
    pointer = pressStart;
  };
  const onMapPointerMove = (event: PointerEvent) => {
    if (!isPanning || !map.value) return;
    if (
      !isDragged &&
      Math.hypot(event.clientX - pressStart.x, event.clientY - pressStart.y) > MAP_DRAG_THRESHOLD_PIXELS
    ) {
      isDragged = true;
      map.value.setPointerCapture(event.pointerId);
    }
    const { height, width } = map.value.getBoundingClientRect();
    // The map is drawn over the screen's larger side, so a pixel is that many metres of the drawn width
    const metresPerPixel = metres.value / Math.max(width, height);
    // The view moves opposite to the pointer on the screen, so the place the drag leaves at the view's middle is read
    // Back into the catalogue
    const draggedCentre = unprojectMapPoint(
      { x: -(event.clientX - pointer.x) * metresPerPixel, y: -(event.clientY - pointer.y) * metresPerPixel },
      centre.value,
    );
    centre.value = clampToBox(draggedCentre, panBox);
    pointer = { x: event.clientX, y: event.clientY };
  };
  const onMapPointerUp = () => {
    isPanning = false;
  };
  // A drag that ends on a landmark is not a choice of it, so the click that follows it is stopped before the landmark
  const onMapClickCapture = (event: MouseEvent) => {
    if (!isDragged) return;
    event.stopPropagation();
    isDragged = false;
  };
  const onMapWheel = (event: WheelEvent) => {
    metres.value = computeWheelZoomMetres(metres.value, event.deltaY);
  };
  return { onMapClickCapture, onMapPointerDown, onMapPointerMove, onMapPointerUp, onMapWheel };
};
