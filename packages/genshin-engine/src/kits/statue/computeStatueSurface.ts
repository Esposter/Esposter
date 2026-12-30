import type { StatueSection } from "#src/models/kits/statue/StatueSection";
import type { StatueSurface } from "#src/models/kits/statue/StatueSurface";

import { takeOne } from "#src/services/shared/takeOne";
import { Color } from "three";

interface Ring {
  centre: readonly number[];
  colors: readonly number[];
  height: number;
  radii: readonly number[];
}
// The way each sector of a ring looks, which every ring of a stack shares
interface Turns {
  cosines: Float64Array;
  sines: Float64Array;
}

const FULL_TURN = Math.PI * 2;
// Each value of an sRGB channel in linear light, so no vertex works one out
const linearColor = new Color();
const LINEAR_CHANNELS = Float32Array.from({ length: 256 }, (_channel, value) => linearColor.setHex(value).b);
const getLinearChannel = (hex: number, shift: number): number => takeOne(LINEAR_CHANNELS, (hex >> shift) & 0xff);

const writeRingVertex = (
  { colors, positions }: Pick<StatueSurface, "colors" | "positions">,
  vertex: number,
  { centre: [x = 0, z = 0], colors: ringColors, height, radii }: Ring,
  sector: number,
  { cosines, sines }: Turns,
): void => {
  const radius = radii[sector] ?? 0;
  const hex = ringColors[sector] ?? 0;
  positions[vertex * 3] = x + radius * takeOne(cosines, sector);
  positions[vertex * 3 + 1] = height;
  positions[vertex * 3 + 2] = z + radius * takeOne(sines, sector);
  colors[vertex * 3] = getLinearChannel(hex, 16);
  colors[vertex * 3 + 1] = getLinearChannel(hex, 8);
  colors[vertex * 3 + 2] = getLinearChannel(hex, 0);
};
// A cap's centre: its ring's centre at its height, in the mean of its ring's colours
const writeRingCentre = (
  { colors, positions }: Pick<StatueSurface, "colors" | "positions">,
  vertex: number,
  { centre: [x = 0, z = 0], colors: ringColors, height }: Ring,
): void => {
  positions[vertex * 3] = x;
  positions[vertex * 3 + 1] = height;
  positions[vertex * 3 + 2] = z;
  let [red, green, blue] = [0, 0, 0];
  for (const hex of ringColors) {
    red += getLinearChannel(hex, 16);
    green += getLinearChannel(hex, 8);
    blue += getLinearChannel(hex, 0);
  }
  colors[vertex * 3] = red / ringColors.length;
  colors[vertex * 3 + 1] = green / ringColors.length;
  colors[vertex * 3 + 2] = blue / ringColors.length;
};

const writeTriangle = (indices: Uint32Array, offset: number, first: number, second: number, third: number): number => {
  indices[offset] = first;
  indices[offset + 1] = second;
  indices[offset + 2] = third;
  return offset + 3;
};
// A stack of sections as one closed surface, the pure step a statue's kit builds its geometry from: one ring of each
// Section's radii about its centre at its middle height, and the surface lofts from ring to ring, the first section's
// Ring at the foot and the last's at the head, so the radius and the centre move between two sections as one wall
// Rather than as a ledge, and a stack can bend as a leaf does. Both caps close it on their own copies of their rings,
// Each about its ring's centre, so each stays flat where its wall rounds into it. Each vertex takes its section's
// Colour at its angle, so the colour moves between two rings as the wall does
export const computeStatueSurface = (sections: readonly StatueSection[]): StatueSurface => {
  const rings: Ring[] = [];
  let height = 0;
  for (const { centre, colors, height: sectionHeight, radii } of sections) {
    rings.push({ centre, colors, height: height + sectionHeight / 2, radii });
    height += sectionHeight;
  }
  const bottomSection = sections[0];
  const topSection = sections.at(-1);
  if (bottomSection && topSection) {
    rings.unshift({ ...bottomSection, height: 0 });
    rings.push({ ...topSection, height });
  }
  const angleCount = sections[0]?.radii.length ?? 0;
  const turns: Turns = { cosines: new Float64Array(angleCount), sines: new Float64Array(angleCount) };
  for (let sector = 0; sector < angleCount; sector++) {
    const turn = (sector / angleCount) * FULL_TURN;
    turns.cosines[sector] = Math.cos(turn);
    turns.sines[sector] = Math.sin(turn);
  }
  const ringCount = rings.length;
  const bottomCapCentre = ringCount * angleCount;
  const topCapCentre = bottomCapCentre + angleCount + 1;
  const vertexCount = topCapCentre + angleCount + 1;
  const surface = { colors: new Float32Array(vertexCount * 3), positions: new Float32Array(vertexCount * 3) };
  for (const [ringIndex, ring] of rings.entries())
    for (let sector = 0; sector < angleCount; sector++)
      writeRingVertex(surface, ringIndex * angleCount + sector, ring, sector, turns);
  const bottomRing = rings[0];
  const topRing = rings.at(-1);
  if (bottomRing && topRing) {
    writeRingCentre(surface, bottomCapCentre, bottomRing);
    writeRingCentre(surface, topCapCentre, topRing);
    for (let sector = 0; sector < angleCount; sector++) {
      writeRingVertex(surface, bottomCapCentre + 1 + sector, bottomRing, sector, turns);
      writeRingVertex(surface, topCapCentre + 1 + sector, topRing, sector, turns);
    }
  }
  const indices = new Uint32Array((Math.max(0, ringCount - 1) * 6 + 6) * angleCount);
  let offset = 0;
  for (let ringIndex = 0; ringIndex < ringCount - 1; ringIndex++)
    for (let sector = 0; sector < angleCount; sector++) {
      const nextSector = (sector + 1) % angleCount;
      const lower = ringIndex * angleCount + sector;
      const lowerNext = ringIndex * angleCount + nextSector;
      const upper = (ringIndex + 1) * angleCount + sector;
      const upperNext = (ringIndex + 1) * angleCount + nextSector;
      offset = writeTriangle(indices, offset, lower, upper, lowerNext);
      offset = writeTriangle(indices, offset, lowerNext, upper, upperNext);
    }
  for (let sector = 0; sector < angleCount; sector++) {
    const nextSector = (sector + 1) % angleCount;
    offset = writeTriangle(
      indices,
      offset,
      bottomCapCentre,
      bottomCapCentre + 1 + sector,
      bottomCapCentre + 1 + nextSector,
    );
  }
  for (let sector = 0; sector < angleCount; sector++) {
    const nextSector = (sector + 1) % angleCount;
    offset = writeTriangle(indices, offset, topCapCentre, topCapCentre + 1 + nextSector, topCapCentre + 1 + sector);
  }
  return { ...surface, indices };
};
