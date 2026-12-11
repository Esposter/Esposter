import { BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// A kit's parts merged into one geometry for one material and one draw, the parts freed once they are merged; no
// Parts make an empty geometry. Parts merge only when all are indexed or none is, so a mix, such as a box beside a
// Faceted lathe, is merged non-indexed rather than coming out empty
export const mergeGeometryParts = (parts: BufferGeometry[]): BufferGeometry => {
  const isMixed = parts.some(({ index }) => index) && parts.some(({ index }) => !index);
  const mergeableParts = isMixed ? parts.map((part) => (part.index ? part.toNonIndexed() : part)) : parts;
  const geometry = mergeGeometries(mergeableParts) ?? new BufferGeometry();
  for (const part of new Set([...parts, ...mergeableParts])) part.dispose();
  return geometry;
};
