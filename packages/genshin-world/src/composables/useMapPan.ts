import type { GroundPoint, TerrainBounds } from "genshin-engine";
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
  panBox: TerrainBounds,
) => {
  // Keep the original press until the drag starts, then the last point of that same pointer.
  let pointer: PointerEvent | undefined;
  let isDragged = false;
  const onMapPointerDown = (event: PointerEvent) => {
    if (pointer || event.button !== 0) return;
    pointer = event;
    isDragged = false;
  };
  const onMapPointerMove = (event: PointerEvent) => {
    if (pointer?.pointerId !== event.pointerId || !map.value) return;
    const dx = event.clientX - pointer.clientX;
    const dy = event.clientY - pointer.clientY;
    if (!isDragged) {
      if (Math.hypot(dx, dy) <= MAP_DRAG_THRESHOLD_PIXELS) return;
      isDragged = true;
      map.value.setPointerCapture(event.pointerId);
    }
    const { height, width } = map.value.getBoundingClientRect();
    // The map is drawn over the screen's larger side, so a pixel is that many metres of the drawn width
    const metresPerPixel = metres.value / Math.max(width, height);
    // The view moves opposite to the pointer on the screen, so the place the drag leaves at the view's middle is read
    // Back into the catalogue
    const draggedCentre = unprojectMapPoint({ x: -dx * metresPerPixel, y: -dy * metresPerPixel }, centre.value);
    centre.value = clampToBox(draggedCentre, panBox);
    pointer = event;
  };
  const onMapPointerUp = (event: PointerEvent) => {
    if (event.pointerId !== pointer?.pointerId) return;
    pointer = undefined;
    // Only a completed drag has a following click to suppress.
    if (event.type !== "pointerup") isDragged = false;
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
