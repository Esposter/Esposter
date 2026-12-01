import type { Matrix4 } from "three";

import { takeOne } from "#src/services/shared/takeOne";

// Puts the places' indices in `order` farthest from the camera first: by their depth along its view, as three sorts
// Its transparent objects, read off the model-view matrix's third row, which carries a place to its view's z, and by
// Their index where two share a depth. The order is sorted in place by insertion from where the last frame left it,
// Which a turning camera barely disturbs, so a frame costs one pass over the places and allocates nothing, its depths
// Written into the buffer given. Tells whether any index moved
export const orderByViewDepth = (
  places: readonly (readonly number[])[],
  { elements }: Matrix4,
  depths: Float64Array,
  order: Uint32Array,
): boolean => {
  for (let index = 0; index < places.length; index++) {
    const place = takeOne(places, index);
    depths[index] =
      elements[2] * takeOne(place, 0) +
      elements[6] * takeOne(place, 1) +
      elements[10] * takeOne(place, 2) +
      elements[14];
  }
  let isReordered = false;
  for (let index = 1; index < order.length; index++) {
    const place = takeOne(order, index);
    const depth = takeOne(depths, place);
    let slot = index;
    while (slot > 0) {
      const nearer = takeOne(order, slot - 1);
      const nearerDepth = takeOne(depths, nearer);
      if (nearerDepth < depth || (nearerDepth === depth && nearer < place)) break;
      order[slot] = nearer;
      slot--;
    }
    if (slot === index) continue;
    order[slot] = place;
    isReordered = true;
  }
  return isReordered;
};
